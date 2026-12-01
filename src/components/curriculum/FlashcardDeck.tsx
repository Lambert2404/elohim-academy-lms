import React, { useState, useMemo, useEffect } from 'react';
import { getAllFlashcards, type FlashcardItem } from '../../data/flashcardsData';
import { CheckCircle2, RotateCcw, Shuffle, ChevronLeft, ChevronRight, Repeat } from 'lucide-react';

interface FlashcardDeckProps {
  initialDomain?: 'all' | 'networking' | 'cybersecurity' | 'programming';
  userId?: string;
}

const STORAGE_PROGRESS_KEY = 'elohim_flashcard_mastery_v1';

export const FlashcardDeck: React.FC<FlashcardDeckProps> = ({
  initialDomain = 'all',
  userId = 'guest-student'
}) => {
  const [domain, setDomain] = useState<'all' | 'networking' | 'cybersecurity' | 'programming'>(initialDomain);
  const [cards, setCards] = useState<FlashcardItem[]>(() => getAllFlashcards());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const [masteryMap, setMasteryMap] = useState<Record<string, 'known' | 'practice'>>(() => {
    try {
      const raw = localStorage.getItem(`${STORAGE_PROGRESS_KEY}_${userId}`);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    setDomain(initialDomain);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [initialDomain]);

  useEffect(() => {
    setCards(getAllFlashcards());
  }, []);

  const filteredCards = useMemo(() => {
    if (domain === 'all') return cards;
    return cards.filter(c => c.domain === domain);
  }, [cards, domain]);

  const activeCard = filteredCards[currentIndex] || filteredCards[0];

  const updateMastery = (cardId: string, status: 'known' | 'practice') => {
    const next = { ...masteryMap, [cardId]: status };
    setMasteryMap(next);
    try {
      localStorage.setItem(`${STORAGE_PROGRESS_KEY}_${userId}`, JSON.stringify(next));
    } catch {}
    if (currentIndex < filteredCards.length - 1) {
      setIsFlipped(false);
      setCurrentIndex(i => i + 1);
    }
  };

  const handleShuffle = () => {
    const copy = [...cards];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setCards(copy);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const knownCount = filteredCards.filter(c => masteryMap[c.id] === 'known').length;

  return (
    <div className="space-y-4">
      {/* Domain Filter & Mastery Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'networking', 'cybersecurity', 'programming'] as const).map((d) => (
            <button
              key={d}
              onClick={() => {
                setDomain(d);
                setCurrentIndex(0);
                setIsFlipped(false);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize transition ${
                domain === d
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              {d === 'all' ? 'All Topics' : d}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-[11px]">
          <span className="font-mono text-emerald-400 font-bold">
            {knownCount}/{filteredCards.length} Known
          </span>
          <button
            onClick={handleShuffle}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 transition"
            title="Shuffle Flashcards"
          >
            <Shuffle className="w-3 h-3" />
            <span>Shuffle</span>
          </button>
        </div>
      </div>

      {/* Flip Card Container */}
      {activeCard ? (
        <div
          onClick={() => setIsFlipped(f => !f)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setIsFlipped(f => !f);
            }
          }}
          className="cursor-pointer rounded-2xl border border-slate-700/80 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-6 sm:p-8 min-h-[230px] flex flex-col justify-between shadow-lg hover:border-cyan-500/40 transition-all select-none"
        >
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider">
            <span className="px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-800/50">
              {activeCard.visualTag}
            </span>
            <span className="text-slate-400 flex items-center gap-1">
              <Repeat className="w-3 h-3" />
              <span>{isFlipped ? 'Answer & Explanation' : 'Click Card to Flip'}</span>
            </span>
          </div>

          {!isFlipped ? (
            <div className="py-5 text-center space-y-2">
              <h3 className="text-lg sm:text-xl font-extrabold text-white">
                {activeCard.front}
              </h3>
              {activeCard.frontHint && (
                <p className="text-xs text-slate-400 max-w-lg mx-auto">
                  {activeCard.frontHint}
                </p>
              )}
            </div>
          ) : (
            <div className="py-4 space-y-3 text-left animate-in fade-in duration-150">
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {activeCard.back}
              </p>
              {activeCard.example && (
                <pre className="p-3 rounded-xl bg-black/60 border border-slate-800 text-[11px] font-mono text-cyan-300 overflow-x-auto">
                  {activeCard.example}
                </pre>
              )}
            </div>
          )}

          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-800/80">
            <span>Card {currentIndex + 1} of {filteredCards.length}</span>
            {masteryMap[activeCard.id] && (
              <span
                className={`font-semibold ${
                  masteryMap[activeCard.id] === 'known' ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {masteryMap[activeCard.id] === 'known' ? 'Marked Known' : 'Needs Practice'}
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="p-8 text-center text-xs text-slate-400 rounded-2xl border border-slate-800">
          No flashcards available for this filter.
        </div>
      )}

      {/* Navigation & Mastery Controls */}
      {activeCard && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setIsFlipped(false);
                setCurrentIndex(i => (i - 1 + filteredCards.length) % filteredCards.length);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-semibold flex items-center gap-1 transition"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>
            <button
              onClick={() => {
                setIsFlipped(false);
                setCurrentIndex(i => (i + 1) % filteredCards.length);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-semibold flex items-center gap-1 transition"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => updateMastery(activeCard.id, 'practice')}
              className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Need Practice</span>
            </button>
            <button
              onClick={() => updateMastery(activeCard.id, 'known')}
              className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold flex items-center gap-1.5 transition"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mark as Known</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
