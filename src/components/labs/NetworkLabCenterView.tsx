import React, { useMemo, useState } from 'react';
import { allLabs } from '../../data/labsData';
import type { LabEvaluationResult, PracticalLab } from '../../types/lab';
import type { NetworkTopology } from '../../types/simulator';
import { SimulatorWorkspace } from '../simulator/SimulatorWorkspace';
import { LabInstructionsPanel } from './LabInstructionsPanel';
import {
  Network,
  FlaskConical,
  Search,
  Clock,
  CheckCircle2,
  Play,
  ArrowLeft,
  Info,
  Layers
} from 'lucide-react';

interface NetworkLabCenterViewProps {
  activeLabId: number | null;
  topology: NetworkTopology;
  onUpdateTopology: (topology: NetworkTopology) => void;
  labEvaluationResult: LabEvaluationResult | null;
  completedLabIds: Record<number, boolean>;
  onSelectLab: (labId: number | null) => void;
  onRunLabValidation: () => void;
}

export const NetworkLabCenterView: React.FC<NetworkLabCenterViewProps> = ({
  activeLabId,
  topology,
  onUpdateTopology,
  labEvaluationResult,
  completedLabIds,
  onSelectLab,
  onRunLabValidation
}) => {
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | PracticalLab['difficulty']>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [workspaceOpen, setWorkspaceOpen] = useState<boolean>(false);

  const selectedLab = useMemo(
    () => allLabs.find((lab) => lab.id === activeLabId) || allLabs[0],
    [activeLabId]
  );

  const filteredLabs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allLabs.filter((lab) => {
      if (difficultyFilter !== 'All' && lab.difficulty !== difficultyFilter) return false;
      if (!q) return true;
      return (
        lab.title.toLowerCase().includes(q) ||
        lab.scenario.toLowerCase().includes(q) ||
        lab.requiredDevices.some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [difficultyFilter, searchQuery]);

  const completedCount = Object.values(completedLabIds).filter(Boolean).length;

  const handleLaunchLab = (labId: number) => {
    onSelectLab(labId);
    setWorkspaceOpen(true);
  };

  if (workspaceOpen && selectedLab) {
    return (
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950">
        <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setWorkspaceOpen(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Network Labs</span>
            </button>
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                Network Lab Center • Interactive Topology Workspace
              </div>
              <div className="text-xs font-bold text-white truncate">{selectedLab.title}</div>
            </div>
          </div>

          <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-[11px] text-cyan-300">
            <Layers className="w-3 h-3" />
            <span>{selectedLab.difficulty} • {selectedLab.estimatedMinutes} min</span>
          </span>
        </div>

        <div className="flex-1 flex overflow-hidden">
          <SimulatorWorkspace
            topology={topology}
            onUpdateTopology={onUpdateTopology}
            onRunValidation={onRunLabValidation}
            activeLabTitle={selectedLab.title}
          />
          <LabInstructionsPanel
            lab={selectedLab}
            evaluationResult={labEvaluationResult}
            onRunValidation={onRunLabValidation}
            onClose={() => setWorkspaceOpen(false)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-6 sm:p-8 space-y-6 text-slate-900 dark:text-slate-100">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-950 to-cyan-950/60 border border-slate-800 p-6 sm:p-8 text-white shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-semibold uppercase tracking-wider">
              <Network className="w-3.5 h-3.5" />
              <span>Standalone Network Lab Center</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Interactive Networking Lab &amp; Topology Workspace
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Practice device placement, Ethernet cabling, IPv4 addressing, subnetting, routing diagnostics, and packet tracing independently outside any single module.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="px-4 py-3 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
              <div className="text-xl font-extrabold text-cyan-400 font-mono">
                {completedCount}/{allLabs.length}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400">Labs Verified</div>
            </div>
            <button
              type="button"
              onClick={() => handleLaunchLab(selectedLab.id)}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition shadow-lg shadow-cyan-500/20"
            >
              <Play className="w-4 h-4" />
              <span>Open Topology Simulator</span>
            </button>
          </div>
        </div>
      </div>

      {/* Honest Simulator Scope Note */}
      <div className="p-4 rounded-2xl bg-cyan-500/5 border border-cyan-500/20 flex items-start gap-3 text-xs text-slate-700 dark:text-slate-300">
        <Info className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-900 dark:text-white">Browser Simulator Scope:</span>{' '}
          The Elohim Interactive Topology Simulator lets you build topologies, assign IPv4 addresses/gateways, test ICMP reachability (`ping`), and run automated validation rules directly in your browser. It is a web-based educational topology simulator rather than full Cisco IOS binary emulation.
        </div>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'Beginner', 'Intermediate'] as const).map((level) => {
            const count = level === 'All' ? allLabs.length : allLabs.filter((l) => l.difficulty === level).length;
            return (
              <button
                key={level}
                type="button"
                onClick={() => setDifficultyFilter(level)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                  difficultyFilter === level
                    ? 'bg-cyan-600 text-white border-cyan-500'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-cyan-500/40'
                }`}
              >
                {level} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search labs by topic or device..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Lab Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredLabs.map((lab) => {
          const isCompleted = !!completedLabIds[lab.id];
          const badgeColor =
            lab.difficulty === 'Beginner'
              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
              : lab.difficulty === 'Intermediate'
              ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30'
              : 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30';

          return (
            <div
              key={lab.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between space-y-4 hover:border-cyan-500/40 transition shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase ${badgeColor}`}>
                    {lab.difficulty}
                  </span>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {lab.estimatedMinutes}m
                    </span>
                    {isCompleted && (
                      <span className="inline-flex items-center gap-1 text-emerald-500 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Passed
                      </span>
                    )}
                  </div>
                </div>

                <h2 className="text-sm font-bold text-slate-900 dark:text-white">{lab.title}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                  {lab.scenario}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {lab.requiredDevices.slice(0, 4).map((dev) => (
                    <span
                      key={dev}
                      className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono text-slate-600 dark:text-slate-300"
                    >
                      {dev}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleLaunchLab(lab.id)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-cyan-600 hover:bg-cyan-600 dark:hover:bg-cyan-500 text-white text-xs font-bold transition"
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span>{isCompleted ? 'Review Lab in Simulator' : 'Launch Guided Lab'}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
