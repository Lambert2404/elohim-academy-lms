import type {
  Course,
  CourseEnrollment,
  CourseModule,
  PlatformStats
} from '../types/course';
import { allModules } from '../data/modulesData';
import { allVideoLessons } from '../data/videoLessonsData';

const STORAGE_COURSES_KEY = 'elohim_lms_courses_v2';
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
      price: 0,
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
      isFree: true,
      price: 0,
      certificateEligible: true,
      status: 'published',
      createdAt: '2026-11-20',
      updatedAt: '2026-11-29',
      modules: buildCyberNetworkingModules(),
      featured: true,
      enrollmentCount: 92,
      rating: 5.0
    },
    {
      id: 'course-cyber-03',
      slug: 'cybersecurity-threat-defense-essentials',
      title: 'Cybersecurity Fundamentals & Threat Defense',
      subtitle: 'Hands-on exploration of intrusion detection, encryption, and incident response.',
      description: 'Explore core defense-in-depth principles: public key infrastructure (PKI), TLS handshakes, password hashing, access control lists (ACLs), Wi-Fi security, and defensive incident handling.',
      category: 'cybersecurity',
      thumbnailUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
      coverImageUrl: 'https://images.unsplash.com/photo-1510511459019-5dda7724fd87?auto=format&fit=crop&w=1600&q=80',
      instructor: {
        id: 'inst-03',
        name: 'Sarah M. Chen',
        title: 'Cyber Defense Specialist & CISSP Instructor',
        email: 'sarah.chen@elohim.academy'
      },
      difficulty: 'intermediate',
      estimatedDuration: '16 Hours',
      language: 'English',
      prerequisites: ['Networking Basics or equivalent knowledge'],
      learningOutcomes: [
        'Deploy symmetric and asymmetric encryption schemes.',
        'Recognize social engineering and phishing attack patterns.',
        'Harden server endpoints and network perimeters.',
        'Draft an actionable Incident Response Plan.'
      ],
      targetAudience: ['Junior security analysts', 'System administrators'],
      isFree: true,
      price: 0,
      certificateEligible: true,
      status: 'published',
      createdAt: '2026-11-15',
      updatedAt: '2026-11-29',
      modules: [
        {
          id: 1,
          courseId: 'course-cyber-03',
          title: 'Module 1: The Modern Threat Landscape',
          description: 'Understanding malware types, ransomware economics, and attack lifecycles.',
          order: 1,
          lessons: [
            {
              id: 'c3-les-1',
              moduleId: 1,
              courseId: 'course-cyber-03',
              title: 'Anatomy of a Cyber Attack',
              contentType: 'reading',
              durationMinutes: 25,
              content: '### The Cyber Kill Chain\n\nUnderstanding reconnaissance, weaponization, delivery, exploitation, installation, command & control (C2), and actions on objectives.',
              order: 1
            },
            {
              id: 'c3-les-2',
              moduleId: 1,
              courseId: 'course-cyber-03',
              title: 'Ransomware & Social Engineering Mechanics',
              contentType: 'interactive',
              durationMinutes: 30,
              content: '### Social Engineering Defense\n\nHow spear-phishing, baiting, and watering hole attacks compromise perimeter defenses.',
              order: 2
            }
          ]
        },
        {
          id: 2,
          courseId: 'course-cyber-03',
          title: 'Module 2: Cryptographic Foundations & PKI',
          description: 'Ciphers, AES, RSA, digital certificates, and TLS handshakes.',
          order: 2,
          lessons: [
            {
              id: 'c3-les-3',
              moduleId: 2,
              courseId: 'course-cyber-03',
              title: 'Symmetric vs Asymmetric Cryptography',
              contentType: 'reading',
              durationMinutes: 30,
              content: '### Public Key Infrastructure\n\nWhy AES-256 encrypts the payload while RSA/ECC handles key exchange.',
              order: 1
            }
          ]
        }
      ],
      featured: false,
      enrollmentCount: 65,
      rating: 4.8
    },
    {
      id: 'course-prog-04',
      slug: 'python-for-network-automation',
      title: 'Python for Network Automation & Security Scripting',
      subtitle: 'Programmatic router configuration, automated ping sweeps, and packet inspection.',
      description: 'Learn Python programming targeted at networking engineers: write scripts to parse configuration files, interact with switches via SSH, automate ping testing, and consume network device REST APIs.',
      category: 'programming',
      thumbnailUrl: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=800&q=80',
      coverImageUrl: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1600&q=80',
      instructor: {
        id: 'inst-04',
        name: 'James K. Mwangi',
        title: 'Senior DevNet Engineer & Software Architect',
        email: 'james.mwangi@elohim.academy'
      },
      difficulty: 'intermediate',
      estimatedDuration: '20 Hours',
      language: 'English',
      prerequisites: ['Basic network terminology and computer literacy'],
      learningOutcomes: [
        'Write modular Python scripts using functions, lists, and dictionaries.',
        'Automate SSH connections to network equipment using Netmiko/Paramiko.',
        'Parse JSON and YAML configurations from network RESTCONF APIs.',
        'Build automated diagnostic ping and traceroute verification scripts.'
      ],
      targetAudience: ['Network administrators wanting to automate repetitive tasks', 'DevOps learners'],
      isFree: true,
      price: 0,
      certificateEligible: true,
      status: 'published',
      createdAt: '2026-11-10',
      updatedAt: '2026-11-29',
      modules: [
        {
          id: 1,
          courseId: 'course-prog-04',
          title: 'Module 1: Python Essentials for Engineers',
          description: 'Data types, loops, IP address manipulation with ipaddress library.',
          order: 1,
          lessons: [
            {
              id: 'c4-les-1',
              moduleId: 1,
              courseId: 'course-prog-04',
              title: 'Working with IPv4 Addresses in Python',
              contentType: 'reading',
              durationMinutes: 25,
              content: '```python\nimport ipaddress\n\nnet = ipaddress.ip_network("192.168.1.0/24")\nprint(f"Total hosts: {net.num_addresses - 2}")\n```',
              order: 1
            }
          ]
        }
      ],
      featured: false,
      enrollmentCount: 51,
      rating: 4.9
    },
    {
      id: 'course-db-05',
      slug: 'relational-database-design-and-sql',
      title: 'Relational Database Design & SQL Essentials',
      subtitle: 'From ER diagrams to complex multi-table queries, indexing, and ACID transactions.',
      description: 'Master practical relational database principles: Entity Relationship Modeling, 1NF/2NF/3NF normalization, writing SQL queries (SELECT, JOIN, GROUP BY), index optimization, and transaction safety in PostgreSQL.',
      category: 'database',
      thumbnailUrl: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=800&q=80',
      coverImageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1600&q=80',
      instructor: {
        id: 'inst-05',
        name: 'Elena Rostova',
        title: 'Database Architect & Enterprise Data Engineer',
        email: 'elena.rostova@elohim.academy'
      },
      difficulty: 'beginner',
      estimatedDuration: '14 Hours',
      language: 'English',
      prerequisites: ['Basic computer skills'],
      learningOutcomes: [
        'Design relational data schemas using ER diagrams and primary/foreign keys.',
        'Write complex SQL queries utilizing INNER, LEFT, and FULL OUTER JOINs.',
        'Create indexes to speed up query execution plans.',
        'Understand ACID properties in enterprise databases.'
      ],
      targetAudience: ['Data enthusiasts', 'Backend developer beginners', 'IT technicians'],
      isFree: true,
      price: 0,
      certificateEligible: true,
      status: 'published',
      createdAt: '2026-11-05',
      updatedAt: '2026-11-29',
      modules: [
        {
          id: 1,
          courseId: 'course-db-05',
          title: 'Module 1: Relational Architecture & Table Design',
          description: 'Rows, columns, constraints, and relational integrity.',
          order: 1,
          lessons: [
            {
              id: 'c5-les-1',
              moduleId: 1,
              courseId: 'course-db-05',
              title: 'Fundamentals of Tables & Foreign Keys',
              contentType: 'reading',
              durationMinutes: 20,
              content: '### Relational Tables\n\nUnderstanding primary keys, foreign key constraints, and relational cardinality (1:1, 1:N, N:M).',
              order: 1
            }
          ]
        }
      ],
      featured: false,
      enrollmentCount: 39,
      rating: 4.7
    }
  ];
}

function getStoredCourses(): Course[] {
  try {
    const raw = localStorage.getItem(STORAGE_COURSES_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to read courses from storage', e);
  }

  const initial = getInitialCourses();
  localStorage.setItem(STORAGE_COURSES_KEY, JSON.stringify(initial));
  return initial;
}

function saveCourses(courses: Course[]): void {
  try {
    localStorage.setItem(STORAGE_COURSES_KEY, JSON.stringify(courses));
  } catch (e) {
    console.error('Failed to save courses', e);
  }
}

function getStoredEnrollments(): CourseEnrollment[] {
  try {
    const raw = localStorage.getItem(STORAGE_ENROLLMENTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to read enrollments', e);
  }

  // Initial seed enrollment for student@elohim.academy in Course 1 & Course 2
  const seedEnrollments: CourseEnrollment[] = [
    {
      id: 'enr-seed-01',
      userId: 'usr-student-001',
      courseId: 'course-net-01',
      enrolledAt: '2026-11-01',
      status: 'active',
      progressPercentage: 15,
      lastAccessedAt: new Date().toISOString(),
      lastModuleId: 1,
      lastLessonId: '1-1',
      completedLessonIds: ['1-1'],
      completedLabIds: [],
      quizScores: {}
    },
    {
      id: 'enr-seed-02',
      userId: 'usr-student-001',
      courseId: 'course-cyber-net-02',
      enrolledAt: '2026-11-20',
      status: 'active',
      progressPercentage: 25,
      lastAccessedAt: new Date().toISOString(),
      lastModuleId: 1,
      lastLessonId: 'c2-les-1',
      completedLessonIds: ['c2-les-1'],
      completedLabIds: [],
      quizScores: {}
    }
  ];

  localStorage.setItem(STORAGE_ENROLLMENTS_KEY, JSON.stringify(seedEnrollments));
  return seedEnrollments;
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
    const courses = getStoredCourses();
    const filtered = courses.filter(c => c.id !== courseId);
    if (filtered.length === courses.length) return false;
    saveCourses(filtered);
    return true;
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

  publishCourse(courseId: string): Course {
    return this.updateCourse(courseId, { status: 'published' });
  },

  archiveCourse(courseId: string): Course {
    return this.updateCourse(courseId, { status: 'archived' });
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
    if (course && course.modules.length > 0) {
      const totalLessons = course.modules.reduce((sum, m) => sum + m.lessons.length, 0);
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
