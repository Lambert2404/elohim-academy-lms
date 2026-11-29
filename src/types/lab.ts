import type { NetworkTopology } from './simulator';

export interface AddressingEntry {
  device: string;
  interfaceName: string;
  ipAddress: string;
  subnetMask: string;
  defaultGateway?: string;
  dnsServer?: string;
}

export interface LabTask {
  id: string;
  title: string;
  description: string;
  points: number;
  completed: boolean;
}

export interface LabHint {
  level: 1 | 2 | 3;
  label: 'General Direction' | 'Configuration Area' | 'Specific Solution';
  content: string;
}

export interface LabVerificationCheck {
  taskId: string;
  passed: boolean;
  message: string;
  hints: LabHint[];
}

export interface LabEvaluationResult {
  overallPassed: boolean;
  score: number;
  totalPoints: number;
  checks: LabVerificationCheck[];
  feedbackSummary: string;
}

export interface PracticalLab {
  id: number;
  title: string;
  moduleNumber: number;
  difficulty: 'Beginner' | 'Intermediate';
  estimatedMinutes: number;
  learningObjectives: string[];
  requiredDevices: string[];
  scenario: string;
  addressingTable: AddressingEntry[];
  initialTopology?: NetworkTopology;
  targetTopologyDescription: string;
  tasks: LabTask[];
  stepByStepGuide: {
    step: number;
    title: string;
    instructions: string[];
    terminalCommands?: string[];
  }[];
  hints: Record<string, LabHint[]>; // taskId -> 3 hints
  troubleshootingChallenge?: {
    scenario: string;
    symptom: string;
    resolution: string;
  };
}
