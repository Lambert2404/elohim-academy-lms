import React, { useState } from 'react';
import type { ThmRoom, ThmQuestion } from '../../types/thm';
import { thmEngine } from '../../services/thmEngine';
import {
  CheckCircle2,
  Lightbulb,
  ChevronDown,
  ChevronRight,
  Send,
  Flag,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ThmTasksPanelProps {
  room: ThmRoom;
  solvedMap: Record<string, boolean>;
  onSolveQuestion: (questionId: string, points: number) => void;
}

export const ThmTasksPanel: React.FC<ThmTasksPanelProps> = ({
  room,
  solvedMap,
  onSolveQuestion
}) => {
  const [expandedTasks, setExpandedTasks] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    room.tasks.forEach((t, i) => {
      initial[t.id] = i === 0; // First task expanded by default
    });
    return initial;
  });

  const [activeHints, setActiveHints] = useState<Record<string, boolean>>({});
  const [userInputs, setUserInputs] = useState<Record<string, string>>({});
  const [errorNotice, setErrorNotice] = useState<Record<string, string>>({});

  const toggleTask = (taskId: string) => {
    setExpandedTasks(prev => ({ ...prev, [taskId]: !prev[taskId] }));
  };

  const toggleHint = (questionId: string) => {
    setActiveHints(prev => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const handleInputChange = (questionId: string, value: string) => {
    setUserInputs(prev => ({ ...prev, [questionId]: value }));
    if (errorNotice[questionId]) {
      setErrorNotice(prev => {
        const next = { ...prev };
        delete next[questionId];
        return next;
      });
    }
  };

  const handleSubmit = (q: ThmQuestion) => {
    const inputVal = userInputs[q.id] || '';
    if (!inputVal.trim()) return;

    const isCorrect = thmEngine.verifyAnswer(inputVal, q.correctAnswer, q.acceptedAnswers);

    if (isCorrect) {
      thmEngine.markQuestionSolved(q.id);
      onSolveQuestion(q.id, q.points);
      confetti({
        particleCount: 75,
        spread: 60,
        origin: { y: 0.6 }
      });
    } else {
      setErrorNotice(prev => ({ ...prev, [q.id]: 'Incorrect answer. Double-check your findings or click the hint below.' }));
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-950 p-4 sm:p-6 text-slate-200">
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Room Header Card */}
        <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-red-950/30 border border-slate-800 shadow-xl">
          <div className="flex items-center gap-2 text-xs text-red-400 font-mono font-bold uppercase tracking-wider mb-2">
            <Flag className="w-4 h-4" />
            <span>Elohim Academy TryHackMe Room • {room.roomCode}</span>
          </div>
          <h2 className="text-xl font-black text-white">{room.title}</h2>
          <p className="text-sm text-slate-300 mt-2 leading-relaxed">{room.description}</p>

          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-slate-800/80">
            {room.tags.map((tag, idx) => (
              <span key={idx} className="px-2.5 py-1 rounded-md text-xs font-mono bg-slate-800/80 text-cyan-300 border border-slate-700">
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Tasks List */}
        <div className="space-y-4">
          {room.tasks.map((task) => {
            const isExpanded = !!expandedTasks[task.id];
            const taskSolvedCount = task.questions.filter(q => solvedMap[q.id]).length;
            const allSolved = task.questions.length > 0 && taskSolvedCount === task.questions.length;

            return (
              <div
                key={task.id}
                className={`rounded-xl border transition-all duration-200 overflow-hidden shadow-lg ${
                  allSolved 
                    ? 'border-emerald-500/40 bg-slate-900/90' 
                    : 'border-slate-800 bg-slate-900/60'
                }`}
              >
                {/* Task Accordion Header */}
                <button
                  onClick={() => toggleTask(task.id)}
                  className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-800/40 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                      allSolved 
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}>
                      {allSolved ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : task.taskNumber}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">{task.title}</h3>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {taskSolvedCount} of {task.questions.length} questions completed
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {allSolved && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase">
                        Completed
                      </span>
                    )}
                    {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                  </div>
                </button>

                {/* Task Content & Questions */}
                {isExpanded && (
                  <div className="p-4 sm:p-5 border-t border-slate-800/80 bg-slate-950/40 space-y-5">
                    {/* Task Briefing / Walkthrough */}
                    <div className="prose prose-invert max-w-none text-xs sm:text-sm text-slate-300 whitespace-pre-line leading-relaxed bg-slate-900/70 p-4 rounded-xl border border-slate-800">
                      {task.content}
                    </div>

                    {/* Questions Accordion */}
                    <div className="space-y-4 pt-2">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                        <span>Task Questions ({task.questions.length})</span>
                        <span>Submit Flags or Answers</span>
                      </div>

                      {task.questions.map((q, qIndex) => {
                        const isSolved = !!solvedMap[q.id];
                        const showHint = !!activeHints[q.id];
                        const inputVal = userInputs[q.id] || '';
                        const errorMsg = errorNotice[q.id];

                        return (
                          <div
                            key={q.id}
                            className={`p-4 rounded-xl border transition ${
                              isSolved
                                ? 'bg-emerald-950/20 border-emerald-500/40'
                                : 'bg-slate-900 border-slate-800'
                            }`}
                          >
                            {/* Question Title & Points */}
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-start gap-2.5">
                                <span className="text-xs font-bold font-mono text-cyan-400 shrink-0 mt-0.5">
                                  #{qIndex + 1}
                                </span>
                                <p className="text-xs sm:text-sm font-medium text-slate-100 leading-snug">
                                  {q.question}
                                </p>
                              </div>
                              <div className="shrink-0 flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                                <Sparkles className="w-3 h-3 text-amber-400" />
                                <span>+{q.points} XP</span>
                              </div>
                            </div>

                            {/* Answer Input or Solved Banner */}
                            <div className="mt-3.5">
                              {isSolved ? (
                                <div className="flex items-center justify-between p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
                                  <div className="flex items-center gap-2 font-mono">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                    <span>Correct! Answer: <strong>{q.correctAnswer}</strong></span>
                                  </div>
                                  <span className="font-bold text-[10px] uppercase bg-emerald-500/20 px-2 py-0.5 rounded">
                                    Solved (+{q.points} XP)
                                  </span>
                                </div>
                              ) : (
                                <form
                                  onSubmit={(e) => {
                                    e.preventDefault();
                                    handleSubmit(q);
                                  }}
                                  className="space-y-2"
                                >
                                  <div className="flex gap-2">
                                    <div className="relative flex-1">
                                      <input
                                        type="text"
                                        value={inputVal}
                                        onChange={(e) => handleInputChange(q.id, e.target.value)}
                                        placeholder={q.placeholder || 'Enter answer or ELOHIM{...}'}
                                        className="w-full px-3.5 py-2 text-xs font-mono rounded-lg bg-slate-950 border border-slate-700 text-slate-100 placeholder-slate-600 focus:outline-hidden focus:ring-1 focus:ring-red-500 focus:border-red-500"
                                      />
                                    </div>
                                    <button
                                      type="submit"
                                      disabled={!inputVal.trim()}
                                      className="px-4 py-2 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold text-xs rounded-lg transition flex items-center gap-1.5 shadow-sm"
                                    >
                                      <Send className="w-3 h-3" />
                                      <span>Submit</span>
                                    </button>
                                  </div>

                                  {errorMsg && (
                                    <p className="text-[11px] text-rose-400 font-mono mt-1 animate-in fade-in">
                                      {errorMsg}
                                    </p>
                                  )}
                                </form>
                              )}
                            </div>

                            {/* Hint Toggle */}
                            {!isSolved && q.hint && (
                              <div className="mt-2.5">
                                <button
                                  type="button"
                                  onClick={() => toggleHint(q.id)}
                                  className="text-[11px] font-mono text-slate-400 hover:text-amber-300 transition flex items-center gap-1"
                                >
                                  <Lightbulb className="w-3 h-3 text-amber-400" />
                                  <span>{showHint ? 'Hide Hint' : '💡 Need a hint?'}</span>
                                </button>
                                {showHint && (
                                  <div className="mt-1.5 p-2.5 rounded-lg bg-amber-950/30 border border-amber-800/40 text-[11px] text-amber-200/90 font-mono">
                                    {q.hint}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
