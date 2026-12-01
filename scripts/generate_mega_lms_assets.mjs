import fs from 'node:fs';
import path from 'node:path';

// Security: Never emit root MEGA folder URL or decryption key into public/student LMS bundles.
const TREE_PATH = 'C:/Users/lambe/.gemini/antigravity/brain/a85fbb10-fbda-42be-b519-40f2eff2227c/scratch/mega_tree.json';
const tree = JSON.parse(fs.readFileSync(TREE_PATH, 'utf8'));

const VIDEO_EXTS = new Set(['mp4', 'mkv', 'avi', 'mov', 'webm', 'm4v', 'flv', 'wmv']);
const DOC_EXTS = new Set(['pdf', 'epub', 'mobi', 'doc', 'docx', 'ppt', 'pptx', 'txt', 'md', 'html', 'htm', 'srt', 'vtt', 'pcap', 'pcapng', 'py', 'sh', 'zip', 'rar']);

const TOPIC_THUMBNAILS = {
  owasp: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
  wifi: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
  android: 'https://images.unsplash.com/photo-1607252650355-f7fd0460ccdb?auto=format&fit=crop&w=800&q=80',
  python: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
  darkweb: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80',
  social: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
  mitm: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
  ethical: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80',
  cloud: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
  it: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80'
};

const fmtSize = b => {
  if (!b) return '0 B';
  if (b >= 1e9) return `${(b / 1e9).toFixed(2)} GB`;
  if (b >= 1e6) return `${(b / 1e6).toFixed(1)} MB`;
  if (b >= 1e3) return `${Math.round(b / 1e3)} KB`;
  return `${b} B`;
};

const isJunk = name =>
  name.startsWith('._') ||
  name === '.DS_Store' ||
  name === 'Thumbs.db' ||
  name.startsWith('index.html@') ||
  name.toLowerCase().includes('businessguidedl') ||
  name.toLowerCase().includes('businessguideoffer');

function collectStats(node) {
  if (!node.directory) {
    if (isJunk(node.name)) return { videos: [], docs: [], totalBytes: 0 };
    const ext = (node.name.split('.').pop() || '').toLowerCase();
    const isVid = VIDEO_EXTS.has(ext);
    const isDoc = DOC_EXTS.has(ext);
    return {
      videos: isVid ? [node] : [],
      docs: !isVid && isDoc ? [node] : [],
      totalBytes: node.size || 0
    };
  }
  const acc = { videos: [], docs: [], totalBytes: 0 };
  for (const ch of node.children || []) {
    const s = collectStats(ch);
    acc.videos.push(...s.videos);
    acc.docs.push(...s.docs);
    acc.totalBytes += s.totalBytes;
  }
  return acc;
}

function findNodeByHandle(node, handle) {
  if (node.handle === handle) return node;
  for (const ch of node.children || []) {
    if (ch.directory) {
      const hit = findNodeByHandle(ch, handle);
      if (hit) return hit;
    }
  }
  return null;
}

function detectCategory(title) {
  const t = title.toLowerCase();
  if (t.includes('network') || t.includes('ccna') || t.includes('nmap') || t.includes('tshark') || t.includes('wireshark') || t.includes('wi-fi') || t.includes('wifi') || t.includes('voip') || t.includes('check point') || t.includes('arp spoofing')) return 'networking';
  if (t.includes('python') || t.includes('bash') || t.includes('assembly') || t.includes('sdlc') || t.includes('software') || t.includes('coder') || t.includes('reverse engineering')) return 'programming';
  if (t.includes('cloud') || t.includes('aws') || t.includes('azure') || t.includes('container')) return 'cloud';
  if (t.includes('sql')) return 'database';
  if (t.includes('itil') || t.includes('pmp') || t.includes('comptia a+') || t.includes('itf+')) return 'it';
  return 'cybersecurity';
}

function detectThumbnail(title, cat) {
  const t = title.toLowerCase();
  if (t.includes('owasp') || t.includes('website') || t.includes('bug bounty') || t.includes('web ')) return TOPIC_THUMBNAILS.owasp;
  if (t.includes('wi-fi') || t.includes('wifi') || t.includes('wep')) return TOPIC_THUMBNAILS.wifi;
  if (t.includes('android') || t.includes('mobile')) return TOPIC_THUMBNAILS.android;
  if (t.includes('python') || t.includes('bash') || t.includes('code')) return TOPIC_THUMBNAILS.python;
  if (t.includes('dark web') || t.includes('anonymity') || t.includes('privacy')) return TOPIC_THUMBNAILS.darkweb;
  if (t.includes('social engineering') || t.includes('phish')) return TOPIC_THUMBNAILS.social;
  if (t.includes('arp') || t.includes('mitm') || t.includes('network') || t.includes('wireshark')) return TOPIC_THUMBNAILS.mitm;
  if (cat === 'cloud') return TOPIC_THUMBNAILS.cloud;
  if (cat === 'it') return TOPIC_THUMBNAILS.it;
  return TOPIC_THUMBNAILS.ethical;
}

function detectDifficulty(title) {
  const t = title.toLowerCase();
  if (t.includes('fundamental') || t.includes('from scratch') || t.includes('beginner') || t.includes('introduction') || t.includes('big picture') || t.includes('awareness') || t.includes('itf+') || t.includes('a+')) return 'beginner';
  if (t.includes('oscp') || t.includes('redteam') || t.includes('red team') || t.includes('rootkit') || t.includes('shellcoding') || t.includes('reverse engineering') || t.includes('advanced') || t.includes('issap') || t.includes('issep') || t.includes('issmp') || t.includes('casp+')) return 'advanced';
  return 'intermediate';
}

const naturalSort = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });

function unwrapNode(node) {
  let curr = node;
  while (curr.directory && curr.children) {
    const dirs = curr.children.filter(c => c.directory);
    const nonHelperDirs = dirs.filter(d => !['drive', 'torrent', 'links'].includes(d.name.trim().toLowerCase()) && !d.name.trim().startsWith('~Size'));
    if (nonHelperDirs.length === 1) {
      const onlyDir = nonHelperDirs[0];
      const deepStats = collectStats(onlyDir);
      const subDirsInside = (onlyDir.children || []).filter(c => c.directory);
      if (onlyDir.name.trim().toLowerCase() === curr.name.trim().toLowerCase() || (subDirsInside.length >= 2 && deepStats.videos.length > 0)) {
        curr = onlyDir;
        continue;
      }
    }
    break;
  }
  return curr;
}

function buildCompactModules(courseNode, courseId, courseTitle) {
  const root = unwrapNode(courseNode);
  const children = [...(root.children || [])].sort(naturalSort);
  const subDirs = children.filter(c => c.directory);
  const rootFiles = children.filter(c => !c.directory && !isJunk(c.name));

  const modules = [];

  const makeCompactLessons = (fileNodes, modNum) => {
    const sorted = [...fileNodes].sort(naturalSort);
    const videos = sorted.filter(f => VIDEO_EXTS.has((f.name.split('.').pop() || '').toLowerCase()));
    const docs = sorted.filter(f => !VIDEO_EXTS.has((f.name.split('.').pop() || '').toLowerCase()));

    const lessons = [];
    videos.forEach((v, idx) => {
      const cleanTitle = v.name.replace(/\.[^.]+$/, '');
      const prefix = cleanTitle.match(/^(\d+)/)?.[1];
      const relatedDocs = docs
        .filter(d => prefix && (d.name.startsWith(prefix + ' ') || d.name.startsWith(prefix + '-') || d.name.startsWith(prefix + '.')))
        .slice(0, 3)
        .map(d => ({ n: d.name, h: d.handle, s: d.size || 0 }));

      lessons.push({
        id: `${courseId}-m${modNum}-v${idx + 1}`,
        t: cleanTitle,
        f: v.name,
        h: v.handle,
        s: v.size || 0,
        d: Math.max(4, Math.min(45, Math.round((v.size || 15e6) / 3.5e6))),
        k: 'v',
        r: relatedDocs.length ? relatedDocs : undefined
      });
    });

    const standaloneDocs = docs.filter(d => !d.name.toLowerCase().endsWith('.srt') && !d.name.toLowerCase().endsWith('.vtt'));
    if (videos.length === 0 && standaloneDocs.length > 0) {
      standaloneDocs.slice(0, 40).forEach((d, idx) => {
        const cleanTitle = d.name.replace(/\.[^.]+$/, '');
        lessons.push({
          id: `${courseId}-m${modNum}-d${idx + 1}`,
          t: cleanTitle,
          f: d.name,
          h: d.handle,
          s: d.size || 0,
          d: 15,
          k: 'd'
        });
      });
    }

    return lessons;
  };

  if (subDirs.length > 0) {
    let modNum = 1;
    if (rootFiles.length > 0) {
      const rootLessons = makeCompactLessons(rootFiles, modNum);
      if (rootLessons.length > 0) {
        modules.push({
          id: modNum,
          t: `Module ${modNum}: Course Overview & Materials`,
          l: rootLessons
        });
        modNum++;
      }
    }

    subDirs.forEach((sub) => {
      const stats = collectStats(sub);
      const allFiles = [...stats.videos, ...stats.docs];
      if (allFiles.length === 0) return;
      const lessons = makeCompactLessons(allFiles, modNum);
      if (lessons.length > 0) {
        modules.push({
          id: modNum,
          t: sub.name.trim(),
          h: sub.handle,
          l: lessons
        });
        modNum++;
      }
    });
  } else if (rootFiles.length > 0) {
    const flatLessons = makeCompactLessons(rootFiles, 1);
    const chunkSize = 6;
    for (let i = 0; i < flatLessons.length; i += chunkSize) {
      const modNum = Math.floor(i / chunkSize) + 1;
      const chunk = flatLessons.slice(i, i + chunkSize).map((l, idx) => ({
        ...l,
        id: `${courseId}-m${modNum}-v${idx + 1}`
      }));
      modules.push({
        id: modNum,
        t: `Module ${modNum}: ${chunk[0]?.t.split('-')[1]?.trim() || chunk[0]?.t || `Section ${modNum}`}`,
        l: chunk
      });
    }
  }

  return modules;
}

function buildGuidedStudyModules(courseId, moduleTitles, sourceNote) {
  return moduleTitles.map((mTitle, idx) => {
    const modNum = idx + 1;
    return {
      id: modNum,
      t: mTitle,
      l: [
        {
          id: `${courseId}-m${modNum}-d1`,
          t: `${mTitle} — Study Guide & Practical Lab Prep`,
          f: `${mTitle.replace(/[^a-zA-Z0-9._-]+/g, '_')}.md`,
          h: '',
          s: 0,
          d: 25,
          k: 'd',
          note: sourceNote
        }
      ]
    };
  });
}

// Supplemental ZSecurity structures from inspected MEGA archives & Google Drive folder listings
const ZSEC1_MODULES = [
  '1. Introduction',
  '2. Setting up The Lab',
  '3. Linux Basics',
  '4. Network Hacking',
  '5. Network Hacking - Pre Connection Attacks',
  '6. Network Hacking - Gaining Access (WEP/WPA/WPA2 Cracking)',
  '7. Network Hacking - Post Connection Attacks',
  '8. Network Hacking - Detection & Security',
  '9. Gaining Access To Computer Devices',
  '10. Gaining Access - Server Side Attacks',
  '11. Gaining Access - Client Side Attacks',
  '12. Gaining Access - Client Side Attacks - Social Engineering',
  '13. Gaining Access - Using Attacks Outside The Local Network',
  '14. Post Exploitation',
  '15. Website Hacking',
  '16. Website Hacking - Information Gathering',
  '17. Website Hacking - File Upload, Code Execution & File Inclusion Vulns',
  '18. Website Hacking - SQL Injection Vulnerabilities',
  '19. Website Hacking - Cross Site Scripting Vulnerabilities',
  '20. Website Hacking - Discovering Vulnerabilities Automatically Using OWASP ZAP'
];

const ZSEC_STUB_TOPICS = {
  // 4. The Ultimate Dark Web, Anonymity, Privacy & Security Course (7.03 GB Drive Zip verified 200 OK)
  MOlEkBKD: {
    sizeLabel: '7.03 GB',
    drivePackageId: '14UXLURCDdrV-3AiN08rkN7rfN1O2gQ40',
    modules: [
      '1. Introduction & Privacy Threat Models',
      '2. Operating System Hardening & Virtual Lab Isolation',
      '3. Tor Browser Architecture & Onion Routing',
      '4. Clearnet vs Darknet (.onion) Infrastructure',
      '5. Tails OS & Amnesic Live Boot Operations',
      '6. Whonix Gateway & Workstation Traffic Isolation',
      '7. VPN + Tor Multi-Hop Chains & DNS Leak Prevention',
      '8. PGP Encryption, Metadata Scrubbing & OpSec'
    ]
  },
  // 7. Learn Network Hacking From Scratch (WiFi & Wired) (~1.06 GB)
  ESsmAbCS: {
    sizeLabel: '1.06 GB',
    modules: [
      '1. Network Lab Setup & Kali Wireless Adapter Config',
      '2. Pre-Connection Attacks (Monitor Mode, Packet Sniffing, Deauth)',
      '3. WEP Cracking (ARP Request Replay, Fake Auth, KoreK Chopchop)',
      '4. WPA/WPA2 Cracking (Handshake Capture, WPS PIN, Wordlist Attacks)',
      '5. Post-Connection Attacks (Netdiscover, Bettercap ARP Spoofing)',
      '6. Traffic Interception, DNS Spoofing & Session Hijacking',
      '7. Wired 802.1X & Port Security Fundamentals',
      '8. Detecting & Defending Wireless/Wired Network Attacks'
    ]
  },
  // 10. ARP spoofing & Man In The Middle(MITM) Attacks Execution & Detection (~2.85 GB)
  Rb8GVTBS: {
    sizeLabel: '2.85 GB',
    modules: [
      '1. ARP Protocol Internals & Layer 2 Resolution',
      '2. Executing ARP Cache Poisoning with Bettercap & Ettercap',
      '3. Transparent Proxy Intercept, Credential Sniffing & SSL Stripping',
      '4. DNS Spoofing & HTTP Payload Injection inside LAN Segments',
      '5. Detecting ARP Spoofing with Wireshark, XArp & Python Scapy',
      '6. Enterprise Defense: Dynamic ARP Inspection (DAI) & DHCP Snooping'
    ]
  }
};

const MULTI_COURSE_CONTAINERS = new Set([
  '[UDEMY] CYBERSECURITY COURSES',
  'PENTESTER  ACADEMY',
  '[Infosec Institute] Full All Courses',
  'ZSECURITY  ALL  COURSE',
  'ETHICAL HACKING-CTF WALKTHROUGH'
]);

const EXCLUDED_FOLDERS = new Set([
  'COPY HACKER COPY SCHOOL',
  'SEC575 Mobile Device Security and Ethical Hacking 2017',
  'repository.root-me.org'
]);

const pythonMirroredNode = findNodeByHandle(tree, 'sX0glTxT');

const courseEntries = [];
for (const top of tree.children || []) {
  const cleanName = top.name.trim();
  if (EXCLUDED_FOLDERS.has(cleanName) || EXCLUDED_FOLDERS.has(top.name)) continue;

  if (MULTI_COURSE_CONTAINERS.has(top.name) || MULTI_COURSE_CONTAINERS.has(cleanName)) {
    for (const sub of (top.children || []).sort(naturalSort)) {
      if (!sub.directory) continue;
      const stats = collectStats(sub);
      const isZsec = cleanName.replace(/\s+/g, ' ') === 'ZSECURITY ALL COURSE';
      if (!isZsec && (stats.totalBytes < 1024 * 1024 || (stats.videos.length === 0 && stats.docs.length === 0))) {
        continue;
      }
      courseEntries.push({
        providerFolder: cleanName.replace(/\s+/g, ' '),
        node: sub,
        stats
      });
    }
  } else {
    const stats = collectStats(top);
    if (stats.totalBytes < 1024 * 1024 || (stats.videos.length === 0 && stats.docs.length === 0)) continue;
    courseEntries.push({
      providerFolder: 'Elohim Academy MEGA Collection',
      node: top,
      stats
    });
  }
}

const modulesByCourseId = {};
const indexList = [];

courseEntries.forEach((entry, idx) => {
  const title = entry.node.name.trim();
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  const courseId = `mega-${entry.node.handle || idx + 1}`;

  let modules = [];
  let videoCount = entry.stats.videos.length;
  let docCount = entry.stats.docs.length;
  let sizeFormatted = fmtSize(entry.stats.totalBytes);

  if (entry.node.handle === 'ZX02yb4b') {
    // 1. Learn Ethical Hacking From Scratch (8.91 GB zip + 20 official Drive module sections)
    modules = buildGuidedStudyModules(courseId, ZSEC1_MODULES, 'Course Archive: Learn Ethical Hacking From Scratch.zip (8.91 GB) — Awaiting Admin Google Drive unpack & stream binding');
  } else if (entry.node.handle === 'laki1BzZ' && pythonMirroredNode) {
    // 2. Learn Python & Ethical Hacking From Scratch — populated from genuine mirrored video node sX0glTxT
    const pyStats = collectStats(pythonMirroredNode);
    modules = buildCompactModules(pythonMirroredNode, courseId, title);
    videoCount = pyStats.videos.length;
    docCount = pyStats.docs.length;
    sizeFormatted = fmtSize(pyStats.totalBytes);
  } else if (ZSEC_STUB_TOPICS[entry.node.handle]) {
    const stub = ZSEC_STUB_TOPICS[entry.node.handle];
    modules = buildGuidedStudyModules(courseId, stub.modules, `Course Package Size: ${stub.sizeLabel}${stub.drivePackageId ? ` • Google Drive Package ID: ${stub.drivePackageId}` : ''}`);
    sizeFormatted = stub.sizeLabel;
  } else {
    modules = buildCompactModules(entry.node, courseId, title);
  }

  if (modules.length === 0) return;

  const totalLessons = modules.reduce((s, m) => s + m.l.length, 0);
  const totalMinutes = modules.reduce((s, m) => s + m.l.reduce((ls, l) => ls + (l.d || 10), 0), 0);
  const cat = detectCategory(title);
  const diff = detectDifficulty(title);
  const thumb = detectThumbnail(title, cat);

  modulesByCourseId[courseId] = modules;
  indexList.push({
    id: courseId,
    slug,
    title,
    subtitle: `${entry.providerFolder} • ${videoCount} Video Lectures, ${docCount} Docs (${sizeFormatted})`,
    category: cat,
    difficulty: diff,
    estimatedDuration: `${Math.max(1, Math.round(totalMinutes / 60))} Hours`,
    thumbnailUrl: thumb,
    megaHandle: entry.node.handle,
    megaFolderUrl: '', // Redacted: never expose root MEGA URL/key in student UI
    megaPath: entry.node.path,
    providerCollection: entry.providerFolder,
    videoCount,
    docCount,
    totalSizeFormatted: sizeFormatted,
    moduleCount: modules.length,
    lessonCount: totalLessons
  });
});

// Sort ZSecurity 1..10 numerically first within ZSECURITY ALL COURSE
indexList.sort((a, b) => {
  if (a.providerCollection === 'ZSECURITY ALL COURSE' && b.providerCollection === 'ZSECURITY ALL COURSE') {
    return a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: 'base' });
  }
  if (a.providerCollection === 'ZSECURITY ALL COURSE') return -1;
  if (b.providerCollection === 'ZSECURITY ALL COURSE') return 1;
  if (a.title.toLowerCase().includes('owasp') && !b.title.toLowerCase().includes('owasp')) return -1;
  if (!a.title.toLowerCase().includes('owasp') && b.title.toLowerCase().includes('owasp')) return 1;
  return 0;
});

const repoRoot = 'd:\\ELOHIM2\\NETWORK BASIC COURSE';
fs.mkdirSync(path.join(repoRoot, 'public', 'data'), { recursive: true });
const modulesJsonPath = path.join(repoRoot, 'public', 'data', 'mega-courses-modules.json');
fs.writeFileSync(modulesJsonPath, JSON.stringify(modulesByCourseId), 'utf8');

const indexTsContent = `// Auto-generated isolated curriculum index for Elohim Academy LMS.
// Contains ${indexList.length} independent courses organized strictly by course folder name (zero mixing, zero exposed root MEGA keys).

export const MEGA_ROOT_URL = '';

export interface MegaCourseIndexEntry {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: 'networking' | 'cybersecurity' | 'programming' | 'database' | 'it' | 'cloud';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedDuration: string;
  thumbnailUrl: string;
  megaHandle: string;
  megaFolderUrl: string;
  megaPath: string;
  providerCollection: string;
  videoCount: number;
  docCount: number;
  totalSizeFormatted: string;
  moduleCount: number;
  lessonCount: number;
}

export const MEGA_COURSES_INDEX: MegaCourseIndexEntry[] = ${JSON.stringify(indexList, null, 2)};
`;
fs.writeFileSync(path.join(repoRoot, 'src', 'data', 'megaCoursesIndex.ts'), indexTsContent, 'utf8');

const zsecCount = indexList.filter(c => c.providerCollection === 'ZSECURITY ALL COURSE').length;
console.log(`Total courses indexed: ${indexList.length} (ZSECURITY ALL COURSE: ${zsecCount})`);
console.log('ZSecurity list:', indexList.filter(c => c.providerCollection === 'ZSECURITY ALL COURSE').map(c => `${c.title} [${c.videoCount}v / ${c.moduleCount}m / ${c.id}]`));
console.log(`public/data/mega-courses-modules.json: ${(fs.statSync(modulesJsonPath).size / 1024).toFixed(1)} KB`);
