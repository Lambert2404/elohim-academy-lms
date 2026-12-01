import type {
  Course,
  CourseEnrollment,
  CourseModule,
  PlatformStats
} from '../types/course';
import type { VideoLesson } from '../types/video';
import { allModules } from '../data/modulesData';
import { allVideoLessons } from '../data/videoLessonsData';
import { megaCatalogService } from './megaCatalogService';

const STORAGE_COURSES_KEY = 'elohim_lms_courses_v2';
const STORAGE_MEGA_OVERRIDES_KEY = 'elohim_lms_mega_overrides_v1';
const STORAGE_ENROLLMENTS_KEY = 'elohim_lms_enrollments_v2';

// Build initial seed modules from allModules (Course 1)
function buildNetworkingBasicsModules(): CourseModule[] {
  return allModules.map(m => ({
    id: m.id,
    courseId: 'course-net-01',
    title: `Module ${m.id}: ${m.title}`,
    description: m.overview,
    order: m.id,
    lessons: m.lessons.map((l, lIdx) => ({
      id: l.id,
      moduleId: m.id,
      courseId: 'course-net-01',
      title: l.title,
      contentType: l.diagram ? 'interactive' : 'reading',
      durationMinutes: l.durationMinutes,
      content: l.content,
      order: lIdx + 1
    }))
  }));
}

// Build initial seed modules from allVideoLessons (Course 2: ZeroToMastery)
function buildCyberNetworkingModules(): CourseModule[] {
  // Group 28 lectures into 6 thematic sections
  const sections = [
    { id: 1, title: 'Section 1: Foundations of Computer Networking', lectures: [1, 2, 3, 4] },
    { id: 2, title: 'Section 2: Network Hardware & Topologies', lectures: [5, 6, 7, 8, 9, 10, 11, 12, 13] },
    { id: 3, title: 'Section 3: IP Addressing & Subnetting Mechanics', lectures: [14, 15, 16] },
    { id: 4, title: 'Section 4: The OSI & TCP/IP Architecture', lectures: [17, 18, 19] },
    { id: 5, title: 'Section 5: Internet Application & Transport Protocols', lectures: [20, 21, 22, 23, 24, 25] },
    { id: 6, title: 'Section 6: Network Security Threats & Host Defense', lectures: [26, 27, 28] }
  ];

  return sections.map(sec => ({
    id: sec.id,
    courseId: 'course-cyber-net-02',
    title: sec.title,
    description: `Core video lectures, transcripts, and interactive checkpoints for ${sec.title}.`,
    order: sec.id,
    lessons: sec.lectures.map((lecNum, idx) => {
      const v = allVideoLessons[lecNum - 1] || allVideoLessons[0];
      return {
        id: `c2-les-${lecNum}`,
        moduleId: sec.id,
        courseId: 'course-cyber-net-02',
        title: v.title,
        contentType: 'video',
        durationMinutes: Math.round(v.durationSeconds / 60),
        content: `### ${v.title}\n\n${v.description}\n\n**Duration:** ~${Math.round(v.durationSeconds / 60)} minutes.\n\n#### Synchronized Lecture Transcript\n\n${v.transcript || 'Transcript available in video player.'}`,
        videoUrl: v.videoUrl,
        drivePreviewUrl: v.videoUrl,
        driveDownloadUrl: v.videoUrl.replace('/preview', ''),
        checkpoints: v.checkpoints,
        order: idx + 1
      };
    })
  }));
}

function getInitialCourses(): Course[] {
  return [
    {
      id: 'course-net-01',
      slug: 'networking-basics-zero-to-practical',
      title: 'Networking Basics – From Zero to Practical Networking',
      subtitle: 'The comprehensive foundational engineering course inspired by Cisco Networking Academy standards.',
      description: 'Master foundational protocols, Ethernet MAC forwarding, bitwise IPv4 subnetting, router default gateways, DHCP, DNS, and hands-on network troubleshooting using our deterministic browser simulator.',
      category: 'networking',
      thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
      coverImageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1600&q=80',
      instructor: {
        id: 'inst-01',
        name: 'Prof. David K. Mensah',
        title: 'Lead Network Systems Instructor, CCNA Certified',
        email: 'instructor@elohim.academy'
      },
      difficulty: 'beginner',
      estimatedDuration: '22 Hours',
      language: 'English',
      prerequisites: ['Basic computer literacy', 'A desire to understand how the Internet works'],
      learningOutcomes: [
        'Understand the 7-layer OSI and 4-layer TCP/IP models.',
        'Calculate IPv4 address subnet masks, network IDs, and broadcast addresses.',
        'Configure Layer 2 Ethernet switches and Layer 3 routers in virtual topologies.',
        'Diagnose network faults using ping, ipconfig, tracert, and arp.'
      ],
      targetAudience: ['University students', 'Aspiring network technicians', 'Beginners entering IT'],
      isFree: true,
      accessType: 'free',
      priceTzs: 0,
      priceUsd: 0,
      certificateEligible: true,
      status: 'published',
      createdAt: '2026-11-01',
      updatedAt: '2026-11-29',
      modules: buildNetworkingBasicsModules(),
      featured: true,
      enrollmentCount: 148,
      rating: 4.9
    },
    {
      id: 'course-cyber-net-02',
      slug: 'intro-to-networking-for-cybersecurity',
      title: 'Introduction to Networking for Cybersecurity & Defense',
      subtitle: 'High-definition 28-lecture series with Google Drive cloud streaming and interactive checkpoints.',
      description: 'Built specifically for cybersecurity practitioners who need an intimate understanding of network packet mechanics, host-based firewalls, common threat vectors, port scanning defenses, and protocol headers.',
      category: 'cybersecurity',
      thumbnailUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80',
      coverImageUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1600&q=80',
      instructor: {
        id: 'inst-02',
        name: 'Dr. S. K. Elohim',
        title: 'Founder & Chief Academic Officer, Elohim Academy',
        email: 'admin@elohim.academy'
      },
      difficulty: 'beginner',
      estimatedDuration: '18 Hours',
      language: 'English',
      prerequisites: ['Foundational computing knowledge'],
      learningOutcomes: [
        'Analyze common network security threat vectors (DDoS, MitM, spoofing).',
        'Configure stateful host packet inspection using Windows Firewall.',
        'Understand client-server vs peer-to-peer security boundaries.',
        'Identify vulnerable unencrypted protocols (HTTP, FTP, Telnet) vs secure equivalents (HTTPS, SFTP, SSH).'
      ],
      targetAudience: ['Cybersecurity analysts', 'Security operations center (SOC) beginners', 'Network defenders'],
      isFree: false,
      accessType: 'paid',
      priceTzs: 65000,
      priceUsd: 25,
      accessDurationDays: 365,
      acceptedPaymentMethods: ['mpesa', 'mixx', 'airtel', 'halopesa', 'whatsapp_manual'],
      paymentInstructions: 'Pay via Vodacom M-Pesa, Mixx by Yas, Airtel Money, HaloPesa, or connect with our official WhatsApp admissions line (+255789418753) for instant invoice activation.',
      certificateEligible: true,
      status: 'published',
      createdAt: '2026-11-20',
      updatedAt: '2026-11-29',
      modules: buildCyberNetworkingModules(),
      featured: true,
      enrollmentCount: 92,
      rating: 5.0
    }
  ];
}

function getMegaOverrides(): Record<string, Partial<Course>> {
  try {
    const raw = localStorage.getItem(STORAGE_MEGA_OVERRIDES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function getStoredCourses(): Course[] {
  let coreAndCustom: Course[] = [];
  try {
    const raw = localStorage.getItem(STORAGE_COURSES_KEY);
    if (raw) {
      const parsed: Course[] = JSON.parse(raw);
      const legacyDemoIds = new Set(['course-python-demo', 'course-sample-01', 'course-demo-01']);
      const valid = parsed.filter(c => c.id && !c.id.startsWith('mega-') && !legacyDemoIds.has(c.id));
      if (valid.length > 0) {
        coreAndCustom = valid.map(c => {
          if (!c.accessType) {
            c.accessType = c.isFree ? 'free' : 'paid';
          }
          if (c.id === 'course-cyber-net-02') {
            c.isFree = false;
            c.accessType = 'paid';
            c.priceTzs = 65000;
            c.priceUsd = 25;
            c.acceptedPaymentMethods = ['mpesa', 'mixx', 'airtel', 'halopesa', 'whatsapp_manual'];
            c.paymentInstructions = 'Pay via Vodacom M-Pesa, Mixx by Yas, Airtel Money, HaloPesa, or connect with our official WhatsApp admissions line (+255789418753) for instant invoice activation.';
          }
          return c;
        });
      }
    }
  } catch (e) {
    console.error('Failed to read courses from storage', e);
  }

  if (coreAndCustom.length === 0) {
    coreAndCustom = getInitialCourses();
    try {
      localStorage.setItem(STORAGE_COURSES_KEY, JSON.stringify(coreAndCustom));
    } catch {}
  }

  // Merge all 129 genuine independent MEGA courses cleanly without bloating localStorage
  const overrides = getMegaOverrides();
  const megaCourses = megaCatalogService
    .getIndexedMegaCourses()
    .filter(mc => !(overrides[mc.id] as any)?._deleted)
    .map(mc => {
      const ov = overrides[mc.id];
      const hydratedModules = ov?.modules && ov.modules.length > 0
        ? ov.modules
        : megaCatalogService.getCourseModulesSync(mc.id, ov?.title || mc.title);
      return {
        ...mc,
        ...(ov || {}),
        modules: hydratedModules
      };
    });

  return [...coreAndCustom, ...megaCourses];
}

function saveCourses(courses: Course[]): void {
  try {
    const coreAndCustom = courses.filter(c => !c.id.startsWith('mega-'));
    localStorage.setItem(STORAGE_COURSES_KEY, JSON.stringify(coreAndCustom));

    // Persist lightweight overrides for MEGA courses (avoiding massive duplicate JSON in localStorage)
    const existingOverrides = getMegaOverrides();
    const megaMap: Record<string, Partial<Course>> = {};
    // Preserve any _deleted tombstones
    Object.entries(existingOverrides).forEach(([id, val]) => {
      if ((val as any)?._deleted) megaMap[id] = val;
    });
    courses.filter(c => c.id.startsWith('mega-')).forEach(c => {
      megaMap[c.id] = {
        title: c.title,
        subtitle: c.subtitle,
        description: c.description,
        status: c.status,
        isFree: c.isFree,
        accessType: c.accessType,
        price: c.price,
        priceTzs: c.priceTzs,
        enrollmentCount: c.enrollmentCount,
        approvedAt: c.approvedAt,
        approvedBy: c.approvedBy,
        publishedAt: c.publishedAt,
        updatedAt: c.updatedAt
      };
    });
    localStorage.setItem(STORAGE_MEGA_OVERRIDES_KEY, JSON.stringify(megaMap));
  } catch (e) {
    console.error('Failed to save courses', e);
  }
}

function getStoredEnrollments(): CourseEnrollment[] {
  try {
    const raw = localStorage.getItem(STORAGE_ENROLLMENTS_KEY);
    if (raw) {
      const parsed: CourseEnrollment[] = JSON.parse(raw);
      // Filter out any legacy seed mock enrollments
      const cleaned = parsed.filter(e => e.userId !== 'usr-student-001');
      if (cleaned.length !== parsed.length) {
        saveEnrollments(cleaned);
      }
      return cleaned;
    }
  } catch (e) {
    console.error('Failed to read enrollments', e);
  }

  return [];
}

function saveEnrollments(enrollments: CourseEnrollment[]): void {
  try {
    localStorage.setItem(STORAGE_ENROLLMENTS_KEY, JSON.stringify(enrollments));
  } catch (e) {
    console.error('Failed to save enrollments', e);
  }
}

export const courseService = {
  // --- Course CRUD Operations ---
  getAllCourses(): Course[] {
    return getStoredCourses();
  },

  getPublishedCourses(): Course[] {
    return getStoredCourses().filter(c => c.status === 'published');
  },

  getCourseById(courseId: string): Course | undefined {
    return getStoredCourses().find(c => c.id === courseId);
  },

  getCourseBySlug(slug: string): Course | undefined {
    return getStoredCourses().find(c => c.slug === slug);
  },

  createCourse(courseData: Partial<Course>): Course {
    const courses = getStoredCourses();
    const newId = `course-${Date.now()}`;
    const slug = (courseData.title || 'new-course')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const newCourse: Course = {
      id: newId,
      slug,
      title: courseData.title || 'Untitled Course',
      subtitle: courseData.subtitle || '',
      description: courseData.description || '',
      category: courseData.category || 'networking',
      thumbnailUrl: courseData.thumbnailUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
      coverImageUrl: courseData.coverImageUrl || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1600&q=80',
      instructor: courseData.instructor || {
        id: 'inst-default',
        name: 'Elohim Academy Faculty',
        title: 'Course Instructor'
      },
      difficulty: courseData.difficulty || 'beginner',
      estimatedDuration: courseData.estimatedDuration || '10 Hours',
      language: courseData.language || 'English',
      prerequisites: courseData.prerequisites || [],
      learningOutcomes: courseData.learningOutcomes || [],
      targetAudience: courseData.targetAudience || [],
      isFree: courseData.isFree ?? true,
      price: courseData.price || 0,
      priceTzs: courseData.priceTzs ?? (courseData.price || 0),
      accessType: courseData.accessType || (courseData.isFree === false ? 'paid' : 'free'),
      acceptedPaymentMethods: courseData.acceptedPaymentMethods || ['mpesa', 'mixx', 'airtel', 'halopesa', 'whatsapp_manual'],
      paymentInstructions: courseData.paymentInstructions || 'Pay via M-Pesa, Mixx by Yas, Airtel Money or HaloPesa, or connect via WhatsApp +255789418753 for instant assistance.',
      certificateEligible: courseData.certificateEligible ?? true,
      status: courseData.status || 'draft',
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      modules: courseData.modules || [],
      enrollmentCount: 0,
      rating: 5.0
    };

    courses.push(newCourse);
    saveCourses(courses);
    return newCourse;
  },

  updateCourse(courseId: string, updates: Partial<Course>): Course {
    const courses = getStoredCourses();
    const idx = courses.findIndex(c => c.id === courseId);
    if (idx === -1) throw new Error('Course not found');

    const updated: Course = {
      ...courses[idx],
      ...updates,
      updatedAt: new Date().toISOString().split('T')[0]
    };

    courses[idx] = updated;
    saveCourses(courses);
    return updated;
  },

  deleteCourse(courseId: string): boolean {
    if (courseId.startsWith('mega-')) {
      const overrides = getMegaOverrides();
      overrides[courseId] = { ...(overrides[courseId] || {}), _deleted: true } as any;
      localStorage.setItem(STORAGE_MEGA_OVERRIDES_KEY, JSON.stringify(overrides));
    } else {
      const courses = getStoredCourses();
      const filtered = courses.filter(c => c.id !== courseId);
      if (filtered.length === courses.length) return false;
      saveCourses(filtered);
    }

    // Purge stale enrollments referencing the deleted course
    const enrollments = getStoredEnrollments();
    const cleanedEnrollments = enrollments.filter(e => e.courseId !== courseId);
    if (cleanedEnrollments.length !== enrollments.length) {
      saveEnrollments(cleanedEnrollments);
    }
    return true;
  },

  ensureDefaultEnrollments(userId: string): CourseEnrollment[] {
    const existing = this.getUserEnrollments(userId);
    if (existing.length === 0) {
      // Auto-enroll ONLY in flagship free starter course so dashboard isn't flooded with 130 courses
      const starterCourse = this.getCourseById('course-net-01');
      if (starterCourse && starterCourse.status === 'published' && starterCourse.accessType === 'free') {
        this.enrollStudent(userId, starterCourse.id);
      }
    }
    return this.getUserEnrollments(userId);
  },

  duplicateCourse(courseId: string): Course {
    const courses = getStoredCourses();
    const target = courses.find(c => c.id === courseId);
    if (!target) throw new Error('Course not found');

    const duplicate: Course = {
      ...target,
      id: `course-${Date.now()}`,
      slug: `${target.slug}-copy-${Math.floor(Math.random() * 1000)}`,
      title: `${target.title} (Copy)`,
      status: 'draft',
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      enrollmentCount: 0
    };

    courses.push(duplicate);
    saveCourses(courses);
    return duplicate;
  },

  submitForApproval(courseId: string): Course {
    return this.updateCourse(courseId, { 
      status: 'pending_review',
      updatedAt: new Date().toISOString().split('T')[0]
    });
  },

  approveCourse(courseId: string, reviewerName: string = 'Institutional Academic Board'): Course {
    return this.updateCourse(courseId, { 
      status: 'approved',
      approvedAt: new Date().toISOString().split('T')[0],
      approvedBy: reviewerName,
      updatedAt: new Date().toISOString().split('T')[0]
    });
  },

  rejectCourse(courseId: string, _reason?: string): Course {
    return this.updateCourse(courseId, { 
      status: 'draft',
      updatedAt: new Date().toISOString().split('T')[0]
    });
  },

  publishCourse(courseId: string): Course {
    return this.updateCourse(courseId, { 
      status: 'published',
      publishedAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    });
  },

  archiveCourse(courseId: string): Course {
    return this.updateCourse(courseId, { 
      status: 'archived',
      updatedAt: new Date().toISOString().split('T')[0]
    });
  },

  // --- Student Enrollment & Progress Isolation ---
  getUserEnrollments(userId: string): CourseEnrollment[] {
    const all = getStoredEnrollments();
    return all.filter(e => e.userId === userId);
  },

  isStudentEnrolled(userId: string, courseId: string): boolean {
    const userEnrollments = this.getUserEnrollments(userId);
    return userEnrollments.some(e => e.courseId === courseId);
  },

  enrollStudent(userId: string, courseId: string): CourseEnrollment {
    const enrollments = getStoredEnrollments();
    const existing = enrollments.find(e => e.userId === userId && e.courseId === courseId);
    if (existing) return existing;

    const newEnrollment: CourseEnrollment = {
      id: `enr-${Date.now()}`,
      userId,
      courseId,
      enrolledAt: new Date().toISOString().split('T')[0],
      status: 'active',
      progressPercentage: 0,
      lastAccessedAt: new Date().toISOString(),
      completedLessonIds: [],
      completedLabIds: [],
      quizScores: {}
    };

    enrollments.push(newEnrollment);
    saveEnrollments(enrollments);

    // Increment course enrollment count
    const courses = getStoredCourses();
    const c = courses.find(x => x.id === courseId);
    if (c) {
      c.enrollmentCount = (c.enrollmentCount || 0) + 1;
      saveCourses(courses);
    }

    return newEnrollment;
  },

  getCourseEnrollment(userId: string, courseId: string): CourseEnrollment | undefined {
    return getStoredEnrollments().find(e => e.userId === userId && e.courseId === courseId);
  },

  updateEnrollmentProgress(
    userId: string,
    courseId: string,
    updates: Partial<CourseEnrollment>
  ): CourseEnrollment {
    const enrollments = getStoredEnrollments();
    let idx = enrollments.findIndex(e => e.userId === userId && e.courseId === courseId);

    if (idx === -1) {
      // Auto-enroll if not enrolled
      const newEnr = this.enrollStudent(userId, courseId);
      enrollments.push(newEnr);
      idx = enrollments.length - 1;
    }

    const current = enrollments[idx];
    const merged: CourseEnrollment = {
      ...current,
      ...updates,
      lastAccessedAt: new Date().toISOString()
    };

    // Calculate percentage if course is found
    const course = this.getCourseById(courseId);
    if (course && (course.modules.length > 0 || (course.lessonCount && course.lessonCount > 0))) {
      const totalLessons = course.modules.length > 0
        ? course.modules.reduce((sum, m) => sum + m.lessons.length, 0)
        : (course.lessonCount || 1);
      if (totalLessons > 0) {
        const completedCount = merged.completedLessonIds.length;
        merged.progressPercentage = Math.min(100, Math.round((completedCount / totalLessons) * 100));
        if (merged.progressPercentage === 100) {
          merged.status = 'completed';
        }
      }
    }

    enrollments[idx] = merged;
    saveEnrollments(enrollments);
    return merged;
  },

  completeLesson(userId: string, courseId: string, lessonId: string, moduleId?: string | number): CourseEnrollment {
    const current = this.getCourseEnrollment(userId, courseId) || this.enrollStudent(userId, courseId);
    const completedSet = new Set(current.completedLessonIds);
    completedSet.add(lessonId);

    return this.updateEnrollmentProgress(userId, courseId, {
      completedLessonIds: Array.from(completedSet),
      lastLessonId: lessonId,
      lastModuleId: moduleId || current.lastModuleId
    });
  },

  // --- Course-Isolated Videos & Feature Architecture ---
  getCourseVideos(courseId: string): VideoLesson[] {
    if (courseId === 'course-cyber-net-02') {
      return allVideoLessons;
    }
    const course = this.getCourseById(courseId);
    if (!course) return [];

    if (courseId.startsWith('mega-')) {
      return megaCatalogService.getCourseVideosSync(courseId, course);
    }

    const extracted: VideoLesson[] = [];
    (course.modules || []).forEach((m, mIdx) => {
      (m.lessons || []).forEach((l, lIdx) => {
        if (l.contentType === 'video' || l.videoUrl || l.drivePreviewUrl) {
          extracted.push({
            id: l.id || `vid-${course.id}-${m.id}-${lIdx + 1}`,
            moduleId: typeof m.id === 'number' ? m.id : (mIdx + 1),
            lessonId: l.id,
            title: l.title || `Lecture ${lIdx + 1}`,
            description: l.content?.slice(0, 200) || `Core instructional video lecture for ${l.title}`,
            durationSeconds: (l.durationMinutes || 15) * 60,
            videoUrl: l.drivePreviewUrl || l.videoUrl || '',
            thumbnailUrl: course.thumbnailUrl || 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
            sourceAttribution: `Elohim Academy — ${course.title}`,
            language: course.language || 'English',
            learningObjectives: [`Master the practical concepts in ${l.title}`],
            chapters: [{ title: 'Lecture Overview', timestampSeconds: 0 }],
            checkpoints: l.checkpoints || []
          });
        }
      });
    });

    return extracted;
  },

  getCourseFeatures(course: Course): ('curriculum' | 'videos' | 'simulator' | 'labs' | 'thm_labs' | 'resources' | 'exam')[] {
    if (course.id === 'course-net-01') {
      return ['curriculum', 'labs', 'simulator', 'resources', 'exam'];
    }
    if (course.id === 'course-cyber-net-02') {
      return ['videos', 'thm_labs', 'curriculum', 'resources', 'exam'];
    }
    const hasVideos = Boolean(
      (course.videoCount && course.videoCount > 0) ||
      (course.modules || []).some(m => (m.lessons || []).some(l => l.contentType === 'video' || l.videoUrl || l.drivePreviewUrl))
    );
    const features: ('curriculum' | 'videos' | 'simulator' | 'labs' | 'thm_labs' | 'resources' | 'exam')[] = ['curriculum'];
    if (hasVideos) {
      features.push('videos');
    }
    if (
      course.id.startsWith('mega-') ||
      course.category === 'cybersecurity' ||
      course.category === 'networking' ||
      course.category === 'programming'
    ) {
      features.push('thm_labs');
    }
    features.push('resources', 'exam');
    return features;
  },

  getCourseIsolatedProgress(userId: string, courseId: string, globalUserProgress?: any): {
    percentage: number;
    completedCount: number;
    totalCount: number;
    statusText: string;
  } {
    if (courseId === 'course-net-01' && globalUserProgress) {
      const completedModules = Object.values(globalUserProgress.moduleProgress || {}).filter((m: any) => m.quizPassed).length;
      const completedLabs = Object.values(globalUserProgress.labProgress || {}).filter((l: any) => l.completed).length;
      const isExamPassed = !!globalUserProgress.finalExam?.passed;
      const totalCount = 13 + 13 + 1; // 13 modules + 13 labs + 1 final exam
      const completedCount = completedModules + completedLabs + (isExamPassed ? 1 : 0);
      const percentage = Math.min(100, Math.round((completedCount / totalCount) * 100));
      return {
        percentage,
        completedCount,
        totalCount,
        statusText: `${completedModules} Mods • ${completedLabs} Labs Completed`
      };
    }

    const enrollment = this.getCourseEnrollment(userId, courseId);
    const course = this.getCourseById(courseId);
    const totalLessons = course
      ? (course.modules.length > 0
          ? course.modules.reduce((sum, m) => sum + m.lessons.length, 0)
          : (course.lessonCount || 1))
      : 1;
    const completedLessons = enrollment?.completedLessonIds.length || 0;
    const percentage = enrollment?.progressPercentage ?? Math.min(100, Math.round((completedLessons / Math.max(totalLessons, 1)) * 100));

    return {
      percentage,
      completedCount: completedLessons,
      totalCount: totalLessons,
      statusText: `${completedLessons} of ${totalLessons} Lessons Completed`
    };
  },

  // --- Platform Analytics & Reporting ---
  getPlatformStats(): PlatformStats {
    const courses = getStoredCourses();
    const enrollments = getStoredEnrollments();

    // Unique students in enrollments
    const uniqueStudents = new Set(enrollments.map(e => e.userId)).size;
    const published = courses.filter(c => c.status === 'published').length;
    const drafts = courses.filter(c => c.status === 'draft').length;

    // Completed courses count
    const completed = enrollments.filter(e => e.status === 'completed').length;
    const completionRate = enrollments.length > 0 ? Math.round((completed / enrollments.length) * 100) : 0;

    return {
      totalStudents: Math.max(uniqueStudents, 1),
      totalInstructors: 4,
      totalCourses: courses.length,
      publishedCourses: published,
      draftCourses: drafts,
      totalEnrollments: enrollments.length,
      activeStudents: Math.max(uniqueStudents, 1),
      courseCompletionRate: completionRate,
      certificatesIssued: completed
    };
  }
};
