import type { Course, CourseLesson, CourseModule, LessonResourceItem } from '../types/course';
import type { VideoCheckpoint, VideoLesson } from '../types/video';
import { MEGA_COURSES_INDEX, MEGA_ROOT_URL, type MegaCourseIndexEntry } from '../data/megaCoursesIndex';

interface CompactDocRef {
  n: string; // filename
  h: string; // mega handle
  s: number; // size bytes
}

interface CompactMegaLesson {
  id: string;
  t: string; // clean title
  f: string; // original filename
  h: string; // mega file handle
  s: number; // size bytes
  d: number; // duration minutes
  k: 'v' | 'd'; // video or document
  r?: CompactDocRef[];
}

interface CompactMegaModule {
  id: number;
  t: string; // module title
  h?: string; // mega folder handle
  l: CompactMegaLesson[];
}

const STORAGE_UPLOADED_MEDIA_KEY = 'elohim_mega_uploaded_media_v1';

let modulesCatalogCache: Record<string, CompactMegaModule[]> | null = null;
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
        const res = await fetch('./data/mega-courses-modules.json');
        if (res.ok) {
          const parsed = await res.json();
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

  /**
   * Builds initial Course objects from MEGA_COURSES_INDEX (lightweight, zero localStorage bloat).
   */
  getIndexedMegaCourses(): Course[] {
    return MEGA_COURSES_INDEX.map((entry: MegaCourseIndexEntry) => ({
      id: entry.id,
      slug: entry.slug,
      title: entry.title,
      subtitle: entry.subtitle,
      description: `Independent structured curriculum extracted directly from MEGA folder "${entry.title}" (${entry.providerCollection}). Contains ${entry.moduleCount} module directories, ${entry.videoCount} video lectures, and ${entry.docCount} study documents totaling ${entry.totalSizeFormatted}.`,
      category: entry.category,
      thumbnailUrl: entry.thumbnailUrl,
      coverImageUrl: entry.thumbnailUrl.replace('w=800', 'w=1600'),
      instructor: {
        id: 'inst-mega-archive',
        name: entry.providerCollection === 'Elohim Academy MEGA Collection' ? 'Elohim Academy Security Faculty' : entry.providerCollection,
        title: 'Curated MEGA Repository Curriculum',
        email: 'admin@elohim.academy'
      },
      difficulty: entry.difficulty,
      estimatedDuration: entry.estimatedDuration,
      language: 'English',
      prerequisites: ['Foundational computer literacy & authorized lab environment'],
      learningOutcomes: [
        `Master all ${entry.moduleCount} curriculum sections structured under "${entry.title}".`,
        `Complete ${entry.videoCount} lecture walkthroughs and interactive checkpoints.`,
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
      megaFolderUrl: entry.megaFolderUrl,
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
   */
  getCourseModulesSync(courseId: string, courseTitle?: string): CourseModule[] {
    if (!modulesCatalogCache || !modulesCatalogCache[courseId]) {
      return [];
    }

    const uploadedMap = getUploadedMediaMap();
    const resolvedTitle = courseTitle || MEGA_COURSES_INDEX.find(c => c.id === courseId)?.title || 'Cybersecurity Course';

    return modulesCatalogCache[courseId].map((cm, mIdx) => {
      const modId = cm.id || (mIdx + 1);
      const lessons: CourseLesson[] = cm.l.map((cl, lIdx) => {
        const megaFileUrl = `${MEGA_ROOT_URL}/file/${cl.h}`;
        const uploaded = uploadedMap[cl.id];
        const streamUrl = uploaded ? uploaded.url : megaFileUrl;
        const durationSeconds = (cl.d || 10) * 60;

        const resources: LessonResourceItem[] = (cl.r || []).map((doc, dIdx) => ({
          id: `${cl.id}-res-${dIdx}`,
          title: doc.n,
          url: `${MEGA_ROOT_URL}/file/${doc.h}`,
          type: doc.n.toLowerCase().endsWith('.pdf') ? 'pdf' : 'doc',
          fileSize: formatBytes(doc.s),
          isDownloadable: true
        }));

        if (cl.k === 'd') {
          resources.unshift({
            id: `${cl.id}-primary-doc`,
            title: cl.f,
            url: megaFileUrl,
            type: cl.f.toLowerCase().endsWith('.pdf') ? 'pdf' : cl.f.toLowerCase().endsWith('.zip') ? 'archive' : 'doc',
            fileSize: formatBytes(cl.s),
            isDownloadable: true
          });
        }

        const checkpoints = generateTopicCheckpoints(cl.t, cm.t, resolvedTitle, cl.id, durationSeconds);

        return {
          id: cl.id,
          moduleId: modId,
          courseId,
          title: cl.t,
          contentType: cl.k === 'v' ? 'video' : 'reading',
          durationMinutes: cl.d || 10,
          content: [
            `### Lesson Overview: ${cl.t}`,
            `Welcome to **${cl.t}** inside **${cm.t}** of *${resolvedTitle}*.`,
            `### Maelezo Mafupi (Swahili Summary)`,
            `Somo hili linaelezea kwa vitendo mbinu za **${cl.t}** chini ya moduli ya *${cm.t}*. Soma maelezo, fungua faili za marejeleo, na ujibu maswali ya ukaguzi (checkpoints) ili kukamilisha hatua hii.`,
            `### Source Media & Verification Details`,
            `- **Original File:** \`${cl.f}\` (${formatBytes(cl.s)})\n- **Course Directory:** \`${resolvedTitle} / ${cm.t}\`\n- **Media Stream Status:** ${uploaded ? `Uploaded & Active in Cloud Storage (\`${uploaded.fileName}\`)` : 'Indexed from Official MEGA Repository (Ready for MEGA launch, local MP4 playback, or Admin Cloud Upload)'}\n- **Direct MEGA Reference:** [${cl.f}](${megaFileUrl})`
          ].join('\n\n'),
          videoUrl: cl.k === 'v' ? streamUrl : undefined,
          driveDownloadUrl: megaFileUrl,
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
        description: `Module ${modId} extracted strictly from folder "${cm.t}" inside ${resolvedTitle}.`,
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
          const durSec = (l.durationMinutes || 10) * 60;
          videos.push({
            id: l.id,
            moduleId: modNum,
            lessonId: l.id,
            title: l.title,
            description: `${m.title} — Source: ${l.driveDownloadUrl ? 'MEGA Cloud Node' : 'Course Media'} (${formatBytes(l.fileSizeBytes || 0)})`,
            durationSeconds: durSec,
            videoUrl: uploaded ? uploaded.url : (l.videoUrl || ''),
            thumbnailUrl: course?.thumbnailUrl || 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80',
            sourceAttribution: `${course?.title || 'Elohim Academy'} • ${m.title}`,
            sourceUrl: l.driveDownloadUrl,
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

  getAllCollections(): string[] {
    const set = new Set<string>(MEGA_COURSES_INDEX.map(c => c.providerCollection));
    return Array.from(set);
  }
};
