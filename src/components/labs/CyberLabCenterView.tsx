import React, { useMemo, useState } from 'react';
import { allLabs } from '../../data/labsData';
import type { Course } from '../../types/course';
import type { LabEvaluationResult, PracticalLab } from '../../types/lab';
import type { NetworkTopology } from '../../types/simulator';
import { TryHackMeLabExperience } from '../thm/TryHackMeLabExperience';
import {
  ShieldAlert,
  Terminal,
  Search,
  ArrowLeft,
  Lock,
  CheckCircle2,
  Play,
  Globe,
  Cpu,
  FileSearch,
  Activity,
  Bug,
  ShieldCheck,
  Server
} from 'lucide-react';

interface CyberLabDomainTrack {
  id: string;
  title: string;
  summary: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  labId: number;
  roomPresetTitle: string;
  objectives: string[];
  icon: React.FC<{ className?: string }>;
}

const CYBER_LAB_DOMAINS: CyberLabDomainTrack[] = [
  {
    id: 'linux',
    title: '1. Linux Fundamentals & Hardening',
    summary: 'Inspect filesystem permissions, systemd services, SSH daemon configs, and privilege boundaries on Ubuntu targets.',
    difficulty: 'Beginner',
    labId: 1,
    roomPresetTitle: 'Linux Hardening & Shell Audit Lab',
    objectives: ['Audit /etc/passwd and file permissions', 'Identify exposed system services'],
    icon: Terminal
  },
  {
    id: 'packet-analysis',
    title: '2. Networking & Packet Analysis',
    summary: 'Inspect TCP 3-way handshakes, ARP resolution frames, DNS lookups, and suspicious cleartext payloads.',
    difficulty: 'Beginner',
    labId: 2,
    roomPresetTitle: 'Wireshark Packet Inspection & Handshake Lab',
    objectives: ['Filter Ethernet/TCP frames', 'Locate protocol flags inside traffic captures'],
    icon: Activity
  },
  {
    id: 'osint',
    title: '3. OSINT & Reconnaissance',
    summary: 'Perform passive domain enumeration, service banner grabbing, and public metadata discovery safely inside the lab.',
    difficulty: 'Beginner',
    labId: 3,
    roomPresetTitle: 'Passive OSINT & Service Enumeration Lab',
    objectives: ['Enumerate open service banners', 'Inspect robots.txt and web metadata'],
    icon: Search
  },
  {
    id: 'web-sec',
    title: '4. Web Application Security (OWASP)',
    summary: 'Practice identifying authentication flaws, parameter tampering, directory listing, and missing security headers.',
    difficulty: 'Intermediate',
    labId: 4,
    roomPresetTitle: 'OWASP Web Target Assessment Lab',
    objectives: ['Test HTTP endpoints via AttackBox browser', 'Verify input validation defects'],
    icon: Globe
  },
  {
    id: 'vuln-assessment',
    title: '5. Vulnerability Assessment',
    summary: 'Correlate discovered service versions against misconfigurations and prioritize remediation by severity.',
    difficulty: 'Intermediate',
    labId: 5,
    roomPresetTitle: 'Service Fingerprinting & Risk Triage Lab',
    objectives: ['Map open TCP ports to running daemons', 'Document actionable fixes'],
    icon: Bug
  },
  {
    id: 'forensics',
    title: '6. Digital Forensics',
    summary: 'Reconstruct incident timelines from preserved artifacts, web logs, and configuration breadcrumbs.',
    difficulty: 'Intermediate',
    labId: 6,
    roomPresetTitle: 'Digital Artifact & Timeline Triage Lab',
    objectives: ['Extract hidden diagnostic artifacts', 'Verify integrity of trace evidence'],
    icon: FileSearch
  },
  {
    id: 'soc-monitoring',
    title: '7. Security Monitoring & Logs',
    summary: 'Analyze failed authentication bursts, anomalous outbound beacons, and packet telemetry.',
    difficulty: 'Intermediate',
    labId: 7,
    roomPresetTitle: 'Security Operations Log & Alert Triage Lab',
    objectives: ['Detect repeated brute-force probes', 'Separate benign traffic from alerts'],
    icon: Server
  },
  {
    id: 'incident-response',
    title: '8. Incident Response',
    summary: 'Execute containment verification, validate compromised entry points, and establish hardening controls.',
    difficulty: 'Advanced',
    labId: 8,
    roomPresetTitle: 'Containment & Recovery Simulation Lab',
    objectives: ['Trace initial compromise vector', 'Verify containment checklist'],
    icon: ShieldCheck
  },
  {
    id: 'ethical-hacking',
    title: '9. Ethical Hacking & Penetration Testing',
    summary: 'Combine reconnaissance, enumeration, and structured flag verification under strict written lab rules of engagement.',
    difficulty: 'Advanced',
    labId: 9,
    roomPresetTitle: 'Controlled Penetration Testing Range',
    objectives: ['Follow structured methodology', 'Document findings responsibly'],
    icon: Cpu
  }
];

interface CyberLabCenterViewProps {
  topology: NetworkTopology;
  onUpdateTopology: (topology: NetworkTopology) => void;
  labEvaluationResult: LabEvaluationResult | null;
  onSelectLab: (labId: number | null) => void;
  onRunLabValidation: () => void;
}

export const CyberLabCenterView: React.FC<CyberLabCenterViewProps> = ({
  topology,
  onUpdateTopology,
  labEvaluationResult,
  onSelectLab,
  onRunLabValidation
}) => {
  const [selectedDomain, setSelectedDomain] = useState<CyberLabDomainTrack | null>(null);
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDomains = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CYBER_LAB_DOMAINS.filter((track) => {
      if (difficultyFilter !== 'All' && track.difficulty !== difficultyFilter) return false;
      if (!q) return true;
      return (
        track.title.toLowerCase().includes(q) ||
        track.summary.toLowerCase().includes(q) ||
        track.objectives.some((o) => o.toLowerCase().includes(q))
      );
    });
  }, [difficultyFilter, searchQuery]);

  const activeLabObj: PracticalLab = useMemo(() => {
    const targetId = selectedDomain?.labId || 1;
    return allLabs.find((l) => l.id === targetId) || allLabs[0];
  }, [selectedDomain]);

  const virtualCourseScope: Course | undefined = useMemo(() => {
    if (!selectedDomain) return undefined;
    return {
      id: `cyber-track-${selectedDomain.id}`,
      slug: selectedDomain.id,
      title: selectedDomain.roomPresetTitle,
      subtitle: selectedDomain.title,
      description: selectedDomain.summary,
      category: 'cybersecurity',
      thumbnailUrl: '',
      coverImageUrl: '',
      difficulty: selectedDomain.difficulty.toLowerCase() as Course['difficulty'],
      status: 'published',
      accessType: 'free',
      isFree: true,
      price: 0,
      estimatedDuration: '45 mins',
      language: 'English',
      instructor: { id: 'faculty-sec', name: 'Elohim Security Faculty', title: 'Cyber Range Lab' },
      prerequisites: [],
      learningOutcomes: selectedDomain.objectives,
      targetAudience: ['Cybersecurity Students'],
      certificateEligible: false,
      modules: [],
      createdAt: '',
      updatedAt: ''
    };
  }, [selectedDomain]);

  if (selectedDomain) {
    return (
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950">
        <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSelectedDomain(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Cyber Lab Domains</span>
            </button>
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                Cybersecurity Lab Center • Sandboxed AttackBox Simulation
              </div>
              <div className="text-xs font-bold text-white truncate">{selectedDomain.title}</div>
            </div>
          </div>

          <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-300">
            <Lock className="w-3 h-3" />
            <span>Isolated Educational Range</span>
          </span>
        </div>

        <TryHackMeLabExperience
          course={virtualCourseScope}
          lab={activeLabObj}
          topology={topology}
          onUpdateTopology={onUpdateTopology}
          evaluationResult={labEvaluationResult}
          onRunLabValidation={onRunLabValidation}
        />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-6 sm:p-8 space-y-6 text-slate-900 dark:text-slate-100">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/60 border border-slate-800 p-6 sm:p-8 text-white shadow-xl">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs font-semibold uppercase tracking-wider">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Standalone Cybersecurity Lab Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Cybersecurity Range &amp; 9 Core Security Domains
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Dedicated hands-on security exercises spanning Linux hardening, packet forensics, OSINT, OWASP web auditing, SOC monitoring, and ethical hacking inside isolated educational targets.
          </p>
        </div>
      </div>

      {/* Ethical Rules Banner */}
      <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 flex items-start gap-3 text-xs text-slate-700 dark:text-slate-300">
        <Lock className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-900 dark:text-white">Authorized Educational Scope Only:</span>{' '}
          All commands, targets, and scans run strictly inside simulated Elohim Academy target environments (`10.10.x.x` virtual containers). Never execute security scanning against external networks without explicit written authorization.
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setDifficultyFilter(level)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                difficultyFilter === level
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-emerald-500/40'
              }`}
            >
              {level}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter 9 security domains..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* 9 Domain Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredDomains.map((track) => {
          const Icon = track.icon;
          const badgeColor =
            track.difficulty === 'Beginner'
              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
              : track.difficulty === 'Intermediate'
              ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30'
              : 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30';

          return (
            <div
              key={track.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between space-y-4 hover:border-emerald-500/40 transition shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase ${badgeColor}`}>
                    {track.difficulty}
                  </span>
                </div>

                <h2 className="text-sm font-bold text-slate-900 dark:text-white">{track.title}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {track.summary}
                </p>

                <ul className="space-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {track.objectives.map((obj) => (
                    <li key={obj} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => {
                  onSelectLab(track.labId);
                  setSelectedDomain(track);
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-emerald-600 hover:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-bold transition"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Launch Cyber Range Lab</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
