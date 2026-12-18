#!/usr/bin/env node
/**
 * Elohim Academy — Isolated Course Extractor (MEGA -> Google Drive -> Interactive LMS Stream)
 *
 * Capabilities:
 *  1. --list [--filter zsecurity|owasp]
 *     Lists indexed courses, video counts, and handles from mega-courses-modules.json.
 *  2. --course <courseId> --scan-gdrive-folder <googleDriveFolderId>
 *     Crawls a public Google Drive folder (single course only!) and auto-matches files
 *     to exact LMS lesson IDs, updating public/data/drive-course-streams.json.
 *  3. --course <courseId> --mega-url <ROOT_MEGA_URL> [--dry-run]
 *     Streams each lecture & PDF of ONE isolated course directly from MEGA via megajs
 *     into its own dedicated Google Drive folder using Google Drive API v3 Resumable Upload,
 *     enables viewer copy/download protection (copyRequiresWriterPermission: true),
 *     and writes public/data/drive-course-streams.json for immediate LMS streaming.
 *
 * Environment variables for live Drive upload:
 *  - GOOGLE_OAUTH_ACCESS_TOKEN   (or pass --token <ACCESS_TOKEN> from Google OAuth Playground / Colab / gcloud)
 *  - MEGA_SOURCE_URL             (or pass --mega-url <https://mega.nz/folder/...#...>)
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const REPO_ROOT = process.cwd();
const MODULES_PATH = path.join(REPO_ROOT, 'public', 'data', 'mega-courses-modules.json');
const INDEX_TS_PATH = path.join(REPO_ROOT, 'src', 'data', 'megaCoursesIndex.ts');
const STREAMS_OUT_PATH = path.join(REPO_ROOT, 'public', 'data', 'drive-course-streams.json');
const sleep = ms => new Promise(r => setTimeout(r, ms));

function quotePs(arg) {
  return `'${String(arg).replace(/'/g, "''")}'`;
}

function runCommandAsync(cmd, args, timeoutMs = 300000) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    let done = false;
    const timer = setTimeout(() => {
      if (done) return;
      done = true;
      try { child.kill(); } catch {}
      reject(new Error(`timeout after ${Math.round(timeoutMs / 1000)}s`));
    }, timeoutMs);

    child.stdout.on('data', d => { stdout += d.toString(); });
    child.stderr.on('data', d => { stderr += d.toString(); });
    child.on('error', err => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', code => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (code === 0) resolve(stdout.trim());
      else reject(new Error(stderr || stdout || `exit code ${code}`));
    });
  });
}

async function runGdriveCli(cliArgs, retries = 6) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      if (process.platform === 'win32') {
        return await runCommandAsync('powershell.exe', ['-NoProfile', '-Command', `& gdrive ${cliArgs.map(quotePs).join(' ')}`], 360000);
      }
      return await runCommandAsync('gdrive', cliArgs, 360000);
    } catch (err) {
      const msg = String(err.message || err || '');
      const isTransient =
        msg.includes('RATE_LIMIT_EXCEEDED') ||
        msg.includes('rateLimitExceeded') ||
        msg.includes('response code 502') ||
        msg.includes('response code 503') ||
        msg.includes('response code 500') ||
        msg.includes('response code 504') ||
        msg.includes('timeout') ||
        msg.includes('ECONNRESET');
      if (isTransient && attempt < retries) {
        const waitMs = 20000 * (attempt + 1);
        console.warn(`  [Transient Drive error / retry ${attempt + 1}] Waiting ${waitMs / 1000}s...`);
        await sleep(waitMs);
        continue;
      }
      throw new Error(`gdrive ${cliArgs.join(' ')} failed: ${msg}`);
    }
  }
}

async function gdriveJson(cliArgs) {
  const out = await runGdriveCli([...cliArgs, '--json']);
  if (!out) return null;
  try {
    return JSON.parse(out);
  } catch {
    const idMatch = out.match(/ID:\s*([a-zA-Z0-9_-]+)/i) || out.match(/\b([a-zA-Z0-9_-]{25,})\b/);
    if (idMatch) return { id: idMatch[1], raw: out };
    throw new Error(`Unexpected gdrive output: ${out}`);
  }
}

async function downloadMegaWithRetry(megaNode, fileName, retries = 5) {
  for (let i = 0; i <= retries; i++) {
    try {
      return await megaNode.downloadBuffer();
    } catch (err) {
      const msg = String(err.message || err);
      if (i < retries) {
        const bwMatch = msg.match(/Bandwidth limit reached:\s*(\d+)\s*seconds/i);
        const waitMs = bwMatch
          ? (Math.min(Number(bwMatch[1]), 3600) + 15) * 1000
          : 10000 * (i + 1);
        console.warn(`  [MEGA retry ${i + 1}] "${fileName}" (${msg}) — waiting ${Math.round(waitMs / 1000)}s...`);
        await sleep(waitMs);
        continue;
      }
      throw err;
    }
  }
}

async function gdriveEnsureFolderCli(name, parentId = null) {
  await sleep(600);
  const safeQuery = name.slice(0, 60).replace(/["\\]/g, ' ').trim();
  const searchArgs = ['readonly', 'search', '--name-contains', safeQuery, '--type', 'folder'];
  if (parentId) searchArgs.push('--parent-id', parentId);
  const searched = (await gdriveJson(searchArgs)) || [];
  const exactHit = searched.find(it => it.name === name && it.mimeType === 'application/vnd.google-apps.folder');
  if (exactHit) return exactHit.id;

  await sleep(600);
  const args = ['mutate', 'mkdir', name];
  if (parentId) args.push('--parent', parentId);
  const created = await gdriveJson(args);
  return created.id;
}

async function crawlGdriveCliGentle(folderId, depth = 0) {
  if (depth > 3) return [];
  await sleep(450);
  const items = (await gdriveJson(['readonly', 'ls', folderId, '--max', '200'])) || [];
  const files = [];
  for (const it of items) {
    if (it.mimeType === 'application/vnd.google-apps.folder') {
      const nested = await crawlGdriveCliGentle(it.id, depth + 1);
      files.push(...nested);
    } else {
      files.push({ name: it.name, id: it.id, mimeType: it.mimeType });
    }
  }
  return files;
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        args[key] = true;
      } else {
        args[key] = next;
        i++;
      }
    }
  }
  return args;
}

function loadCourseIndex() {
  const raw = fs.readFileSync(INDEX_TS_PATH, 'utf8');
  const marker = 'export const MEGA_COURSES_INDEX: MegaCourseIndexEntry[] = ';
  const idx = raw.indexOf(marker);
  if (idx === -1) throw new Error('Could not parse MEGA_COURSES_INDEX');
  const jsonPart = raw.slice(idx + marker.length).trim().replace(/;$/, '');
  return JSON.parse(jsonPart);
}

function loadModulesCatalog() {
  return JSON.parse(fs.readFileSync(MODULES_PATH, 'utf8'));
}

function loadExistingStreams() {
  if (!fs.existsSync(STREAMS_OUT_PATH)) return {};
  try {
    return JSON.parse(fs.readFileSync(STREAMS_OUT_PATH, 'utf8'));
  } catch {
    return {};
  }
}

function saveStreams(streams) {
  fs.writeFileSync(STREAMS_OUT_PATH, JSON.stringify(streams, null, 2), 'utf8');
}

const normName = s => (s || '').toLowerCase().replace(/\.[^.]+$/, '').replace(/[^a-z0-9]+/g, '');

async function loadMegaJs() {
  const candidates = [
    path.join(REPO_ROOT, 'node_modules', 'megajs', 'dist', 'main.node-es.mjs'),
    path.join(REPO_ROOT, 'node_modules', 'megajs', 'dist', 'main.node-cjs.js'),
    'C:/Users/lambe/.gemini/antigravity/brain/a85fbb10-fbda-42be-b519-40f2eff2227c/scratch/node_modules/megajs/dist/main.node-es.mjs',
    'C:/Users/lambe/.gemini/antigravity/brain/a85fbb10-fbda-42be-b519-40f2eff2227c/scratch/node_modules/megajs/dist/main.node-cjs.js'
  ];
  const req = createRequire(import.meta.url);
  for (const c of candidates) {
    if (fs.existsSync(c)) {
      return c.endsWith('.mjs') ? await import(pathToFileURL(c).href) : req(c);
    }
  }
  try {
    return await import('megajs');
  } catch {
    throw new Error('megajs is not installed. Run: npm install megajs --no-save');
  }
}

// Crawl public Google Drive embeddedfolderview recursively
async function crawlPublicDriveFolder(folderId, depth = 0) {
  if (depth > 3) return [];
  const url = `https://drive.google.com/embeddedfolderview?id=${folderId}`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const html = await res.text();
  const blocks = html.split('<div class="flip-entry"');
  const files = [];
  const subfolders = [];

  for (const b of blocks.slice(1)) {
    const idMatch = b.match(/id="entry-([^"]+)"/);
    const hrefMatch = b.match(/href="([^"]+)"/);
    const titleMatch = b.match(/class="flip-entry-title">([^<]+)</);
    if (!titleMatch) continue;
    const name = titleMatch[1].replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').trim();
    const href = hrefMatch ? hrefMatch[1] : '';
    const entryId = idMatch ? idMatch[1] : '';
    const folderMatch = href.match(/\/folders\/([a-zA-Z0-9_-]+)/);
    const fileMatch = href.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (folderMatch) {
      subfolders.push({ name, id: folderMatch[1] });
    } else if (fileMatch || entryId) {
      files.push({ name, id: fileMatch ? fileMatch[1] : entryId });
    }
  }

  for (const sf of subfolders) {
    const childFiles = await crawlPublicDriveFolder(sf.id, depth + 1);
    files.push(...childFiles);
  }
  return files;
}

// Google Drive v3 API helpers (using OAuth access token)
async function ensureDriveFolder(token, folderName, parentId = null) {
  const qParts = [
    `mimeType='application/vnd.google-apps.folder'`,
    `name='${folderName.replace(/'/g, "\\'")}'`,
    `trashed=false`
  ];
  if (parentId) qParts.push(`'${parentId}' in parents`);

  const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(qParts.join(' and '))}&fields=files(id,name)`;
  const sr = await fetch(searchUrl, { headers: { Authorization: `Bearer ${token}` } });
  if (!sr.ok) throw new Error(`Drive folder search failed (${sr.status}): ${await sr.text()}`);
  const sJson = await sr.json();
  if (sJson.files?.length > 0) return sJson.files[0].id;

  const cr = await fetch('https://www.googleapis.com/drive/v3/files?fields=id', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: folderName,
      mimeType: 'application/vnd.google-apps.folder',
      ...(parentId ? { parents: [parentId] } : {})
    })
  });
  if (!cr.ok) throw new Error(`Drive folder create failed (${cr.status}): ${await cr.text()}`);
  const cJson = await cr.json();
  return cJson.id;
}

async function uploadBufferToDrive(token, parentId, fileName, mimeType, buffer) {
  // Check if file already exists in target folder to make re-runs idempotent
  const q = `'${parentId}' in parents and name='${fileName.replace(/'/g, "\\'")}' and trashed=false`;
  const checkRes = await fetch(`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name)`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (checkRes.ok) {
    const existing = await checkRes.json();
    if (existing.files?.length > 0) {
      return { id: existing.files[0].id, reused: true };
    }
  }

  // Initiate resumable upload with viewer download/copy restriction enabled
  const initRes = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Upload-Content-Type': mimeType,
      'X-Upload-Content-Length': String(buffer.length)
    },
    body: JSON.stringify({
      name: fileName,
      parents: [parentId],
      copyRequiresWriterPermission: true,
      viewersCanCopyContent: false
    })
  });
  if (!initRes.ok) throw new Error(`Drive upload init failed (${initRes.status}): ${await initRes.text()}`);
  const uploadUrl = initRes.headers.get('location');
  if (!uploadUrl) throw new Error('Missing Google Drive resumable upload session URL');

  const putRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': mimeType,
      'Content-Length': String(buffer.length)
    },
    body: buffer
  });
  if (!putRes.ok) throw new Error(`Drive upload PUT failed (${putRes.status}): ${await putRes.text()}`);
  const uploaded = await putRes.json();

  // Grant read-only stream permission (anyone with link -> reader; download still locked via copyRequiresWriterPermission)
  await fetch(`https://www.googleapis.com/drive/v3/files/${uploaded.id}/permissions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ type: 'anyone', role: 'reader' })
  });

  return { id: uploaded.id, reused: false };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const index = loadCourseIndex();
  const catalog = loadModulesCatalog();

  if (args.list || (!args.course && !args['scan-gdrive-folder'])) {
    const filter = (args.filter || '').toLowerCase();
    const matched = index.filter(c =>
      !filter ||
      c.title.toLowerCase().includes(filter) ||
      c.providerCollection.toLowerCase().includes(filter) ||
      c.id.toLowerCase().includes(filter)
    );
    console.log(`\nElohim Academy Courses (${matched.length} shown of ${index.length}):\n`);
    for (const c of matched.slice(0, 40)) {
      console.log(`  ${c.id.padEnd(16)} | ${String(c.videoCount).padStart(3)} vids | ${c.totalSizeFormatted.padStart(8)} | ${c.title} [${c.providerCollection}]`);
    }
    console.log('\nUsage examples:');
    console.log('  node scripts/sync_mega_course_to_gdrive.mjs --course mega-xbsW1RxT --dry-run');
    console.log('  node scripts/sync_mega_course_to_gdrive.mjs --course mega-xbsW1RxT --scan-gdrive-folder <FOLDER_ID>');
    console.log('  node scripts/sync_mega_course_to_gdrive.mjs --course mega-xbsW1RxT --mega-url "<MEGA_URL>" --token "<GDRIVE_TOKEN>"\n');
    return;
  }

  const courseMeta = index.find(
    c => c.id === args.course || c.slug === args.course || c.title.toLowerCase().includes(String(args.course).toLowerCase())
  );
  if (!courseMeta) {
    throw new Error(`Course not found: ${args.course}`);
  }
  const modules = catalog[courseMeta.id] || [];
  const flatLessons = modules.flatMap(m => m.l.map(l => ({ ...l, modTitle: m.t })));
  console.log(`\nSelected Course: ${courseMeta.title} (${courseMeta.id})`);
  console.log(`Modules: ${modules.length}, Lessons: ${flatLessons.length}, Declared Size: ${courseMeta.totalSizeFormatted}`);

  const streams = loadExistingStreams();
  streams[courseMeta.id] = streams[courseMeta.id] || {};

  // Mode 1: Scan an existing public Google Drive folder and auto-map files to this course's lessons
  if (args['scan-gdrive-folder']) {
    const folderId = String(args['scan-gdrive-folder']).match(/folders\/([a-zA-Z0-9_-]+)/)?.[1] || String(args['scan-gdrive-folder']);
    console.log(`Scanning public Google Drive folder: ${folderId}...`);
    const driveFiles = await crawlPublicDriveFolder(folderId);
    console.log(`Found ${driveFiles.length} file(s) inside Google Drive folder.`);

    let boundCount = 0;
    const now = new Date().toISOString();
    for (const df of driveFiles) {
      const cleanDf = normName(df.name);
      const hit =
        flatLessons.find(l => normName(l.f) === cleanDf || normName(l.t) === cleanDf) ||
        flatLessons.find(l => cleanDf && (normName(l.t).includes(cleanDf) || cleanDf.includes(normName(l.t))));
      if (hit) {
        streams[courseMeta.id][hit.id] = {
          driveFileId: df.id,
          videoUrl: `https://drive.google.com/file/d/${df.id}/preview`,
          fileName: df.name,
          boundAt: now
        };
        boundCount++;
      }
    }

    if (!args['dry-run']) {
      saveStreams(streams);
      console.log(`Saved ${boundCount} Google Drive stream binding(s) into public/data/drive-course-streams.json`);
    } else {
      console.log(`[DRY-RUN] Would bind ${boundCount} files to ${courseMeta.id}.`);
    }
    return;
  }

  // Mode 1B: Scan an authenticated Google Drive folder gently via `gdrive` CLI
  if (args['sync-existing-drive-folder']) {
    const folderId = String(args['sync-existing-drive-folder']).match(/folders\/([a-zA-Z0-9_-]+)/)?.[1] || String(args['sync-existing-drive-folder']);
    console.log(`Scanning authenticated Google Drive folder via gdrive CLI: ${folderId}...`);
    const driveFiles = await crawlGdriveCliGentle(folderId);
    console.log(`Found ${driveFiles.length} file(s) inside Google Drive folder.`);

    let boundCount = 0;
    const now = new Date().toISOString();
    for (const df of driveFiles) {
      const cleanDf = normName(df.name);
      const hit =
        flatLessons.find(l => normName(l.f) === cleanDf || normName(l.t) === cleanDf) ||
        flatLessons.find(l => cleanDf && (normName(l.t).includes(cleanDf) || cleanDf.includes(normName(l.t))));
      if (hit) {
        streams[courseMeta.id][hit.id] = {
          driveFileId: df.id,
          videoUrl: `https://drive.google.com/file/d/${df.id}/preview`,
          fileName: df.name,
          boundAt: now
        };
        boundCount++;
      }
    }

    if (!args['dry-run']) {
      saveStreams(streams);
      console.log(`Saved ${boundCount} Google Drive stream binding(s) into public/data/drive-course-streams.json`);
    } else {
      console.log(`[DRY-RUN] Would bind ${boundCount} files to ${courseMeta.id}.`);
    }
    return;
  }

  // Mode 2: Dry-run or Live Direct MEGA -> Google Drive transfer for THIS isolated course
  const videoAndDocLessons = flatLessons.filter(l => l.h);
  if (args['dry-run']) {
    console.log(`\n[DRY-RUN] Extraction Plan for "${courseMeta.title}" -> Google Drive folder "ELOHIM_ACADEMY_COURSES/${courseMeta.title}":`);
    videoAndDocLessons.slice(0, 15).forEach((l, i) => {
      console.log(`  ${String(i + 1).padStart(2)}. [${l.id}] ${l.modTitle} / ${l.f} (${(l.s / 1e6).toFixed(1)} MB) -> megaHandle:${l.h}`);
    });
    if (videoAndDocLessons.length > 15) {
      console.log(`  ... and ${videoAndDocLessons.length - 15} more files.`);
    }
    return;
  }

  const megaUrl = args['mega-url'] || process.env.MEGA_SOURCE_URL;
  const useGdriveCli = Boolean(args['use-gdrive-cli']);
  const shareAnyone = Boolean(args['share-anyone']);
  const driveToken = args.token || process.env.GOOGLE_OAUTH_ACCESS_TOKEN;
  if (!megaUrl) throw new Error('Missing --mega-url <MEGA_FOLDER_URL> or MEGA_SOURCE_URL env var.');
  if (!useGdriveCli && !driveToken) throw new Error('Pass --use-gdrive-cli OR provide --token <GOOGLE_OAUTH_ACCESS_TOKEN>.');

  const megaMod = await loadMegaJs();
  const File = megaMod.File || megaMod.default?.File;
  console.log('Connecting to MEGA shared folder (server-side extraction only)...');
  const rootFolder = File.fromURL(megaUrl);
  await rootFolder.loadAttributes();

  // Build handle -> megajs File lookup (megajs shared children expose [rootId, nodeHandle])
  const handleMap = new Map();
  function indexMegaNodes(node) {
    const h = Array.isArray(node.downloadId) ? node.downloadId[1] : node.downloadId;
    if (h) handleMap.set(h, node);
    if (node.nodeId) handleMap.set(node.nodeId, node);
    for (const ch of node.children || []) indexMegaNodes(ch);
  }
  indexMegaNodes(rootFolder);

  const rootDriveId = args['drive-root-folder']
    ? String(args['drive-root-folder'])
    : useGdriveCli
    ? await gdriveEnsureFolderCli('ELOHIM_ACADEMY_COURSES')
    : await ensureDriveFolder(driveToken, 'ELOHIM_ACADEMY_COURSES');
  const courseDriveId = args['course-drive-folder']
    ? String(args['course-drive-folder'])
    : useGdriveCli
    ? await gdriveEnsureFolderCli(courseMeta.title.slice(0, 120), rootDriveId)
    : await ensureDriveFolder(driveToken, courseMeta.title.slice(0, 120), rootDriveId);

  if (useGdriveCli && shareAnyone) {
    await sleep(500);
    await runGdriveCli(['mutate', 'share', courseDriveId, '--type', 'anyone', '--role', 'reader', '--notify=false']);
  }

  const moduleFolderCache = new Map();
  if (useGdriveCli) {
    await sleep(400);
    const existingMods = (await gdriveJson(['readonly', 'ls', courseDriveId, '--max', '200'])) || [];
    for (const em of existingMods) {
      if (em.mimeType === 'application/vnd.google-apps.folder') {
        moduleFolderCache.set(em.name, em.id);
      }
    }
  }
  const moduleExistingFilesCache = new Map();
  const tmpDir = path.join(os.tmpdir(), 'elohim_mega_sync', courseMeta.id);
  fs.mkdirSync(tmpDir, { recursive: true });

  let uploadedCount = 0;
  for (let idx = 0; idx < videoAndDocLessons.length; idx++) {
    const lesson = videoAndDocLessons[idx];
    // Skip if already bound in drive-course-streams.json
    if (streams[courseMeta.id][lesson.id]?.driveFileId && !args.force) {
      uploadedCount++;
      continue;
    }
    const megaNode = handleMap.get(lesson.h);
    if (!megaNode) {
      console.warn(`  [SKIP] Handle ${lesson.h} not found for ${lesson.f}`);
      continue;
    }

    const modFolderName = lesson.modTitle.slice(0, 120);
    let modDriveId = moduleFolderCache.get(modFolderName);
    if (!modDriveId) {
      modDriveId = useGdriveCli
        ? await gdriveEnsureFolderCli(modFolderName, courseDriveId)
        : await ensureDriveFolder(driveToken, modFolderName, courseDriveId);
      moduleFolderCache.set(modFolderName, modDriveId);
    }

    const t0 = Date.now();
    console.log(`  [${idx + 1}/${videoAndDocLessons.length}] Downloading from MEGA -> Uploading to Drive: ${lesson.f} (${(lesson.s / 1e6).toFixed(1)} MB)...`);
    const ext = path.extname(lesson.f).toLowerCase();
    const mime =
      ext === '.pdf' ? 'application/pdf'
      : ext === '.html' || ext === '.htm' ? 'text/html'
      : ext === '.txt' || ext === '.srt' || ext === '.vtt' ? 'text/plain'
      : ext === '.zip' ? 'application/zip'
      : ext === '.webm' ? 'video/webm'
      : 'video/mp4';

    let up;
    if (useGdriveCli) {
      if (!moduleExistingFilesCache.has(modDriveId)) {
        await sleep(500);
        const list = (await gdriveJson(['readonly', 'ls', modDriveId, '--max', '200'])) || [];
        moduleExistingFilesCache.set(modDriveId, new Map(list.map(it => [it.name, it.id])));
      }
      const modFiles = moduleExistingFilesCache.get(modDriveId);
      const dupId = modFiles.get(lesson.f);
      if (dupId) {
        up = { id: dupId, reused: true };
      } else {
        const tmpFile = path.join(tmpDir, lesson.f.replace(/[\\/:*?"<>|]/g, '_'));
        const buf = await downloadMegaWithRetry(megaNode, lesson.f);
        fs.writeFileSync(tmpFile, buf);
        try {
          await sleep(600);
          const res = await gdriveJson(['mutate', 'upload', tmpFile, '--parent', modDriveId, '--mime-type', mime]);
          up = { id: res.id, reused: false };
          modFiles.set(lesson.f, res.id);
        } finally {
          if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
        }
      }
    } else {
      const buf = await downloadMegaWithRetry(megaNode, lesson.f);
      up = await uploadBufferToDrive(driveToken, modDriveId, lesson.f, mime, buf);
    }

    streams[courseMeta.id][lesson.id] = {
      driveFileId: up.id,
      videoUrl: `https://drive.google.com/file/d/${up.id}/preview`,
      fileName: lesson.f,
      boundAt: new Date().toISOString()
    };
    uploadedCount++;
    saveStreams(streams); // Persist progressively after every lecture
    console.log(`    -> Ready in ${((Date.now() - t0) / 1000).toFixed(1)}s: https://drive.google.com/file/d/${up.id}/preview ${up.reused ? '(reused existing)' : '(uploaded)'}`);
  }

  console.log(`\nCompleted "${courseMeta.title}": ${uploadedCount} stream(s) saved to public/data/drive-course-streams.json.`);
}

main().catch((err) => {
  console.error('Error:', err.message);
  process.exit(1);
});
