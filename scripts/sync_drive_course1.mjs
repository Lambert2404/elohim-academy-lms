#!/usr/bin/env node
/**
 * Gently inspects Google Drive folder 10-H0LYW3Xo2Fu6JmMgAJcX4hGSq1a60N (Course 1: Ethical Hacking)
 * using the authenticated gdrive CLI, maps real MP4/PDF lectures cleanly into mega-ZX02yb4b
 * in mega-courses-modules.json, megaCoursesIndex.ts, and drive-course-streams.json,
 * and sets read-only anyone sharing on that Drive course folder for in-app /preview streaming.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const FOLDER_ID = '10-H0LYW3Xo2Fu6JmMgAJcX4hGSq1a60N';
const COURSE_ID = 'mega-ZX02yb4b';
const REPO_ROOT = process.cwd();
const MODULES_PATH = path.join(REPO_ROOT, 'public', 'data', 'mega-courses-modules.json');
const INDEX_TS_PATH = path.join(REPO_ROOT, 'src', 'data', 'megaCoursesIndex.ts');
const STREAMS_PATH = path.join(REPO_ROOT, 'public', 'data', 'drive-course-streams.json');

const sleep = ms => new Promise(r => setTimeout(r, ms));
const quotePs = arg => `'${String(arg).replace(/'/g, "''")}'`;

function runGdrive(args, retries = 4) {
  for (let i = 0; i <= retries; i++) {
    try {
      return execFileSync('powershell.exe', ['-NoProfile', '-Command', `& gdrive ${args.map(quotePs).join(' ')}`], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe']
      }).trim();
    } catch (err) {
      const msg = String(err.stderr || err.stdout || err.message || '');
      if (msg.includes('RATE_LIMIT_EXCEEDED') && i < retries) {
        const waitMs = 20000 * (i + 1);
        console.warn(`[Rate limit] waiting ${waitMs / 1000}s...`);
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, waitMs);
        continue;
      }
      throw new Error(msg);
    }
  }
}

const gdriveJson = args => {
  const out = runGdrive([...args, '--json']);
  return out ? JSON.parse(out) : [];
};

const naturalSort = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });

// Preferred pedagogical module order for ZSecurity Course 1
const ORDER_KEYWORDS = [
  'introduction',
  'installation',
  'linux basic',
  'netwark hacking 🖤',
  'network hacking pre connected',
  'gaining access 🦾',
  'netwark hacking detection',
  'gaining access compu',
  'gaining access 2',
  'gaining access clint',
  'gaining access using',
  'post',
  'information gathering',
  'scanning',
  'web hacking',
  'file upload',
  'sql',
  'xss'
];

const CLEAN_TITLES = {
  'introduction': '1. Introduction & Course Overview',
  'installation': '2. Setting Up The Lab & Discovery',
  'linux basic': '3. Kali Linux & Terminal Basics',
  'netwark hacking 🖤': '4. Network Hacking Fundamentals',
  'network hacking pre connected': '5. Network Hacking - Pre-Connection Attacks',
  'gaining access 🦾': '6. Network Hacking - Gaining Access (WEP/WPA/WPA2)',
  'netwark hacking detection': '7. Network Hacking - Detection & Security',
  'gaining access compu': '8. Gaining Access To Computer Devices',
  'gaining access 2': '9. Client-Side Attacks & Undetectable Backdoors',
  'gaining access clint': '10. Social Engineering, Maltego & BeEF Attacks',
  'gaining access using': '11. Outside Local Network & Router Port Forwarding',
  'information gathering': '12. Website Hacking - Information Gathering',
  'scanning': '13. Website Vulnerability Scanning',
  'web hacking': '14. Web Application Hacking Basics',
  'file upload': '15. File Upload, Code Execution & File Inclusion Vulns'
};

function cleanFolderLabel(raw) {
  const noEmoji = raw.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/\s+/g, ' ').trim();
  const low = raw.toLowerCase();
  for (const [k, label] of Object.entries(CLEAN_TITLES)) {
    if (low.includes(k)) return label;
  }
  return noEmoji;
}

function getOrderScore(name) {
  const low = name.toLowerCase();
  const idx = ORDER_KEYWORDS.findIndex(k => low.includes(k));
  return idx === -1 ? 99 : idx;
}

async function main() {
  console.log(`Listing Drive Course 1 root folder ${FOLDER_ID}...`);
  const topItems = gdriveJson(['readonly', 'ls', FOLDER_ID, '--max', '100']);
  const folders = topItems
    .filter(it => it.mimeType === 'application/vnd.google-apps.folder' && !it.name.toLowerCase().includes('more information'))
    .sort((a, b) => getOrderScore(a.name) - getOrderScore(b.name) || naturalSort(a, b));

  console.log(`Found ${folders.length} module folders.`);

  // Set read-only anyone permission on Course 1 folder for seamless student /preview streaming
  await sleep(300);
  runGdrive(['mutate', 'share', FOLDER_ID, '--type', 'anyone', '--role', 'reader', '--notify=false']);

  const modules = [];
  const courseStreams = {};
  const now = new Date().toISOString();
  let totalVideos = 0;
  let totalDocs = 0;
  let totalBytes = 0;

  for (let mIdx = 0; mIdx < folders.length; mIdx++) {
    const f = folders[mIdx];
    const modNum = mIdx + 1;
    const modTitle = cleanFolderLabel(f.name);
    await sleep(350);
    const items = gdriveJson(['readonly', 'ls', f.id, '--max', '100']);
    const validMedia = items
      .filter(it => {
        const low = it.name.toLowerCase();
        if (low.includes('just kidding') || low.endsWith('.mp3') || low.endsWith('.mp6')) return false;
        return low.endsWith('.mp4') || low.endsWith('.mkv') || low.endsWith('.webm') || low.endsWith('.pdf');
      })
      .sort(naturalSort);

    if (validMedia.length === 0) continue;

    const videos = validMedia.filter(it => !it.name.toLowerCase().endsWith('.pdf'));
    const docs = validMedia.filter(it => it.name.toLowerCase().endsWith('.pdf'));
    const lessons = [];

    videos.forEach((v, vIdx) => {
      const cleanTitle = v.name.replace(/\.[^.]+$/, '').replace(/\s+/g, ' ').trim();
      const sizeBytes = Number(v.size || 0);
      totalBytes += sizeBytes;
      totalVideos++;
      const lessonId = `${COURSE_ID}-m${modNum}-v${vIdx + 1}`;
      lessons.push({
        id: lessonId,
        t: cleanTitle,
        f: v.name.trim(),
        h: '',
        s: sizeBytes,
        d: Math.max(4, Math.min(45, Math.round((sizeBytes || 18e6) / 3.5e6))),
        k: 'v'
      });
      courseStreams[lessonId] = {
        driveFileId: v.id,
        videoUrl: `https://drive.google.com/file/d/${v.id}/preview`,
        fileName: v.name.trim(),
        boundAt: now
      };
    });

    docs.forEach((d, dIdx) => {
      const sizeBytes = Number(d.size || 0);
      totalBytes += sizeBytes;
      totalDocs++;
      const lessonId = `${COURSE_ID}-m${modNum}-d${dIdx + 1}`;
      lessons.push({
        id: lessonId,
        t: d.name.replace(/\.[^.]+$/, '').trim(),
        f: d.name.trim(),
        h: '',
        s: sizeBytes,
        d: 10,
        k: 'd'
      });
      courseStreams[lessonId] = {
        driveFileId: d.id,
        videoUrl: `https://drive.google.com/file/d/${d.id}/preview`,
        fileName: d.name.trim(),
        boundAt: now
      };
    });

    modules.push({ id: modNum, t: modTitle, l: lessons });
    console.log(`  Module ${modNum}: ${modTitle} -> ${videos.length} vids, ${docs.length} pdfs`);
  }

  // Update public/data/mega-courses-modules.json
  const catalog = JSON.parse(fs.readFileSync(MODULES_PATH, 'utf8'));
  catalog[COURSE_ID] = modules;
  fs.writeFileSync(MODULES_PATH, JSON.stringify(catalog), 'utf8');

  // Update public/data/drive-course-streams.json
  const streams = JSON.parse(fs.readFileSync(STREAMS_PATH, 'utf8'));
  streams[COURSE_ID] = courseStreams;
  fs.writeFileSync(STREAMS_PATH, JSON.stringify(streams, null, 2), 'utf8');

  // Update src/data/megaCoursesIndex.ts counts for mega-ZX02yb4b
  const rawIdx = fs.readFileSync(INDEX_TS_PATH, 'utf8');
  const marker = 'export const MEGA_COURSES_INDEX: MegaCourseIndexEntry[] = ';
  const pos = rawIdx.indexOf(marker);
  const indexArr = JSON.parse(rawIdx.slice(pos + marker.length).trim().replace(/;$/, ''));
  const entry = indexArr.find(c => c.id === COURSE_ID);
  if (entry) {
    const totalLessons = modules.reduce((s, m) => s + m.l.length, 0);
    const totalMinutes = modules.reduce((s, m) => s + m.l.reduce((ls, l) => ls + (l.d || 10), 0), 0);
    const sizeGb = totalBytes >= 1e9 ? `${(totalBytes / 1e9).toFixed(2)} GB` : `${(totalBytes / 1e6).toFixed(1)} MB`;
    entry.videoCount = totalVideos;
    entry.docCount = totalDocs;
    entry.moduleCount = modules.length;
    entry.lessonCount = totalLessons;
    entry.totalSizeFormatted = sizeGb;
    entry.estimatedDuration = `${Math.max(1, Math.round(totalMinutes / 60))} Hours`;
    entry.subtitle = `ZSECURITY ALL COURSE • ${totalVideos} Video Lectures, ${totalDocs} Docs (${sizeGb})`;
    const updatedTs = rawIdx.slice(0, pos + marker.length) + JSON.stringify(indexArr, null, 2) + ';\n';
    fs.writeFileSync(INDEX_TS_PATH, updatedTs, 'utf8');
  }

  console.log(`\nDone! Course 1 (${COURSE_ID}): ${modules.length} modules, ${totalVideos} live Google Drive videos, ${totalDocs} PDFs bound!`);
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
