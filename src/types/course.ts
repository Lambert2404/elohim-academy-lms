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

export type CourseStatus = 'draft' | 'pending_review' | 'approved' | 'published' | 'archived';

export type CourseAccessType = 'free' | 'paid' | 'admin_assigned' | 'restricted';

export type PaymentMethod =
  | 'mpesa'
  | 'mixx'
  | 'airtel'
  | 'halopesa'
  | 'azampesa'
  | 'card'
  | 'bank_transfer'
  | 'whatsapp_manual';

export type PaymentStatus =
  | 'pending'
  | 'processing'
  | 'successful'
  | 'failed'
  | 'cancelled'
  | 'refunded'
  | 'manually_verified';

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
  megaHandle?: string;
  fileSizeBytes?: number;
  labId?: number; // Optional link to network/security simulator lab
  order: number;
  isFreePreview?: boolean;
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
  accessType: CourseAccessType;
  price?: number;
  priceTzs?: number;
  priceUsd?: number;
  accessDurationDays?: number;
  paymentInstructions?: string;
  acceptedPaymentMethods?: PaymentMethod[];
  certificateEligible: boolean;
  status: CourseStatus;
  publishedAt?: string;
  approvedAt?: string;
  approvedBy?: string;
  createdAt: string;
  updatedAt: string;
  modules: CourseModule[];
  featured?: boolean;
  enrollmentCount?: number;
  rating?: number;
  // Optional MEGA Cloud Repository Source Metadata (strictly per-course isolated)
  megaFolderUrl?: string;
  megaHandle?: string;
  megaPath?: string;
  providerCollection?: string;
  videoCount?: number;
  docCount?: number;
  moduleCount?: number;
  lessonCount?: number;
  totalSizeFormatted?: string;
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
  hasAccess?: boolean;
  accessGrantId?: string;
  paymentReference?: string;
}

export interface PaymentRecord {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentPhone?: string;
  courseId: string;
  courseTitle: string;
  enrollmentReference: string;
  paymentReference: string;
  amountTzs: number;
  currency: 'TZS' | 'USD';
  paymentMethod: PaymentMethod;
  providerTransactionId?: string;
  externalId?: string;
  gatewayProvider?: 'azampay' | 'manual';
  azampayProvider?: 'Mpesa' | 'Tigo' | 'Airtel' | 'Halopesa' | 'Azampesa';
  gatewayStatus?: 'PENDING' | 'SUCCESSFUL' | 'FAILED' | 'CANCELLED' | 'REFUNDED';
  status: PaymentStatus;
  createdAt: string;
  verifiedAt?: string;
  verifiedBy?: string;
  notes?: string;
  metadata?: Record<string, any>;
}

export interface AccessGrantRecord {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentPhone?: string;
  courseId: string;
  courseTitle: string;
  grantType: 'payment' | 'manual_complimentary' | 'scholarship' | 'special_enrollment';
  grantedBy: string;
  grantedAt: string;
  expiresAt?: string;
  status: 'active' | 'revoked' | 'expired';
  revokedAt?: string;
  revokedBy?: string;
  notes?: string;
  paymentId?: string;
}

export interface AdminAuditLog {
  id: string;
  adminId: string;
  adminName: string;
  action:
    | 'grant_access'
    | 'revoke_access'
    | 'extend_access'
    | 'manual_payment_verify'
    | 'update_pricing'
    | 'update_whatsapp_settings'
    | 'create_course'
    | 'archive_course';
  targetStudentId?: string;
  targetStudentName?: string;
  targetCourseId?: string;
  targetCourseTitle?: string;
  details: string;
  reason?: string;
  timestamp: string;
}

export interface WhatsAppConfig {
  officialPhone: string; // '+255789418753'
  internationalLink: string; // 'https://wa.me/255789418753'
  businessPhoneId?: string;
  wabaId?: string;
  accessToken?: string;
  webhookVerifyToken?: string;
  isApiEnabled: boolean;
  updatedAt?: string;
}

export interface WhatsAppNotification {
  id: string;
  recipientPhone: string;
  recipientName: string;
  eventType:
    | 'new_enrollment'
    | 'payment_instructions'
    | 'payment_confirmation'
    | 'access_granted'
    | 'access_revoked'
    | 'course_completion'
    | 'certificate_issued'
    | 'support_inquiry';
  messageBody: string;
  channel: 'direct_chat_link' | 'cloud_api';
  status: 'pending' | 'sent' | 'delivered' | 'failed';
  timestamp: string;
  error?: string;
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
  totalRevenueTzs?: number;
  pendingVerificationsCount?: number;
}
