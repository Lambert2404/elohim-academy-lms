import React, { useState, useEffect, useMemo } from 'react';
import { finalExamQuestions } from '../../data/finalExamData';
import { allVideoLessons } from '../../data/videoLessonsData';
import type { FinalExamResult } from '../../types/user';
import type { Question } from '../../types/curriculum';
import type { Course } from '../../types/course';
import { CertificateModal } from './CertificateModal';
import { Award, Timer, CheckCircle, XCircle, Flag, ArrowRight, ArrowLeft, RefreshCw, X } from 'lucide-react';
import confetti from 'canvas-confetti';

interface FinalExamModalProps {
  studentName: string;
  course?: Course;
  onComplete: (result: FinalExamResult) => void;
  onClose: () => void;
}

export const FinalExamModal: React.FC<FinalExamModalProps> = ({
  studentName,
  course,
  onComplete,
  onClose
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<string>>(new Set());
  const [timeLeft, setTimeLeft] = useState<number>(45 * 60); // 45 minutes
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);
  const [examResult, setExamResult] = useState<FinalExamResult | null>(null);

  const questions: Question[] = useMemo(() => {
    if (!course || course.id === 'course-net-01') {
      return finalExamQuestions;
    }

    if (course.id === 'course-cyber-net-02') {
      const cyberQuestions: Question[] = [];
      allVideoLessons.forEach((vid) => {
        vid.checkpoints.forEach((chk) => {
          cyberQuestions.push({
            id: `cyb-exam-${chk.id}`,
            type: 'multiple-choice',
            question: `[${vid.title}] ${chk.question}`,
            options: chk.options,
            correctAnswer: chk.correctAnswer,
            explanation: chk.explanation
          });
        });
      });
      return cyberQuestions.slice(0, 20);
    }

    // Custom course: derive exam from course checkpoints & modules
    const customQuestions: Question[] = [];
    (course.modules || []).forEach((m, mIdx) => {
      (m.lessons || []).forEach((l) => {
        (l.checkpoints || []).forEach((chk, cIdx) => {
          customQuestions.push({
            id: `crs-${course.id}-${m.id}-${cIdx}`,
            type: 'multiple-choice',
            question: `[${m.title}] ${chk.question}`,
            options: chk.options,
            correctAnswer: chk.correctAnswer,
            explanation: chk.explanation
          });
        });
      });
      customQuestions.push({
        id: `crs-mod-${course.id}-${mIdx + 1}`,
        type: 'multiple-choice',
        question: `In "${course.title}", what is the core practical competency validated in "${m.title}"?`,
        options: [
          `Mastering and applying the engineering & operational principles of ${m.title}`,
          'Skipping structural fundamentals and disabling verification controls',
          'Operating without documented procedures or diagnostic checks',
          'Bypassing core architectural safeguards'
        ],
        correctAnswer: 0,
        explanation: `${m.title} builds core practical mastery toward completing ${course.title}.`
      });
    });

    if (customQuestions.length === 0) {
      customQuestions.push({
        id: `crs-core-${course.id}-1`,
        type: 'multiple-choice',
        question: `What does successful completion of "${course.title}" certify?`,
        options: [
          'Demonstrated mastery of all published curriculum modules, practical checkpoints, and academy standards',
          'Temporary unverified guest browsing without assessment',
          'Partial attendance without practical evaluation',
          'External unaccredited documentation only'
        ],
        correctAnswer: 0,
        explanation: `Elohim Academy certification requires verified completion of ${course.title}.`
      });
    }

    return customQuestions.slice(0, 20);
  }, [course]);

  // Timer countdown
  useEffect(() => {
    if (isSubmitted) return;
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isSubmitted]);

  const currentQ = questions[currentIdx] || questions[0];

  const handleSelect = (optionIdx: number) => {
    if (isSubmitted) return;
    setSelectedAnswers(prev => ({ ...prev, [currentQ.id]: optionIdx }));
  };

  const toggleFlag = (qId: string) => {
    setFlaggedQuestions(prev => {
      const next = new Set(prev);
      if (next.has(qId)) next.delete(qId);
      else next.add(qId);
      return next;
    });
  };

  const handleSubmit = () => {
    let correctCount = 0;
    questions.forEach(q => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });

    const percentage = Math.round((correctCount / Math.max(1, questions.length)) * 100);
    const passed = percentage >= 75;
    const prefix = course?.id === 'course-cyber-net-02' ? 'EA-CYB' : (course && course.id !== 'course-net-01' ? 'EA-CRS' : 'EA-NET');

    const result: FinalExamResult = {
      passed,
      score: correctCount,
      percentage,
      completedAt: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      certificateId: `${prefix}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      studentName
    };

    setExamResult(result);
    setIsSubmitted(true);
    onComplete(result);

    if (passed) {
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl shadow-2xl flex flex-col h-[85vh] overflow-hidden">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-3.5 bg-slate-950 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-950 border border-cyan-800 text-cyan-400">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-100">
                {course ? `${course.title} — Final Examination` : 'Elohim Academy Comprehensive Final Examination'}
              </div>
              <div className="text-xs text-slate-400">
                Candidate: <span className="text-cyan-300 font-semibold">{studentName}</span> | Pass Mark: 75%
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {!isSubmitted && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs font-mono">
                <Timer className="w-4 h-4 text-amber-400 animate-pulse" />
                <span className="text-slate-200 font-bold">{formatTime(timeLeft)}</span>
              </div>
            )}
            <button onClick={onClose} className="p-1 rounded text-slate-400 hover:text-white transition">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Exam Body Layout */}
        <div className="flex-1 flex overflow-hidden">
          {/* Main Question Area */}
          <div className="flex-1 p-6 overflow-y-auto space-y-6">
            {isSubmitted && examResult && (
              <div className={`p-5 rounded-xl border text-center ${
                examResult.passed
                  ? 'bg-emerald-950/50 border-emerald-500/60 text-emerald-200'
                  : 'bg-rose-950/50 border-rose-500/60 text-rose-200'
              }`}>
                <div className="text-3xl font-extrabold mb-1">
                  Score: {examResult.percentage}% ({examResult.score}/{questions.length} Correct)
                </div>
                <div className="text-sm font-semibold mb-3">
                  {examResult.passed
                    ? 'Congratulations! You have passed the Networking Basics certification examination!'
                    : 'Examination did not achieve the 75% threshold. Review the questions and retry.'}
                </div>
                {examResult.passed && (
                  <button
                    onClick={() => setShowCertificate(true)}
                    className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs uppercase tracking-wider transition shadow-lg inline-flex items-center gap-2"
                  >
                    <Award className="w-4 h-4" />
                    View & Print Official Certificate
                  </button>
                )}
              </div>
            )}

            {/* Question Card */}
            <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-semibold text-cyan-400 uppercase tracking-wide">
                  Question {currentIdx + 1} of {questions.length}
                </span>
                {!isSubmitted && (
                  <button
                    onClick={() => toggleFlag(currentQ.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition ${
                      flaggedQuestions.has(currentQ.id)
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>{flaggedQuestions.has(currentQ.id) ? 'Flagged for Review' : 'Flag'}</span>
                  </button>
                )}
              </div>

              <h3 className="text-sm font-medium text-slate-100 leading-snug">
                {currentQ.question}
              </h3>

              {/* Options */}
              <div className="space-y-2 pt-2">
                {currentQ.options.map((opt, optIdx) => {
                  const chosen = selectedAnswers[currentQ.id];
                  let optStyle = 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:bg-slate-800';

                  if (isSubmitted) {
                    if (optIdx === currentQ.correctAnswer) {
                      optStyle = 'bg-emerald-950/80 border-emerald-500/80 text-emerald-200 font-semibold';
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
                      disabled={isSubmitted}
                      onClick={() => handleSelect(optIdx)}
                      className={`w-full p-3 rounded-lg border text-left text-xs transition flex items-center justify-between ${optStyle}`}
                    >
                      <span>{opt}</span>
                      {isSubmitted && optIdx === currentQ.correctAnswer && (
                        <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      )}
                      {isSubmitted && optIdx === chosen && optIdx !== currentQ.correctAnswer && (
                        <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isSubmitted && (
                <div className="mt-4 p-3.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 leading-relaxed">
                  <span className="font-semibold text-cyan-400">Explanation: </span>
                  {currentQ.explanation}
                </div>
              )}
            </div>

            {/* Question Navigation Controls */}
            <div className="flex items-center justify-between pt-2">
              <button
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 text-xs font-medium rounded-lg transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Previous Question
              </button>

              <button
                disabled={currentIdx === questions.length - 1}
                onClick={() => setCurrentIdx(prev => Math.min(questions.length - 1, prev + 1))}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 text-xs font-medium rounded-lg transition"
              >
                Next Question
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Question Grid Sidebar */}
          <div className="w-64 bg-slate-950 border-l border-slate-800 p-4 flex flex-col justify-between select-none">
            <div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                Question Navigator
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {questions.map((q, idx) => {
                  const isAnswered = selectedAnswers[q.id] !== undefined;
                  const isFlagged = flaggedQuestions.has(q.id);
                  const isCurrent = currentIdx === idx;

                  let boxColor = 'bg-slate-800 text-slate-400 border-slate-700';
                  if (isSubmitted) {
                    const isRight = selectedAnswers[q.id] === q.correctAnswer;
                    boxColor = isRight ? 'bg-emerald-950 border-emerald-500 text-emerald-300' : 'bg-rose-950 border-rose-500 text-rose-300';
                  } else if (isAnswered) {
                    boxColor = 'bg-cyan-950 border-cyan-500 text-cyan-300 font-semibold';
                  }

                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentIdx(idx)}
                      className={`h-8 rounded text-xs font-mono font-medium border flex items-center justify-center transition relative ${boxColor} ${
                        isCurrent ? 'ring-2 ring-cyan-400 ring-offset-1 ring-offset-slate-900' : ''
                      }`}
                    >
                      {idx + 1}
                      {isFlagged && !isSubmitted && (
                        <div className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-amber-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 space-y-1.5 text-[11px] text-slate-400 pt-3 border-t border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-cyan-950 border border-cyan-500" />
                  <span>Answered ({Object.keys(selectedAnswers).length}/{questions.length})</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-slate-800 border border-slate-700" />
                  <span>Unanswered ({questions.length - Object.keys(selectedAnswers).length})</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-amber-400" />
                  <span>Flagged ({flaggedQuestions.size})</span>
                </div>
              </div>
            </div>

            {!isSubmitted ? (
              <button
                onClick={() => {
                  if (window.confirm('Are you ready to submit your Final Examination for automated grading?')) {
                    handleSubmit();
                  }
                }}
                className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold uppercase tracking-wider transition shadow-md"
              >
                Submit Examination
              </button>
            ) : (
              <button
                onClick={() => {
                  setSelectedAnswers({});
                  setIsSubmitted(false);
                  setTimeLeft(45 * 60);
                  setExamResult(null);
                  setCurrentIdx(0);
                }}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retake Examination
              </button>
            )}
          </div>
        </div>
      </div>

      {showCertificate && examResult && (
        <CertificateModal
          result={examResult}
          courseId={course?.id}
          courseTitle={course?.title}
          courseDescription={course?.subtitle}
          onClose={() => setShowCertificate(false)}
        />
      )}
    </div>
  );
};
