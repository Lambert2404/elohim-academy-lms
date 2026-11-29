import type { VideoCheckpoint } from './video';

export type CourseCategory =
  | 'networking'
  | 'cybersecurity'
  | 'programming'
  | 'database'
  | 'it'
  | 'cloud'
  | 'digital-skills';

export type CourseDifficulty = 'beginner' | 'intermediate' | 'advanced';

export type CourseStatus = 'draft' | 'under-review' | 'published' | 'archived';

export type LessonContentType =
  | 'video'
  | 'reading'
  | 'practical-demo'
  | 'interactive'
  | 'knowledge-check'
  | 'quiz'
  | 'lab'
  | 'assignment';

export interface LessonResourceItem {
  id: string;
  title: string;
  url: string;
  type: 'pdf' | 'doc' | 'video' | 'link' | 'packet-tracer' | 'code' | 'archive';
  fileSize?: string;
  isDownloadable?: boolean;
}

export interface CourseLesson {
  id: string;
  moduleId: string | number;
  courseId: string;
  title: string;
  contentType: LessonContentType;
  durationMinutes: number;
  content: string; // Markdown or structured explanation
  videoUrl?: string; // Google Drive preview or direct stream
  driveFileId?: string;
  drivePreviewUrl?: string;
  driveDownloadUrl?: string;
  resources?: LessonResourceItem[];
  checkpoints?: VideoCheckpoint[];
  labId?: number; // Optional link to network/security simulator lab
  order: number;
}

export interface CourseModule {
  id: string | number;
  courseId: string;
  title: string;
  description: string;
  order: number;
  lessons: CourseLesson[];
  quizId?: string;
}

export interface CourseInstructor {
  id: string;
  name: string;
  title: string;
  bio?: string;
  avatarUrl?: string;
  email?: string;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: CourseCategory;
  thumbnailUrl: string;
  coverImageUrl: string;
  instructor: CourseInstructor;
  difficulty: CourseDifficulty;
  estimatedDuration: string; // e.g. "22 Hours", "15 Hours"
  language: string;
  prerequisites: string[];
  learningOutcomes: string[];
  targetAudience: string[];
  isFree: boolean;
  price?: number;
  certificateEligible: boolean;
  status: CourseStatus;
  createdAt: string;
  updatedAt: string;
  modules: CourseModule[];
  featured?: boolean;
  enrollmentCount?: number;
  rating?: number;
}

export interface CourseEnrollment {
  id: string;
  userId: string;
  courseId: string;
  enrolledAt: string;
  status: 'active' | 'completed' | 'dropped';
  progressPercentage: number;
  lastAccessedAt: string;
  lastModuleId?: string | number;
  lastLessonId?: string;
  completedLessonIds: string[];
  completedLabIds: number[];
  quizScores: Record<string, number>;
  finalExamScore?: number;
  certificateId?: string;
}

export interface DriveImportedItem {
  id: string;
  name: string;
  mimeType: string;
  isVideo: boolean;
  isPdf: boolean;
  driveViewUrl: string;
  drivePreviewUrl: string;
  driveDownloadUrl: string;
  sizeFormatted?: string;
  status: 'accessible' | 'restricted' | 'unknown' | 'error';
  selected?: boolean;
  suggestedModuleTitle?: string;
}

export interface PlatformStats {
  totalStudents: number;
  totalInstructors: number;
  totalCourses: number;
  publishedCourses: number;
  draftCourses: number;
  totalEnrollments: number;
  activeStudents: number;
  courseCompletionRate: number;
  certificatesIssued: number;
}
