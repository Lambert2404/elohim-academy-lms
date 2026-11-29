import React, { useState } from 'react';
import type { Module } from '../../types/curriculum';
import { Award, CheckCircle, XCircle, RotateCcw, X, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ModuleQuizModalProps {
  module: Module;
  onPass: (score: number) => void;
  onClose: () => void;
}

export const ModuleQuizModal: React.FC<ModuleQuizModalProps> = ({
  module,
  onPass,
  onClose
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState<boolean>(false);

  const questions = module.quiz.questions;

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (submitted) return;
    setSelectedAnswers(prev => ({ ...prev, [questionId]: optionIdx }));
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach(q => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        correct++;
      }
    });
    return Math.round((correct / questions.length) * 100);
  };

  const handleSubmit = () => {
    setSubmitted(true);
    const score = calculateScore();
    if (score >= module.quiz.passingScore) {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      onPass(score);
    }
  };

  const handleRetake = () => {
    setSelectedAnswers({});
    setSubmitted(false);
  };

  const score = submitted ? calculateScore() : 0;
  const passed = score >= module.quiz.passingScore;
  const allAnswered = questions.every(q => selectedAnswers[q.id] !== undefined);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950/80 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-950 border border-cyan-800 text-cyan-400">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-100">
                Module {module.id} Assessment: {module.title}
              </div>
              <div className="text-xs text-slate-400">
                Passing Score: {module.quiz.passingScore}% ({questions.length} questions)
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {submitted && (
            <div className={`p-4 rounded-xl border text-center ${
              passed
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                : 'bg-rose-950/60 border-rose-500/50 text-rose-200'
            }`}>
              <div className="text-2xl font-bold mb-1">
                Your Score: {score}%
              </div>
              <div className="text-sm font-semibold">
                {passed
                  ? 'Congratulations! You passed the module assessment.'
                  : `Score below ${module.quiz.passingScore}%. Review the lessons and try again.`}
              </div>
            </div>
          )}

          {questions.map((q, qIdx) => {
            const chosen = selectedAnswers[q.id];
            const isCorrect = chosen === q.correctAnswer;

            return (
              <div key={q.id} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="flex items-start gap-2.5 mb-3">
                  <span className="w-6 h-6 rounded-full bg-slate-800 text-cyan-400 text-xs font-bold flex items-center justify-center flex-shrink-0 border border-slate-700">
                    {qIdx + 1}
                  </span>
                  <div className="text-xs font-semibold text-slate-200 leading-snug pt-0.5">
                    {q.question}
                  </div>
                </div>

                <div className="space-y-2 pl-8">
                  {q.options.map((opt, optIdx) => {
                    let optStyle = 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:bg-slate-800';

                    if (submitted) {
                      if (optIdx === q.correctAnswer) {
                        optStyle = 'bg-emerald-950/80 border-emerald-500/80 text-emerald-200 font-medium';
                      } else if (optIdx === chosen) {
                        optStyle = 'bg-rose-950/80 border-rose-500/80 text-rose-200';
                      } else {
                        optStyle = 'bg-slate-900 border-slate-800 text-slate-500 opacity-60';
                      }
                    } else if (chosen === optIdx) {
                      optStyle = 'bg-cyan-950 border-cyan-500 text-cyan-200 font-medium';
                    }

                    return (
                      <button
                        key={optIdx}
                        disabled={submitted}
                        onClick={() => handleSelectOption(q.id, optIdx)}
                        className={`w-full p-2.5 rounded-lg border text-left text-xs transition flex items-center justify-between ${optStyle}`}
                      >
                        <span>{opt}</span>
                        {submitted && optIdx === q.correctAnswer && (
                          <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        )}
                        {submitted && optIdx === chosen && !isCorrect && (
                          <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <div className="mt-3 ml-8 p-3 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
                    <span className="font-semibold text-cyan-400">Explanation: </span>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950/80 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition"
          >
            Close
          </button>

          {!submitted ? (
            <button
              disabled={!allAnswered}
              onClick={handleSubmit}
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white text-xs font-semibold transition shadow-md"
            >
              <span>Submit Assessment</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <button
                onClick={handleRetake}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake Quiz</span>
              </button>
              {passed && (
                <button
                  onClick={onClose}
                  className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
                >
                  Continue to Next Module
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
