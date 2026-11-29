import React, { useState } from 'react';
import type { PracticalLab, LabEvaluationResult } from '../../types/lab';
import {
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  Award,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface LabInstructionsPanelProps {
  lab: PracticalLab;
  evaluationResult: LabEvaluationResult | null;
  onRunValidation: () => void;
  onClose?: () => void;
}

export const LabInstructionsPanel: React.FC<LabInstructionsPanelProps> = ({
  lab,
  evaluationResult,
  onRunValidation,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'guide' | 'addressing' | 'hints'>('guide');
  const [selectedHintTask, setSelectedHintTask] = useState<string | null>(null);
  const [activeHintLevel, setActiveHintLevel] = useState<1 | 2 | 3>(1);
  const [expandedSteps, setExpandedSteps] = useState<Record<number, boolean>>({ 1: true });

  const toggleStep = (stepNum: number) => {
    setExpandedSteps(prev => ({ ...prev, [stepNum]: !prev[stepNum] }));
  };

  const handleValidation = () => {
    setActiveTab('guide');
    onRunValidation();
    if (evaluationResult?.overallPassed) {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    }
  };

  return (
    <div className="w-96 bg-slate-900 border-l border-slate-800 flex flex-col h-full shadow-2xl z-20 select-none">
      {/* Header */}
      <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-bold text-cyan-400 uppercase tracking-wider">
            <span>Practical Lab {lab.id}</span>
            <span>•</span>
            <span className="text-slate-400">{lab.difficulty}</span>
          </div>
          <h2 className="text-xs font-bold text-slate-100 truncate mt-0.5" title={lab.title}>
            {lab.title}
          </h2>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 bg-slate-950/60 text-xs">
        <button
          onClick={() => setActiveTab('guide')}
          className={`flex-1 py-2 text-center font-medium border-b-2 transition ${
            activeTab === 'guide'
              ? 'border-cyan-400 text-cyan-300'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Guide & Tasks
        </button>
        <button
          onClick={() => setActiveTab('addressing')}
          className={`flex-1 py-2 text-center font-medium border-b-2 transition ${
            activeTab === 'addressing'
              ? 'border-cyan-400 text-cyan-300'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Addressing Table
        </button>
        <button
          onClick={() => setActiveTab('hints')}
          className={`flex-1 py-2 text-center font-medium border-b-2 transition flex items-center justify-center gap-1 ${
            activeTab === 'hints'
              ? 'border-amber-400 text-amber-300'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Lightbulb className="w-3.5 h-3.5" />
          Hints Engine
        </button>
      </div>

      {/* Body Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
        {activeTab === 'guide' && (
          <div className="space-y-4">
            {/* Scenario */}
            <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-700/60 text-[11px] text-slate-300 leading-relaxed">
              <span className="font-semibold text-cyan-400 block mb-1">Scenario Background:</span>
              {lab.scenario}
            </div>

            {/* Validation Evaluation Box */}
            {evaluationResult && (
              <div className={`p-3 rounded-lg border text-xs leading-relaxed ${
                evaluationResult.overallPassed
                  ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-200'
                  : 'bg-amber-950/50 border-amber-500/50 text-amber-200'
              }`}>
                <div className="flex items-center gap-2 font-bold mb-1">
                  {evaluationResult.overallPassed ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Lab Objectives Completed! (100%)</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-4 h-4 text-amber-400" />
                      <span>Validation Feedback ({evaluationResult.score}/{evaluationResult.totalPoints} pts)</span>
                    </>
                  )}
                </div>
                <div className="text-[11px]">{evaluationResult.feedbackSummary}</div>
              </div>
            )}

            {/* Practical Tasks Checklist */}
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                Required Tasks ({lab.tasks.length})
              </div>
              <div className="space-y-2">
                {lab.tasks.map((task) => {
                  const check = evaluationResult?.checks.find(c => c.taskId === task.id);
                  const isPassed = check?.passed ?? false;

                  return (
                    <div
                      key={task.id}
                      className={`p-2.5 rounded-lg border transition ${
                        isPassed
                          ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200'
                          : 'bg-slate-800/40 border-slate-700/60 text-slate-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          {isPassed ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                          ) : (
                            <div className="w-4 h-4 rounded-full border border-slate-600 flex-shrink-0 mt-0.5" />
                          )}
                          <div>
                            <div className="text-xs font-semibold leading-tight">{task.title}</div>
                            <div className="text-[11px] text-slate-400 mt-0.5">{task.description}</div>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedHintTask(task.id);
                            setActiveTab('hints');
                          }}
                          title="Get hint for this task"
                          className="p-1 rounded text-amber-400 hover:text-amber-300 hover:bg-slate-800 transition flex-shrink-0"
                        >
                          <Lightbulb className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {check && !check.passed && (
                        <div className="mt-2 pt-2 border-t border-slate-700/40 text-[10px] text-amber-300">
                          {check.message}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step-by-Step Guide Accordion */}
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                Step-by-Step Instructions
              </div>
              <div className="space-y-2">
                {lab.stepByStepGuide.map((step) => {
                  const isExpanded = expandedSteps[step.step] ?? false;
                  return (
                    <div key={step.step} className="rounded-lg border border-slate-800 bg-slate-950/60 overflow-hidden">
                      <button
                        onClick={() => toggleStep(step.step)}
                        className="w-full flex items-center justify-between p-2.5 text-left font-semibold text-slate-200 hover:bg-slate-900 transition"
                      >
                        <span className="text-xs">Step {step.step}: {step.title}</span>
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
                      </button>

                      {isExpanded && (
                        <div className="p-3 border-t border-slate-800/80 bg-slate-900/40 space-y-2 text-[11px] text-slate-300">
                          <ul className="space-y-1 list-disc list-inside">
                            {step.instructions.map((inst, i) => (
                              <li key={i} className="leading-relaxed">{inst}</li>
                            ))}
                          </ul>
                          {step.terminalCommands && (
                            <div className="bg-slate-950 p-2 rounded border border-slate-800 font-mono text-[10px] text-cyan-400">
                              {step.terminalCommands.map((cmd, i) => (
                                <div key={i}>&gt; {cmd}</div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'addressing' && (
          <div className="space-y-3">
            <div className="text-[11px] text-slate-400">
              Configure each device interface with the designated parameters:
            </div>
            <div className="border border-slate-800 rounded-lg overflow-hidden font-mono text-[10px]">
              <div className="grid grid-cols-4 bg-slate-950 p-2 text-slate-400 font-semibold border-b border-slate-800">
                <span>Device</span>
                <span>Interface</span>
                <span>IPv4 Address</span>
                <span>Subnet Mask</span>
              </div>
              {lab.addressingTable.map((row, idx) => (
                <div key={idx} className="grid grid-cols-4 p-2 border-b border-slate-800/50 text-slate-200 hover:bg-slate-800/30">
                  <span className="font-semibold text-cyan-300">{row.device}</span>
                  <span className="text-slate-400">{row.interfaceName}</span>
                  <span className="text-emerald-400">{row.ipAddress}</span>
                  <span className="text-slate-300">{row.subnetMask}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'hints' && (
          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
              <div className="font-bold mb-1 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-400" />
                <span>3-Tier Progressive Hint System</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Hints reveal guidance in stages so you can learn without having answers spoiled immediately.
              </p>
            </div>

            {/* Task selector for hints */}
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">Select Task:</label>
              <select
                value={selectedHintTask || lab.tasks[0]?.id}
                onChange={(e) => setSelectedHintTask(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-200"
              >
                {lab.tasks.map(t => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
            </div>

            {/* Hint Tier Levels */}
            <div className="flex gap-1.5">
              {[1, 2, 3].map(lvl => (
                <button
                  key={lvl}
                  onClick={() => setActiveHintLevel(lvl as 1 | 2 | 3)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition ${
                    activeHintLevel === lvl
                      ? 'bg-amber-500 text-black shadow-md'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Hint {lvl}
                </button>
              ))}
            </div>

            {/* Hint Content Display */}
            {(() => {
              const currentTaskId = selectedHintTask || lab.tasks[0]?.id;
              const taskHints = lab.hints[currentTaskId] || [];
              const hint = taskHints.find(h => h.level === activeHintLevel) || taskHints[0];

              return (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wide">
                    Level {activeHintLevel}: {hint?.label || 'Guidance'}
                  </div>
                  <div className="text-xs text-slate-200 leading-relaxed font-sans">
                    {hint?.content || 'Review the addressing table and verify IP configurations.'}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* Footer Validate Button */}
      <div className="p-4 bg-slate-950 border-t border-slate-800">
        <button
          onClick={handleValidation}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs uppercase tracking-wider transition shadow-lg flex items-center justify-center gap-2"
        >
          <Award className="w-4 h-4" />
          <span>Validate Lab Tasks</span>
        </button>
      </div>
    </div>
  );
};
