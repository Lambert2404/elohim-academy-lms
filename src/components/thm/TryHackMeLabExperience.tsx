import React, { useState, useEffect, useMemo } from 'react';
import type { PracticalLab } from '../../types/lab';
import type { Course } from '../../types/course';
import type { NetworkTopology } from '../../types/simulator';
import { getThmRoomForLab } from '../../data/thmRoomsData';
import { thmEngine } from '../../services/thmEngine';
import { ThmTopBar } from './ThmTopBar';
import { ThmTasksPanel } from './ThmTasksPanel';
import { ThmAttackBoxTerminal } from './ThmAttackBoxTerminal';
import { ThmTargetBrowser } from './ThmTargetBrowser';
import { ThmWireshark } from './ThmWireshark';
import { ThmCheatSheet } from './ThmCheatSheet';
import { SimulatorWorkspace } from '../simulator/SimulatorWorkspace';
import { LabInstructionsPanel } from '../labs/LabInstructionsPanel';
import type { LabEvaluationResult } from '../../types/lab';
import { Maximize2, SplitSquareVertical } from 'lucide-react';

interface TryHackMeLabExperienceProps {
  course?: Course;
  lab: PracticalLab;
  topology: NetworkTopology;
  onUpdateTopology: (topology: NetworkTopology) => void;
  evaluationResult: LabEvaluationResult | null;
  onRunLabValidation: () => void;
}

export const TryHackMeLabExperience: React.FC<TryHackMeLabExperienceProps> = ({
  course,
  lab,
  topology,
  onUpdateTopology,
  evaluationResult,
  onRunLabValidation
}) => {
  const room = useMemo(() => getThmRoomForLab(lab.id, course), [lab.id, course]);

  // Active View Tab
  const [activeView, setActiveView] = useState<'tasks' | 'terminal' | 'browser' | 'wireshark' | 'topology' | 'cheatsheet'>('tasks');

  // Split-Screen Mode: When enabled, Terminal is pinned to the right half
  const [isSplitMode, setIsSplitMode] = useState<boolean>(true);

  // Target Machine State
  const [machineStatus, setMachineStatus] = useState<'offline' | 'starting' | 'active' | 'terminating'>('active');
  const [timeRemainingSec, setTimeRemainingSec] = useState<number>(3600); // 1 hour initial

  // Solved Questions & XP scoped to the current room
  const [solvedMap, setSolvedMap] = useState<Record<string, boolean>>(() => thmEngine.getSolvedQuestions());
  const totalScore = useMemo(() => {
    let score = 0;
    room.tasks.forEach(t => {
      t.questions.forEach(q => {
        if (solvedMap[q.id]) score += q.points;
      });
    });
    return score;
  }, [room, solvedMap]);

  // Countdown timer effect
  useEffect(() => {
    if (machineStatus !== 'active') return;
    const interval = setInterval(() => {
      setTimeRemainingSec(prev => {
        if (prev <= 1) {
          setMachineStatus('offline');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [machineStatus]);

  const handleStartMachine = () => {
    setMachineStatus('starting');
    setTimeout(() => {
      setMachineStatus('active');
      setTimeRemainingSec(3600);
    }, 1500);
  };

  const handleTerminateMachine = () => {
    setMachineStatus('terminating');
    setTimeout(() => {
      setMachineStatus('offline');
      setTimeRemainingSec(0);
    }, 1000);
  };

  const handleAddHour = () => {
    setTimeRemainingSec(prev => prev + 3600);
  };

  const handleSolveQuestion = (questionId: string) => {
    setSolvedMap(prev => ({ ...prev, [questionId]: true }));
  };

  // Questions calculation
  const allQuestions = room.tasks.flatMap(t => t.questions);
  const totalQuestionsCount = allQuestions.length;
  const completedQuestionsCount = allQuestions.filter(q => solvedMap[q.id]).length;

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-hidden">
      {/* TryHackMe Top Header & Navigation Bar */}
      <ThmTopBar
        room={room}
        activeView={activeView}
        onChangeView={setActiveView}
        machineStatus={machineStatus}
        onStartMachine={handleStartMachine}
        onTerminateMachine={handleTerminateMachine}
        onAddHour={handleAddHour}
        timeRemainingSec={timeRemainingSec}
        completedQuestionsCount={completedQuestionsCount}
        totalQuestionsCount={totalQuestionsCount}
        totalScore={totalScore}
      />

      {/* Split Mode Control Strip */}
      <div className="bg-slate-900/60 border-b border-slate-800/80 px-4 py-1.5 flex items-center justify-between text-[11px] text-slate-400">
        <div className="flex items-center gap-2">
          <span className="font-mono text-cyan-400 font-bold">AttackBox:</span>
          <span className="font-mono text-emerald-400">10.10.14.33 (tun0)</span>
          <span className="text-slate-600">•</span>
          <span className="font-mono text-cyan-400 font-bold">Target Host:</span>
          <span className="font-mono text-amber-300">{room.target.hostname} ({room.target.ip})</span>
        </div>

        <div className="flex items-center gap-2">
          {activeView !== 'terminal' && (
            <button
              onClick={() => setIsSplitMode(!isSplitMode)}
              className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition text-[11px] border border-slate-700"
            >
              <SplitSquareVertical className="w-3 h-3 text-cyan-400" />
              <span>{isSplitMode ? 'Full Width' : 'Split Terminal'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Workspace Area (Full or Split View) */}
      <div className="flex-1 flex overflow-hidden">
        {/* Primary View (Tasks, Browser, Wireshark, Topology, CheatSheet) */}
        <div className={`flex-1 flex flex-col overflow-hidden ${
          isSplitMode && activeView !== 'terminal' ? 'w-1/2 border-r border-slate-800' : 'w-full'
        }`}>
          {activeView === 'tasks' && (
            <ThmTasksPanel
              room={room}
              solvedMap={solvedMap}
              onSolveQuestion={handleSolveQuestion}
            />
          )}

          {activeView === 'browser' && (
            <ThmTargetBrowser room={room} />
          )}

          {activeView === 'wireshark' && (
            <ThmWireshark />
          )}

          {activeView === 'cheatsheet' && (
            <ThmCheatSheet />
          )}

          {activeView === 'topology' && (
            <div className="flex-1 flex overflow-hidden">
              <SimulatorWorkspace
                topology={topology}
                onUpdateTopology={onUpdateTopology}
                onRunValidation={onRunLabValidation}
                activeLabTitle={lab.title}
              />
              <LabInstructionsPanel
                lab={lab}
                evaluationResult={evaluationResult}
                onRunValidation={onRunLabValidation}
              />
            </div>
          )}

          {activeView === 'terminal' && (
            <ThmAttackBoxTerminal room={room} />
          )}
        </div>

        {/* Pinned Split-Screen Terminal (When Split Mode is active and primary view is not already terminal) */}
        {isSplitMode && activeView !== 'terminal' && (
          <div className="w-1/2 flex flex-col overflow-hidden bg-slate-950">
            <div className="px-3 py-1.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-300">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="font-bold text-white">Kali Linux AttackBox</span>
                <span className="text-slate-500 text-[11px]">(root@attackbox)</span>
              </div>
              <button
                onClick={() => setActiveView('terminal')}
                title="Expand to Fullscreen"
                className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <ThmAttackBoxTerminal room={room} />
          </div>
        )}
      </div>
    </div>
  );
};
