export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earnedAt?: string;
  category: 'module' | 'lab' | 'quiz' | 'exam' | 'mastery';
}

export interface ModuleProgress {
  moduleId: number;
  completedLessons: string[];
  quizPassed: boolean;
  quizScore: number;
  quizAttempts: number;
  timeSpentMinutes: number;
}

export interface LabProgress {
  labId: number;
  completed: boolean;
  score: number;
  completedAt?: string;
}

export interface FinalExamResult {
  passed: boolean;
  score: number;
  percentage: number;
  completedAt: string;
  certificateId?: string;
  studentName: string;
}

export interface CourseIsolatedProgress {
  currentModuleId: number;
  moduleProgress: Record<number, ModuleProgress>;
  labProgress: Record<number, LabProgress>;
  finalExam?: FinalExamResult;
}

export interface UserProgressState {
  studentName: string;
  enrolledDate: string;
  currentModuleId: number;
  moduleProgress: Record<number, ModuleProgress>;
  labProgress: Record<number, LabProgress>;
  badges: Badge[];
  totalStudyMinutes: number;
  finalExam?: FinalExamResult;
  /** Strictly isolated per-course progression map keyed by courseId */
  courseProgress?: Record<string, CourseIsolatedProgress>;
}
