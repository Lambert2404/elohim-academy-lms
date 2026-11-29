export type ResourceCategory =
  | 'pdf-notes'
  | 'study-guide'
  | 'cisco-docs'
  | 'video-lesson'
  | 'packet-tracer'
  | 'command-reference'
  | 'practice-questions'
  | 'diagram';

export interface LearningResource {
  id: string;
  title: string;
  description: string;
  category: ResourceCategory;
  moduleId?: number;
  source: string; // e.g. "Cisco Networking Academy", "IETF RFC 1918", "Elohim Academy Faculty"
  accessUrl: string;
  downloadUrl?: string;
  fileSize?: string;
  language: string;
  isFree: boolean;
  featured?: boolean;
}
