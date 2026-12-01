import type { Course, CourseLesson, CourseModule, LessonResourceItem } from '../types/course';
import type { VideoCheckpoint, VideoLesson } from '../types/video';
import { MEGA_COURSES_INDEX, type MegaCourseIndexEntry } from '../data/megaCoursesIndex';

interface CompactDocRef {
  n: string; // filename
  h: string; // isolated file handle
  s: number; // size bytes
}

interface CompactMegaLesson {
  id: string;
  t: string; // clean title
  f: string; // original filename
  h: string; // isolated file handle
  s: number; // size bytes
  d: number; // duration minutes
  k: 'v' | 'd'; // video or document
  r?: CompactDocRef[];
  note?: string;
}

interface CompactMegaModule {
  id: number;
  t: string; // module title
  h?: string; // isolated module handle
  l: CompactMegaLesson[];
}

export interface CourseDriveBinding {
  driveFileId?: string;
  videoUrl?: string; // Google Drive /preview, Supabase/Bunny/S3 MP4, or single-file mega.nz/embed/...
  fileName?: string;
  boundAt: string;
}

export interface CourseDriveFolderMeta {
  driveFolderUrl?: string;
  driveFolderId?: string;
  updatedAt: string;
}

const STORAGE_UPLOADED_MEDIA_KEY = 'elohim_mega_uploaded_media_v1';
const STORAGE_DRIVE_BINDINGS_KEY = 'elohim_course_drive_streams_v1';
const STORAGE_DRIVE_FOLDER_META_KEY = 'elohim_course_drive_folders_v1';

let modulesCatalogCache: Record<string, CompactMegaModule[]> | null = null;
let staticDriveStreamsCache: Record<string, Record<string, CourseDriveBinding>> = {};
let catalogFetchPromise: Promise<Record<string, CompactMegaModule[]>> | null = null;

function formatBytes(bytes: number): string {
  if (!bytes) return '0 B';
  if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(2)} GB`;
  if (bytes >= 1e6) return `${(bytes / 1e6).toFixed(1)} MB`;
  if (bytes >= 1e3) return `${Math.round(bytes / 1e3)} KB`;
  return `${bytes} B`;
}

function getUploadedMediaMap(): Record<string, { url: string; fileName: string; uploadedAt: string }> {
  try {
    const raw = localStorage.getItem(STORAGE_UPLOADED_MEDIA_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function getDriveBindingsMap(): Record<string, Record<string, CourseDriveBinding>> {
  try {
    const raw = localStorage.getItem(STORAGE_DRIVE_BINDINGS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function getMergedCourseBindings(courseId: string): Record<string, CourseDriveBinding> {
  const globalBindings = staticDriveStreamsCache[courseId] || {};
  const localBindings = getDriveBindingsMap()[courseId] || {};
  return { ...globalBindings, ...localBindings };
}

function getDriveFolderMetaMap(): Record<string, CourseDriveFolderMeta> {
  try {
    const raw = localStorage.getItem(STORAGE_DRIVE_FOLDER_META_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function toEmbeddedStreamUrl(rawUrl?: string, driveFileId?: string): string {
  if (driveFileId) {
    return `https://drive.google.com/file/d/${driveFileId}/preview`;
  }
  const u = (rawUrl || '').trim();
  if (!u) return '';
  if (u.includes('drive.google.com')) {
    const match = u.match(/\/d\/([a-zA-Z0-9_-]+)/) || u.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (match?.[1]) return `https://drive.google.com/file/d/${match[1]}/preview`;
  }
  // Convert single-file MEGA share link (/file/ID#KEY) into embeddable isolated player (never folder URLs!)
  if (u.includes('mega.nz/file/')) {
    return u.replace('mega.nz/file/', 'mega.nz/embed/');
  }
  // Never leak root/folder mega.nz links in student streams
  if (u.includes('mega.nz/folder/')) {
    return '';
  }
  return u;
}

/**
 * Generates contextual interactive comprehension checkpoints matched strictly
 * to the specific lesson filename, module directory, and parent course title.
 */
function generateTopicCheckpoints(
  lessonTitle: string,
  moduleTitle: string,
  courseTitle: string,
  lessonId: string,
  durationSeconds: number
): VideoCheckpoint[] {
  const combined = `${lessonTitle} ${moduleTitle} ${courseTitle}`.toLowerCase();
  const midPoint = Math.max(30, Math.round(durationSeconds * 0.45));
  const latePoint = Math.max(60, Math.round(durationSeconds * 0.8));

  let domainQuestion = `What is the primary operational principle taught in "${lessonTitle}"?`;
  let domainOptions = [
    `Understanding and systematically applying ${lessonTitle} within authorized ${courseTitle} workflows`,
    'Executing undocumented commands against unauthorized external targets',
    'Disabling logging, encryption, and access controls in production environments',
    'Skipping reconnaissance and verification phases'
  ];
  let domainExplanation = `"${lessonTitle}" teaches structured, authorized technical execution inside "${moduleTitle}".`;

  if (combined.includes('nmap') || combined.includes('scan') || combined.includes('enumeration')) {
    domainQuestion = `During "${lessonTitle}", why is structured scanning & enumeration performed before testing or remediation?`;
    domainOptions = [
      'To accurately map active hosts, open ports, running service versions, and exposed attack surfaces',
      'To permanently erase target server configuration files',
      'To replace firewall rules without authorization',
      'To encrypt local DNS cache entries'
    ];
    domainExplanation = 'Scanning and enumeration establish verified visibility of open ports, protocols, and service versions before deeper evaluation.';
  } else if (combined.includes('metasploit') || combined.includes('meterpreter') || combined.includes('exploit') || combined.includes('payload')) {
    domainQuestion = `In "${lessonTitle}", what distinguishes authorized exploitation / validation work?`;
    domainOptions = [
      'Using controlled payloads/sessions inside an explicitly authorized scope with clear evidence documentation',
      'Running unverified exploit modules blindly on public internet infrastructure',
      'Disabling antivirus and system auditing permanently on client servers',
      'Deleting all system event logs prior to reporting'
    ];
    domainExplanation = 'Professional penetration testing requires strict written authorization, payload control, and verifiable evidence collection.';
  } else if (combined.includes('owasp') || combined.includes('xss') || combined.includes('sql') || combined.includes('web') || combined.includes('header') || combined.includes('csrf') || combined.includes('burp')) {
    domainQuestion = `When analyzing the web security concept in "${lessonTitle}", what is the core defense objective?`;
    domainOptions = [
      'Validating untrusted input, enforcing strict authorization/session controls, and hardening HTTP responses',
      'Storing plaintext credentials inside client-side cookies',
      'Allowing unrestricted SQL string concatenation in backend queries',
      'Removing HTTPS and Content-Security-Policy headers'
    ];
    domainExplanation = 'Web application security relies on input/output handling, strong session integrity, least privilege, and defensive HTTP headers.';
  } else if (combined.includes('wireshark') || combined.includes('tshark') || combined.includes('packet') || combined.includes('traffic') || combined.includes('network')) {
    domainQuestion = `What insight does "${lessonTitle}" provide when inspecting network traffic or architecture?`;
    domainOptions = [
      'Visibility into protocol headers, handshakes, anomalies, and packet-level communication paths',
      'Automatic hardware CPU overclocking on switches',
      'Bypassing physical Ethernet cabling requirements',
      'Deleting ARP tables permanently across routers'
    ];
    domainExplanation = 'Packet-level inspection isolates protocol behavior, handshake faults, and suspicious traffic patterns.';
  } else if (combined.includes('wi-fi') || combined.includes('wifi') || combined.includes('wpa') || combined.includes('wep') || combined.includes('wireless')) {
    domainQuestion = `What is the key wireless security takeaway covered in "${lessonTitle}"?`;
    domainOptions = [
      'Understanding frame/handshake security weaknesses and enforcing strong WPA2/WPA3 authentication',
      'Broadcasting open unencrypted enterprise traffic without keys',
      'Using legacy WEP encryption for production corporate networks',
      'Disabling MAC filtering and access point management passwords'
    ];
    domainExplanation = 'Modern wireless defense replaces broken WEP/weak PSKs with audited WPA2/WPA3 configurations and monitoring.';
  } else if (combined.includes('splunk') || combined.includes('siem') || combined.includes('soc') || combined.includes('blue') || combined.includes('incident') || combined.includes('risk') || combined.includes('forensic')) {
    domainQuestion = `How does "${lessonTitle}" strengthen defensive operations and risk visibility?`;
    domainOptions = [
      'By correlating telemetry logs, identifying indicators of compromise, and preserving verifiable audit evidence',
      'By turning off endpoint monitoring during peak traffic',
      'By granting Domain Admin privileges to every workstation user',
      'By ignoring security alerts without triage'
    ];
    domainExplanation = 'Defensive security and forensics rely on centralized telemetry, accurate event correlation, and intact evidence.';
  }

  return [
    {
      id: `${lessonId}-chk-1`,
      timestampSeconds: midPoint,
      title: `Concept Verification: ${lessonTitle}`,
      question: domainQuestion,
      options: domainOptions,
      correctAnswer: 0,
      explanation: domainExplanation,
      points: 25
    },
    {
      id: `${lessonId}-chk-2`,
      timestampSeconds: latePoint,
      title: `Module Continuity & Ethical Standard`,
      question: `Where is "${lessonTitle}" organized inside this independent course?`,
      options: [
        `Inside "${moduleTitle}" of "${courseTitle}" (with isolated progress & assessment)`,
        'Merged into unrelated external courses without module structure',
        'Unassigned temporary guest scratchpad',
        'Disabled archival log'
      ],
      correctAnswer: 0,
      explanation: `Every lesson inside "${courseTitle}" tracks progress independently under "${moduleTitle}".`,
      points: 25
    }
  ];
}

export const megaCatalogService = {
  /**
   * Ensures the compact JSON of all 129 extracted MEGA courses' modules is loaded into memory.
   */
  async ensureCatalogLoaded(): Promise<Record<string, CompactMegaModule[]>> {
    if (modulesCatalogCache) return modulesCatalogCache;
    if (catalogFetchPromise) return catalogFetchPromise;

    catalogFetchPromise = (async () => {
      try {
        const [modRes, driveRes] = await Promise.all([
          fetch('./data/mega-courses-modules.json'),
          fetch('./data/drive-course-streams.json').catch(() => null)
        ]);
        if (driveRes && driveRes.ok) {
          const parsedDrive = await driveRes.json();
          staticDriveStreamsCache = parsedDrive && typeof parsedDrive === 'object' ? parsedDrive : {};
        }
        if (modRes.ok) {
          const parsed = await modRes.json();
          modulesCatalogCache = parsed || {};
          return modulesCatalogCache!;
        }
      } catch (e) {
        console.warn('Failed to fetch mega-courses-modules.json:', e);
      }
      modulesCatalogCache = {};
      return modulesCatalogCache;
    })();

    return catalogFetchPromise;
  },

  isCatalogLoaded(): boolean {
    return modulesCatalogCache !== null;
  },

  getUploadedMediaUrl(lessonId: string): { url: string; fileName: string; uploadedAt: string } | null {
    const map = getUploadedMediaMap();
    return map[lessonId] || null;
  },

  attachUploadedMedia(lessonId: string, url: string, fileName: string): void {
    try {
      const map = getUploadedMediaMap();
      map[lessonId] = {
        url,
        fileName,
        uploadedAt: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_UPLOADED_MEDIA_KEY, JSON.stringify(map));
    } catch (e) {
      console.error('Failed to attach uploaded media URL', e);
    }
  },

  getAllUploadedMedia(): Record<string, { url: string; fileName: string; uploadedAt: string }> {
    return getUploadedMediaMap();
  },

  attachCourseDriveStreams(
    courseId: string,
    bindings: Record<string, CourseDriveBinding>,
    folderMeta?: { driveFolderUrl?: string; driveFolderId?: string }
  ) {
    try {
      const current = getDriveBindingsMap();
      current[courseId] = {
        ...(current[courseId] || {}),
        ...bindings
      };
      localStorage.setItem(STORAGE_DRIVE_BINDINGS_KEY, JSON.stringify(current));
      if (folderMeta) {
        const metaMap = getDriveFolderMetaMap();
        metaMap[courseId] = {
          ...folderMeta,
          updatedAt: new Date().toISOString()
        };
        localStorage.setItem(STORAGE_DRIVE_FOLDER_META_KEY, JSON.stringify(metaMap));
      }
    } catch (e) {
      console.error('Failed to save Drive course bindings', e);
    }
  },

  getCourseDriveBindings(courseId: string): Record<string, CourseDriveBinding> {
    return getMergedCourseBindings(courseId);
  },

  getCourseDriveFolderMeta(courseId: string): CourseDriveFolderMeta | null {
    return getDriveFolderMetaMap()[courseId] || null;
  },

  clearCourseDriveStreams(courseId: string) {
    try {
      const current = getDriveBindingsMap();
      delete current[courseId];
      localStorage.setItem(STORAGE_DRIVE_BINDINGS_KEY, JSON.stringify(current));
    } catch (e) {
      console.error('Failed to clear Drive course bindings', e);
    }
  },

  /**
   * Builds initial Course objects from MEGA_COURSES_INDEX (lightweight, zero localStorage bloat, zero root MEGA exposure).
   */
  getIndexedMegaCourses(): Course[] {
    return MEGA_COURSES_INDEX.map((entry: MegaCourseIndexEntry) => ({
      id: entry.id,
      slug: entry.slug,
      title: entry.title,
      subtitle: entry.subtitle,
      description: `Independent structured curriculum organized strictly from "${entry.title}" (${entry.providerCollection}). Contains ${entry.moduleCount} module directories, ${entry.videoCount} video lectures, and ${entry.docCount} study documents totaling ${entry.totalSizeFormatted}. All resources are strictly isolated to this course.`,
      category: entry.category,
      thumbnailUrl: entry.thumbnailUrl,
      coverImageUrl: entry.thumbnailUrl.replace('w=800', 'w=1600'),
      instructor: {
        id: 'inst-mega-archive',
        name: entry.providerCollection === 'Elohim Academy MEGA Collection' ? 'Elohim Academy Security Faculty' : entry.providerCollection,
        title: 'Elohim Academy Cybersecurity Curriculum',
        email: 'admin@elohim.academy'
      },
      difficulty: entry.difficulty,
      estimatedDuration: entry.estimatedDuration,
      language: 'English',
      prerequisites: ['Foundational computer literacy & authorized lab environment'],
      learningOutcomes: [
        `Master all ${entry.moduleCount} curriculum sections structured under "${entry.title}".`,
        `Complete ${entry.videoCount} lecture walkthroughs, interactive checkpoints, and isolated security labs.`,
        'Apply verified defensive and ethical testing techniques strictly within authorized environments.'
      ],
      targetAudience: ['Cybersecurity Students', 'Ethical Hacking Trainees', 'IT Security Professionals'],
      isFree: true,
      accessType: 'free',
      price: 0,
      priceTzs: 0,
      certificateEligible: true,
      status: 'published',
      createdAt: '2026-12-01',
      updatedAt: '2026-12-01',
      modules: [], // Hydrated dynamically from public/data/mega-courses-modules.json on course open
      enrollmentCount: 0,
      rating: 4.9,
      megaFolderUrl: '', // Redacted: never expose root MEGA links to students
      megaHandle: entry.megaHandle,
      megaPath: entry.megaPath,
      providerCollection: entry.providerCollection,
      videoCount: entry.videoCount,
      docCount: entry.docCount,
      moduleCount: entry.moduleCount,
      lessonCount: entry.lessonCount,
      totalSizeFormatted: entry.totalSizeFormatted
    }));
  },

  /**
   * Synchronously resolves modules for a MEGA course if catalog JSON is loaded.
   * Zero root MEGA key exposure: resolves only Google Drive /preview streams, Admin cloud MP4s, or single-file embeds.
   */
  getCourseModulesSync(courseId: string, courseTitle?: string): CourseModule[] {
    if (!modulesCatalogCache || !modulesCatalogCache[courseId]) {
      return [];
    }

    const uploadedMap = getUploadedMediaMap();
    const courseBindings = getMergedCourseBindings(courseId);
    const resolvedTitle = courseTitle || MEGA_COURSES_INDEX.find(c => c.id === courseId)?.title || 'Cybersecurity Course';

    return modulesCatalogCache[courseId].map((cm, mIdx) => {
      const modId = cm.id || (mIdx + 1);
      const lessons: CourseLesson[] = cm.l.map((cl, lIdx) => {
        const uploaded = uploadedMap[cl.id];
        const driveBound = courseBindings[cl.id];
        const boundStreamUrl = driveBound ? toEmbeddedStreamUrl(driveBound.videoUrl, driveBound.driveFileId) : '';
        const uploadedStreamUrl = uploaded ? toEmbeddedStreamUrl(uploaded.url) : '';
        const streamUrl = boundStreamUrl || uploadedStreamUrl || '';
        const resolvedDriveId = driveBound?.driveFileId || streamUrl.match(/\/d\/([a-zA-Z0-9_-]+)/)?.[1];
        const durationSeconds = (cl.d || 10) * 60;

        const resources: LessonResourceItem[] = (cl.r || []).map((doc, dIdx) => {
          const docUpload = uploadedMap[`${cl.id}-res-${dIdx}`];
          const safeDocUrl = docUpload ? toEmbeddedStreamUrl(docUpload.url) : '';
          return {
            id: `${cl.id}-res-${dIdx}`,
            title: doc.n,
            url: safeDocUrl || `#protected-doc-${doc.h || dIdx}`,
            type: doc.n.toLowerCase().endsWith('.pdf') ? 'pdf' : 'doc',
            fileSize: formatBytes(doc.s),
            isDownloadable: Boolean(safeDocUrl)
          };
        });

        if (cl.k === 'd') {
          const safeDocUrl = streamUrl || '';
          resources.unshift({
            id: `${cl.id}-primary-doc`,
            title: cl.f,
            url: safeDocUrl || `#protected-study-${cl.id}`,
            type: cl.f.toLowerCase().endsWith('.pdf') ? 'pdf' : cl.f.toLowerCase().endsWith('.zip') ? 'archive' : 'doc',
            fileSize: formatBytes(cl.s),
            isDownloadable: Boolean(safeDocUrl)
          });
        }

        const checkpoints = generateTopicCheckpoints(cl.t, cm.t, resolvedTitle, cl.id, durationSeconds);

        return {
          id: cl.id,
          moduleId: modId,
          courseId,
          title: cl.t,
          contentType: (cl.k === 'v' || Boolean(streamUrl)) ? 'video' : 'reading',
          durationMinutes: cl.d || 10,
          content: [
            `### Lesson Overview: ${cl.t}`,
            `Welcome to **${cl.t}** inside **${cm.t}** of *${resolvedTitle}*.`,
            `### Maelezo Mafupi (Swahili Summary)`,
            `Somo hili linaelezea kwa vitendo mbinu za **${cl.t}** chini ya moduli ya *${cm.t}*. Soma maelezo, fungua video ndani ya platform, na ujibu maswali ya ukaguzi (checkpoints) ili kukamilisha hatua hii.`,
            `### Isolated Course Media & Security Status`,
            `- **Original File:** \`${cl.f}\`${cl.s ? ` (${formatBytes(cl.s)})` : ''}\n- **Course Directory:** \`${resolvedTitle} / ${cm.t}\`\n- **Stream Status:** ${resolvedDriveId ? `Google Drive Embedded Stream Ready (\`${driveBound?.fileName || cl.f}\`)` : streamUrl ? `Cloud Stream Active (\`${uploaded?.fileName || driveBound?.fileName || cl.f}\`)` : cl.note ? cl.note : 'Protected Course Studio — Ready for Admin Google Drive / Cloud Stream Binding or Local MP4 Playback'}\n- **Course Security Isolation:** External root repository browsing is disabled so only this course's authorized content is accessible.`
          ].join('\n\n'),
          videoUrl: streamUrl || undefined,
          driveFileId: resolvedDriveId,
          drivePreviewUrl: resolvedDriveId ? `https://drive.google.com/file/d/${resolvedDriveId}/preview` : undefined,
          driveDownloadUrl: undefined, // Redacted: keep course resources isolated inside platform player
          megaHandle: cl.h,
          fileSizeBytes: cl.s,
          resources,
          checkpoints,
          order: lIdx + 1
        };
      });

      return {
        id: modId,
        courseId,
        title: cm.t,
        description: `Module ${modId} structured strictly from "${cm.t}" inside ${resolvedTitle}.`,
        order: modId,
        lessons
      };
    });
  },

  async loadCourseModules(courseId: string, courseTitle?: string): Promise<CourseModule[]> {
    await this.ensureCatalogLoaded();
    return this.getCourseModulesSync(courseId, courseTitle);
  },

  /**
   * Builds isolated Interactive VideoLesson[] exclusively for a single MEGA course.
   */
  getCourseVideosSync(courseId: string, course?: Course): VideoLesson[] {
    const modules = this.getCourseModulesSync(courseId, course?.title);
    const videos: VideoLesson[] = [];
    const uploadedMap = getUploadedMediaMap();

    modules.forEach((m, mIdx) => {
      const modNum = typeof m.id === 'number' ? m.id : mIdx + 1;
      m.lessons.forEach((l) => {
        if (l.contentType === 'video' || l.videoUrl) {
          const uploaded = uploadedMap[l.id];
          const resolvedUrl = uploaded ? toEmbeddedStreamUrl(uploaded.url) : (l.drivePreviewUrl || l.videoUrl || '');
          const isDriveStream = resolvedUrl.includes('drive.google.com');
          const durSec = (l.durationMinutes || 10) * 60;
          videos.push({
            id: l.id,
            moduleId: modNum,
            lessonId: l.id,
            title: l.title,
            description: `${m.title} — ${isDriveStream ? 'Google Drive Embedded Stream' : resolvedUrl ? 'Elohim Cloud Stream' : 'Protected Course Studio'}${l.fileSizeBytes ? ` (${formatBytes(l.fileSizeBytes)})` : ''}`,
            durationSeconds: durSec,
            videoUrl: resolvedUrl,
            thumbnailUrl: course?.thumbnailUrl || 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80',
            sourceAttribution: `${course?.title || 'Elohim Academy'} • ${m.title}`,
            sourceUrl: undefined,
            language: course?.language || 'English',
            learningObjectives: [
              `Understand core principles covered in ${l.title}.`,
              `Apply techniques from ${m.title} strictly within authorized environments.`
            ],
            chapters: [
              { title: 'Introduction & Scope', timestampSeconds: 0 },
              { title: 'Core Demonstration', timestampSeconds: Math.round(durSec * 0.35) },
              { title: 'Summary & Verification', timestampSeconds: Math.round(durSec * 0.75) }
            ],
            checkpoints: l.checkpoints || [],
            transcript: `Module: ${m.title}\nLesson: ${l.title}\nCourse: ${course?.title || ''}\n\n${l.content}`
          });
        }
      });
    });

    return videos;
  },

  getCourseStreamStats(courseId: string): { totalLessons: number; streamReadyCount: number; driveCount: number; cloudCount: number } {
    const mods = modulesCatalogCache?.[courseId] || [];
    const uploadedMap = getUploadedMediaMap();
    const bindings = getMergedCourseBindings(courseId);
    let totalLessons = 0;
    let driveCount = 0;
    let cloudCount = 0;
    for (const m of mods) {
      for (const l of m.l) {
        totalLessons++;
        const bound = bindings[l.id];
        const up = uploadedMap[l.id];
        if (bound?.driveFileId || bound?.videoUrl?.includes('drive.google.com') || up?.url?.includes('drive.google.com')) {
          driveCount++;
        } else if (bound?.videoUrl || up?.url) {
          cloudCount++;
        }
      }
    }
    return {
      totalLessons,
      streamReadyCount: driveCount + cloudCount,
      driveCount,
      cloudCount
    };
  },

  importDriveStreamsManifestJson(manifest: Record<string, Record<string, CourseDriveBinding>>): { coursesImported: number; streamsImported: number } {
    const current = getDriveBindingsMap();
    let coursesImported = 0;
    let streamsImported = 0;
    for (const [cid, lessonMap] of Object.entries(manifest || {})) {
      if (!lessonMap || typeof lessonMap !== 'object' || Array.isArray(lessonMap)) continue;
      current[cid] = { ...(current[cid] || {}), ...lessonMap };
      coursesImported++;
      streamsImported += Object.keys(lessonMap).length;
    }
    localStorage.setItem(STORAGE_DRIVE_BINDINGS_KEY, JSON.stringify(current));
    return { coursesImported, streamsImported };
  },

  exportAllDriveStreamsManifest(): Record<string, Record<string, CourseDriveBinding>> {
    const localMap = getDriveBindingsMap();
    const merged: Record<string, Record<string, CourseDriveBinding>> = { ...staticDriveStreamsCache };
    for (const [cid, map] of Object.entries(localMap)) {
      merged[cid] = { ...(merged[cid] || {}), ...map };
    }
    return merged;
  },

  getAllCollections(): string[] {
    const set = new Set<string>(MEGA_COURSES_INDEX.map(c => c.providerCollection));
    return Array.from(set);
  }
};
