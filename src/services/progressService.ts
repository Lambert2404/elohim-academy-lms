import type { UserProgressState, FinalExamResult, CourseIsolatedProgress } from '../types/user';
import type { VideoProgressRecord } from '../types/video';
import { allModules } from '../data/modulesData';
import { allLabs } from '../data/labsData';

export interface StudentContinuityRecord {
  userId: string;
  lastModuleId: number;
  lastLessonId: string;
  lastVideoId?: string;
  lastVideoTimestamp?: number;
  courseCompletionPercentage: number;
  finalExamPassed: boolean;
  userProgress: UserProgressState;
  videoProgress: Record<string, VideoProgressRecord>;
  updatedAt: string;
}

const PREFIX_PROGRESS = 'elohim_lms_student_progress_';

export const progressService = {
  // Load isolated user progress record
  getProgress(userId: string): StudentContinuityRecord {
    const key = PREFIX_PROGRESS + userId;
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed: StudentContinuityRecord = JSON.parse(raw);
        return parsed;
      }
    } catch (e) {
      console.error('Failed to load user progress', e);
    }

    // Default fresh record for this student
    const freshRecord: StudentContinuityRecord = {
      userId,
      lastModuleId: 1,
      lastLessonId: '1-1',
      lastVideoTimestamp: 0,
      courseCompletionPercentage: 0,
      finalExamPassed: false,
      userProgress: {
        studentName: 'Student Candidate',
        enrolledDate: new Date().toISOString().split('T')[0],
        currentModuleId: 1,
        moduleProgress: {},
        labProgress: {},
        badges: [],
        totalStudyMinutes: 0
      },
      videoProgress: {},
      updatedAt: new Date().toISOString()
    };

    localStorage.setItem(key, JSON.stringify(freshRecord));
    return freshRecord;
  },

  getUserProgress(userId: string): UserProgressState {
    return this.getProgress(userId).userProgress;
  },

  // Save isolated user progress record
  saveProgress(userId: string, record: Partial<StudentContinuityRecord>): StudentContinuityRecord {
    const existing = this.getProgress(userId);

    const merged: StudentContinuityRecord = {
      ...existing,
      ...record,
      userProgress: {
        ...existing.userProgress,
        ...(record.userProgress || {})
      },
      videoProgress: {
        ...existing.videoProgress,
        ...(record.videoProgress || {})
      },
      updatedAt: new Date().toISOString()
    };

    // Recalculate percentage
    const completedModules = Object.values(merged.userProgress.moduleProgress).filter(m => m.quizPassed).length;
    const completedLabs = Object.values(merged.userProgress.labProgress).filter(l => l.completed).length;
    const isExamPassed = !!merged.userProgress.finalExam?.passed;
    const totalItems = allModules.length + allLabs.length + 1;
    const completedItems = completedModules + completedLabs + (isExamPassed ? 1 : 0);

    merged.courseCompletionPercentage = Math.round((completedItems / totalItems) * 100);
    merged.finalExamPassed = isExamPassed;

    try {
      localStorage.setItem(PREFIX_PROGRESS + userId, JSON.stringify(merged));
    } catch (e) {
      console.error('Failed to save student progress', e);
    }

    return merged;
  },

  // Get video playback progress scoped to course
  getVideoProgress(userId: string, videoId: string, courseId?: string): VideoProgressRecord | undefined {
    const current = this.getProgress(userId);
    const key = courseId ? `${courseId}::${videoId}` : videoId;
    return current.videoProgress[key] || current.videoProgress[videoId];
  },

  // Save video playback position periodically
  saveVideoPosition(
    userId: string,
    videoId: string,
    timestamp: number,
    completedCheckpoints: string[] = [],
    courseId?: string
  ): void {
    const current = this.getProgress(userId);
    const key = courseId ? `${courseId}::${videoId}` : videoId;

    const existingVid = current.videoProgress[key] || {
      videoId,
      lastPositionSeconds: 0,
      completedCheckpoints: [],
      isCompleted: false,
      score: 0,
      updatedAt: new Date().toISOString()
    };

    const updatedCheckpoints = Array.from(new Set([...existingVid.completedCheckpoints, ...completedCheckpoints]));

    current.videoProgress[key] = {
      ...existingVid,
      lastPositionSeconds: timestamp,
      completedCheckpoints: updatedCheckpoints,
      updatedAt: new Date().toISOString()
    };
    current.lastVideoId = videoId;
    current.lastVideoTimestamp = timestamp;

    this.saveProgress(userId, current);
  },

  markVideoCompleted(userId: string, videoId: string, score: number, courseId?: string): void {
    const current = this.getProgress(userId);
    const key = courseId ? `${courseId}::${videoId}` : videoId;

    const existingVid = current.videoProgress[key] || {
      videoId,
      lastPositionSeconds: 0,
      completedCheckpoints: [],
      isCompleted: false,
      score: 0,
      updatedAt: new Date().toISOString()
    };

    current.videoProgress[key] = {
      ...existingVid,
      isCompleted: true,
      score,
      updatedAt: new Date().toISOString()
    };

    this.saveProgress(userId, current);
  },

  updateLastPosition(userId: string, moduleId: number, _lessonIndex = 0, videoId?: string): void {
    const current = this.getProgress(userId);
    current.lastModuleId = moduleId;
    if (videoId) current.lastVideoId = videoId;
    this.saveProgress(userId, current);
  },

  // Mark lesson completed
  markLessonCompleted(userId: string, moduleId: number, lessonId: string): UserProgressState {
    const current = this.getProgress(userId);
    const modProg = current.userProgress.moduleProgress[moduleId] || {
      moduleId,
      completedLessons: [],
      quizPassed: false,
      quizScore: 0,
      quizAttempts: 0,
      timeSpentMinutes: 0
    };

    const newCompleted = Array.from(new Set([...modProg.completedLessons, lessonId]));

    current.lastModuleId = moduleId;
    current.lastLessonId = lessonId;
    current.userProgress.moduleProgress[moduleId] = {
      ...modProg,
      completedLessons: newCompleted
    };

    const saved = this.saveProgress(userId, current);
    return saved.userProgress;
  },

  // Record quiz score
  recordQuizScore(userId: string, moduleId: number, score: number): UserProgressState {
    const current = this.getProgress(userId);
    const modProg = current.userProgress.moduleProgress[moduleId] || {
      moduleId,
      completedLessons: [],
      quizPassed: false,
      quizScore: 0,
      quizAttempts: 0,
      timeSpentMinutes: 0
    };

    current.userProgress.currentModuleId = Math.min(allModules.length, moduleId + 1);
    current.lastModuleId = current.userProgress.currentModuleId;
    current.userProgress.moduleProgress[moduleId] = {
      ...modProg,
      quizPassed: true,
      quizScore: score,
      quizAttempts: modProg.quizAttempts + 1
    };

    const saved = this.saveProgress(userId, current);
    return saved.userProgress;
  },

  // Mark lab completed
  markLabCompleted(userId: string, labId: number, score: number): UserProgressState {
    const current = this.getProgress(userId);
    current.userProgress.labProgress[labId] = {
      labId,
      completed: true,
      score,
      completedAt: new Date().toISOString()
    };

    const saved = this.saveProgress(userId, current);
    return saved.userProgress;
  },

  // Record final exam
  recordFinalExam(userId: string, result: FinalExamResult): UserProgressState {
    const current = this.getProgress(userId);
    current.userProgress.finalExam = result;
    current.finalExamPassed = result.passed;

    const saved = this.saveProgress(userId, current);
    return saved.userProgress;
  },

  // --- Strictly Course-Isolated Progress Methods ---
  getCourseState(userId: string, courseId: string): CourseIsolatedProgress {
    const record = this.getProgress(userId);
    const map = record.userProgress.courseProgress || {};
    if (map[courseId]) {
      return map[courseId];
    }
    // Backward compatibility ONLY for legacy course-net-01
    if (courseId === 'course-net-01') {
      return {
        currentModuleId: record.userProgress.currentModuleId || 1,
        moduleProgress: record.userProgress.moduleProgress || {},
        labProgress: record.userProgress.labProgress || {},
        finalExam: record.userProgress.finalExam
      };
    }
    return {
      currentModuleId: 1,
      moduleProgress: {},
      labProgress: {}
    };
  },

  markCourseLessonCompleted(
    userId: string,
    courseId: string,
    moduleId: number,
    lessonId: string
  ): UserProgressState {
    if (courseId === 'course-net-01') {
      // Keep legacy state synchronized as well
      this.markLessonCompleted(userId, moduleId, lessonId);
    }
    const current = this.getProgress(userId);
    if (!current.userProgress.courseProgress) {
      current.userProgress.courseProgress = {};
    }
    const cState = this.getCourseState(userId, courseId);
    const modProg = cState.moduleProgress[moduleId] || {
      moduleId,
      completedLessons: [],
      quizPassed: false,
      quizScore: 0,
      quizAttempts: 0,
      timeSpentMinutes: 0
    };

    const newCompleted = Array.from(new Set([...modProg.completedLessons, lessonId]));
    current.userProgress.courseProgress[courseId] = {
      ...cState,
      currentModuleId: moduleId,
      moduleProgress: {
        ...cState.moduleProgress,
        [moduleId]: {
          ...modProg,
          completedLessons: newCompleted
        }
      }
    };

    const saved = this.saveProgress(userId, current);
    return saved.userProgress;
  },

  recordCourseQuizScore(
    userId: string,
    courseId: string,
    moduleId: number,
    score: number,
    maxModulesCount = 17
  ): UserProgressState {
    if (courseId === 'course-net-01') {
      this.recordQuizScore(userId, moduleId, score);
    }
    const current = this.getProgress(userId);
    if (!current.userProgress.courseProgress) {
      current.userProgress.courseProgress = {};
    }
    const cState = this.getCourseState(userId, courseId);
    const modProg = cState.moduleProgress[moduleId] || {
      moduleId,
      completedLessons: [],
      quizPassed: false,
      quizScore: 0,
      quizAttempts: 0,
      timeSpentMinutes: 0
    };

    const nextModId = Math.min(Math.max(1, maxModulesCount), moduleId + 1);
    current.userProgress.courseProgress[courseId] = {
      ...cState,
      currentModuleId: nextModId,
      moduleProgress: {
        ...cState.moduleProgress,
        [moduleId]: {
          ...modProg,
          quizPassed: true,
          quizScore: score,
          quizAttempts: modProg.quizAttempts + 1
        }
      }
    };

    const saved = this.saveProgress(userId, current);
    return saved.userProgress;
  },

  markCourseLabCompleted(
    userId: string,
    courseId: string,
    labId: number,
    score: number
  ): UserProgressState {
    if (courseId === 'course-net-01') {
      this.markLabCompleted(userId, labId, score);
    }
    const current = this.getProgress(userId);
    if (!current.userProgress.courseProgress) {
      current.userProgress.courseProgress = {};
    }
    const cState = this.getCourseState(userId, courseId);
    current.userProgress.courseProgress[courseId] = {
      ...cState,
      labProgress: {
        ...cState.labProgress,
        [labId]: {
          labId,
          completed: true,
          score,
          completedAt: new Date().toISOString()
        }
      }
    };

    const saved = this.saveProgress(userId, current);
    return saved.userProgress;
  },

  recordCourseFinalExam(
    userId: string,
    courseId: string,
    result: FinalExamResult
  ): UserProgressState {
    if (courseId === 'course-net-01') {
      this.recordFinalExam(userId, result);
    }
    const current = this.getProgress(userId);
    if (!current.userProgress.courseProgress) {
      current.userProgress.courseProgress = {};
    }
    const cState = this.getCourseState(userId, courseId);
    current.userProgress.courseProgress[courseId] = {
      ...cState,
      finalExam: result
    };

    const saved = this.saveProgress(userId, current);
    return saved.userProgress;
  }
};
