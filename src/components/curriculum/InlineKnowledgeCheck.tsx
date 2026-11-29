import React, { useState, useEffect } from 'react';
import type { Question } from '../../types/curriculum';
import { HelpCircle, CheckCircle, XCircle, ChevronRight } from 'lucide-react';

interface InlineKnowledgeCheckProps {
  question: Question;
}

export const InlineKnowledgeCheck: React.FC<InlineKnowledgeCheckProps> = ({ question }) => {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);

  // Reset state whenever question changes
  useEffect(() => {
    setSelectedOption(null);
    setSubmitted(false);
  }, [question.id]);

  const handleSelect = (idx: number) => {
    if (submitted) return;
    setSelectedOption(idx);
  };

  const isCorrect = selectedOption === question.correctAnswer;

  return (
    <div className="mt-8 p-5 rounded-xl bg-slate-900/90 border border-slate-800 shadow-md">
      <div className="flex items-center gap-2 text-cyan-400 font-semibold text-xs tracking-wider uppercase mb-2">
        <HelpCircle className="w-4 h-4" />
        <span>Lesson Knowledge Check</span>
      </div>

      <h4 className="text-sm font-medium text-slate-100 mb-4 leading-snug">
        {question.question}
      </h4>

      <div className="space-y-2 mb-4">
        {question.options.map((option, idx) => {
          let btnStyle = 'bg-slate-800/60 border-slate-700/60 text-slate-200 hover:bg-slate-800';

          if (submitted) {
            if (idx === question.correctAnswer) {
              btnStyle = 'bg-emerald-950/80 border-emerald-500/80 text-emerald-200 font-medium';
            } else if (idx === selectedOption) {
              btnStyle = 'bg-rose-950/80 border-rose-500/80 text-rose-200';
            } else {
              btnStyle = 'bg-slate-900 border-slate-800 text-slate-500 opacity-60';
            }
          } else if (selectedOption === idx) {
            btnStyle = 'bg-cyan-950 border-cyan-500 text-cyan-200';
          }

          return (
            <button
              key={idx}
              onClick={() => handleSelect(idx)}
              className={`w-full p-3 rounded-lg border text-left text-xs transition flex items-center justify-between ${btnStyle}`}
            >
              <span>{option}</span>
              {submitted && idx === question.correctAnswer && (
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              )}
              {submitted && idx === selectedOption && idx !== question.correctAnswer && (
                <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {!submitted ? (
        <button
          disabled={selectedOption === null}
          onClick={() => setSubmitted(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white text-xs font-semibold transition"
        >
          <span>Check Answer</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      ) : (
        <div className={`p-3.5 rounded-lg text-xs leading-relaxed ${
          isCorrect ? 'bg-emerald-950/50 border border-emerald-800/60 text-emerald-200' : 'bg-rose-950/50 border border-rose-800/60 text-rose-200'
        }`}>
          <div className="font-semibold mb-1">
            {isCorrect ? 'Correct! Well done.' : 'Incorrect.'}
          </div>
          <div>{question.explanation}</div>
        </div>
      )}
    </div>
  );
};
