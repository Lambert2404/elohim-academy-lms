import React, { useState } from 'react';
import type { ThmRoom } from '../../types/thm';
import {
  Play,
  Square,
  Clock,
  PlusCircle,
  Copy,
  Check,
  Shield,
  Terminal,
  Globe,
  Radio,
  FileText,
  Layers,
  Award,
  Sparkles
} from 'lucide-react';

interface ThmTopBarProps {
  room: ThmRoom;
  activeView: 'tasks' | 'terminal' | 'browser' | 'wireshark' | 'topology' | 'cheatsheet';
  onChangeView: (view: 'tasks' | 'terminal' | 'browser' | 'wireshark' | 'topology' | 'cheatsheet') => void;
  machineStatus: 'offline' | 'starting' | 'active' | 'terminating';
  onStartMachine: () => void;
  onTerminateMachine: () => void;
  onAddHour: () => void;
  timeRemainingSec: number;
  completedQuestionsCount: number;
  totalQuestionsCount: number;
  totalScore: number;
}

export const ThmTopBar: React.FC<ThmTopBarProps> = ({
  room,
  activeView,
  onChangeView,
  machineStatus,
  onStartMachine,
  onTerminateMachine,
  onAddHour,
  timeRemainingSec,
  completedQuestionsCount,
  totalQuestionsCount,
  totalScore
}) => {
  const [copied, setCopied] = useState(false);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const copyIp = () => {
    navigator.clipboard.writeText(room.target.ip);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const progressPct = totalQuestionsCount > 0 
    ? Math.round((completedQuestionsCount / totalQuestionsCount) * 100) 
    : 0;

  return (
    <div className="bg-slate-950 border-b border-slate-800 text-slate-200 select-none">
      {/* Top Header Row */}
      <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80">
        {/* Left: Room Badge & Title */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 font-bold text-xs">
            THM
          </div>
          <div>
            <div className="flex items-center gap-2 text-[11px]">
              <span className="font-bold text-red-400 uppercase tracking-wider">{room.category}</span>
              <span className="text-slate-600">•</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300">
                {room.difficulty}
              </span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-400 text-[10px]">{room.estimatedMinutes} mins</span>
            </div>
            <h1 className="text-sm font-bold text-white tracking-tight">{room.title}</h1>
          </div>
        </div>

        {/* Center: Target Machine Control Center */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 shadow-inner">
          {machineStatus === 'offline' && (
            <button
              onClick={onStartMachine}
              className="flex items-center gap-1.5 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition shadow-sm animate-pulse"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Start Machine</span>
            </button>
          )}

          {machineStatus === 'starting' && (
            <div className="flex items-center gap-2 px-3 py-1 text-xs text-amber-400 font-medium">
              <div className="w-3.5 h-3.5 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
              <span>Booting Target...</span>
            </div>
          )}

          {machineStatus === 'active' && (
            <>
              {/* Target IP Pill with Copy */}
              <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-700/80 px-2.5 py-1 rounded-lg">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-[11px] text-slate-400 font-mono">Target:</span>
                <span className="text-xs font-mono font-bold text-cyan-300">{room.target.ip}</span>
                <button
                  onClick={copyIp}
                  title="Copy Target IP"
                  className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition ml-0.5"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>

              {/* Countdown Timer */}
              <div className="flex items-center gap-1.5 text-xs font-mono text-slate-300 px-2">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-semibold">{formatTimer(timeRemainingSec)}</span>
              </div>

              {/* +1 Hour Button */}
              <button
                onClick={onAddHour}
                title="Add 1 hour to session"
                className="flex items-center gap-1 px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] rounded transition border border-slate-700"
              >
                <PlusCircle className="w-3 h-3 text-cyan-400" />
                <span>+1h</span>
              </button>

              {/* Terminate Machine */}
              <button
                onClick={onTerminateMachine}
                title="Terminate Target Machine"
                className="flex items-center gap-1 px-2 py-1 bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 text-[11px] rounded transition border border-rose-800/50"
              >
                <Square className="w-3 h-3 fill-rose-400" />
                <span>Terminate</span>
              </button>
            </>
          )}

          {machineStatus === 'terminating' && (
            <div className="text-xs text-rose-400 font-medium px-2">Terminating...</div>
          )}
        </div>

        {/* Right: Progress & XP Badge */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <div className="flex items-center justify-end gap-1 text-[11px] font-bold text-slate-300">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>{completedQuestionsCount}/{totalQuestionsCount} Questions</span>
              <span className="text-cyan-400 font-mono">({progressPct}%)</span>
            </div>
            <div className="w-32 h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-300 text-xs font-mono font-bold flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{totalScore} XP</span>
          </div>
        </div>
      </div>

      {/* TryHackMe Lab View Tabs */}
      <div className="px-4 flex items-center gap-1 overflow-x-auto text-xs font-medium border-t border-slate-900 bg-slate-950/70">
        <button
          onClick={() => onChangeView('tasks')}
          className={`flex items-center gap-1.5 py-2.5 px-3 border-b-2 transition shrink-0 ${
            activeView === 'tasks'
              ? 'border-red-500 text-red-400 font-bold bg-red-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Tasks & Questions</span>
          <span className="px-1.5 py-0.2 bg-slate-800 text-[10px] rounded-full text-slate-300">
            {completedQuestionsCount}/{totalQuestionsCount}
          </span>
        </button>

        <button
          onClick={() => onChangeView('terminal')}
          className={`flex items-center gap-1.5 py-2.5 px-3 border-b-2 transition shrink-0 ${
            activeView === 'terminal'
              ? 'border-emerald-500 text-emerald-400 font-bold bg-emerald-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Terminal className="w-3.5 h-3.5 text-emerald-400" />
          <span>AttackBox Terminal</span>
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
        </button>

        <button
          onClick={() => onChangeView('browser')}
          className={`flex items-center gap-1.5 py-2.5 px-3 border-b-2 transition shrink-0 ${
            activeView === 'browser'
              ? 'border-cyan-500 text-cyan-400 font-bold bg-cyan-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Globe className="w-3.5 h-3.5 text-cyan-400" />
          <span>Target Browser</span>
        </button>

        <button
          onClick={() => onChangeView('wireshark')}
          className={`flex items-center gap-1.5 py-2.5 px-3 border-b-2 transition shrink-0 ${
            activeView === 'wireshark'
              ? 'border-blue-500 text-blue-400 font-bold bg-blue-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Radio className="w-3.5 h-3.5 text-blue-400" />
          <span>Wireshark Sniffer</span>
        </button>

        <button
          onClick={() => onChangeView('topology')}
          className={`flex items-center gap-1.5 py-2.5 px-3 border-b-2 transition shrink-0 ${
            activeView === 'topology'
              ? 'border-purple-500 text-purple-400 font-bold bg-purple-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Shield className="w-3.5 h-3.5 text-purple-400" />
          <span>Topology Simulator</span>
        </button>

        <button
          onClick={() => onChangeView('cheatsheet')}
          className={`flex items-center gap-1.5 py-2.5 px-3 border-b-2 transition shrink-0 ${
            activeView === 'cheatsheet'
              ? 'border-amber-500 text-amber-400 font-bold bg-amber-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-3.5 h-3.5 text-amber-400" />
          <span>Cheat Sheet & Guide</span>
        </button>
      </div>
    </div>
  );
};
