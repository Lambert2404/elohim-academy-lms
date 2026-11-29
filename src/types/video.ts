export interface VideoCheckpoint {
  id: string;
  timestampSeconds: number; // e.g. 150 = 02:30
  title: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  points: number;
}

export interface VideoChapter {
  title: string;
  timestampSeconds: number;
}

export interface VideoLesson {
  id: string;
  moduleId: number;
  lessonId?: string;
  title: string;
  description: string;
  durationSeconds: number;
  videoUrl: string; // HTML5 video MP4, WebM, or sanctioned embed
  thumbnailUrl: string;
  sourceAttribution: string; // e.g. "Cisco Skills for All / Cisco Networking Academy Educational Media"
  sourceUrl?: string;
  language: string;
  learningObjectives: string[];
  chapters: VideoChapter[];
  checkpoints: VideoCheckpoint[];
  transcript?: string;
}

export interface VideoProgressRecord {
  videoId: string;
  lastPositionSeconds: number;
  completedCheckpoints: string[];
  isCompleted: boolean;
  score: number;
  updatedAt: string;
}
