export interface ThmQuestion {
  id: string;
  question: string;
  hint?: string;
  correctAnswer: string;
  acceptedAnswers?: string[];
  placeholder?: string;
  points: number;
  solved?: boolean;
}

export interface ThmTask {
  id: string;
  taskNumber: number;
  title: string;
  content: string;
  questions: ThmQuestion[];
}

export interface ThmTargetService {
  port: number;
  protocol: 'tcp' | 'udp';
  service: string;
  version: string;
  banner?: string;
  state: 'open' | 'filtered' | 'closed';
}

export interface ThmTargetWebPage {
  title: string;
  body: string;
  headers?: Record<string, string>;
  allowSqli?: boolean;
  sourceCodeComment?: string;
}

export interface ThmTargetMachine {
  ip: string;
  hostname: string;
  os: string;
  status: 'offline' | 'starting' | 'active' | 'terminating';
  services: ThmTargetService[];
  webPages?: Record<string, ThmTargetWebPage>;
  robotsTxt?: string;
  ftpFiles?: { name: string; content: string; permissions: string }[];
  sshUsers?: { user: string; pass: string; userFlag?: string; rootFlag?: string }[];
}

export interface ThmRoom {
  id: number;
  roomCode: string;
  title: string;
  description: string;
  category: 'Networking' | 'Web Security' | 'Linux Fundamentals' | 'SOC & Defense' | 'CTF & Exploitation';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  estimatedMinutes: number;
  tags: string[];
  target: ThmTargetMachine;
  tasks: ThmTask[];
}

export interface CapturedPacket {
  id: number;
  time: string;
  source: string;
  destination: string;
  protocol: 'TCP' | 'UDP' | 'ICMP' | 'HTTP' | 'DNS' | 'ARP';
  length: number;
  info: string;
  frameDetails: {
    layer2: string;
    layer3: string;
    layer4: string;
    payload?: string;
  };
  hexDump?: string;
}
