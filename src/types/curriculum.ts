import type { LessonResourceItem } from './course';

export interface Question {
  id: string;
  type: 'multiple-choice' | 'multi-select' | 'true-false' | 'scenario';
  question: string;
  options: string[];
  correctAnswer: number | number[] | boolean;
  explanation: string;
  hint?: string;
}

export interface InteractiveDiagramSpec {
  type: 'osi-stack' | 'packet-flow' | 'topology' | 'mac-table' | 'tcp-handshake' | 'subnet-calculator' | 'dns-resolution' | 'dhcp-dora';
  title: string;
  description: string;
  initialState?: Record<string, any>;
}

export interface Lesson {
  id: string;
  title: string;
  durationMinutes: number;
  content: string; // Markdown or structured sections
  keyTakeaways: string[];
  diagram?: InteractiveDiagramSpec;
  knowledgeCheck?: Question;
  videoUrl?: string;
  driveFileId?: string;
  resources?: LessonResourceItem[];
}

export interface Module {
  id: number;
  slug: string;
  title: string;
  category: 'Fundamentals' | 'Architecture' | 'Protocols' | 'LAN & Wireless' | 'Services & Operations' | 'Security & Beyond';
  durationHours: number;
  overview: string;
  objectives: string[];
  lessons: Lesson[];
  summary: string[];
  quiz: {
    passingScore: number;
    questions: Question[];
  };
  associatedLabId?: number;
}
