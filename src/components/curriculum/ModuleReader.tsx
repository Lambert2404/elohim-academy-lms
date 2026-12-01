import React, { useState, useEffect } from 'react';
import type { Module, Lesson } from '../../types/curriculum';
import { InteractiveDiagram } from './InteractiveDiagram';
import { InlineKnowledgeCheck } from './InlineKnowledgeCheck';
import { ModuleQuizModal } from './ModuleQuizModal';
import { FlashcardDeck } from './FlashcardDeck';
import { InteractiveVisualModels } from './InteractiveVisualModels';
import {
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Clock,
  Award,
  FlaskConical,
  ListOrdered,
  ArrowRight,
  Video,
  FileText,
  ExternalLink,
  Download,
  BookOpen,
  Layers,
  Repeat,
  Bookmark,
  Copy,
  Check,
  StickyNote
} from 'lucide-react';

interface ModuleReaderProps {
  module: Module;
  completedLessons: string[];
  quizPassed: boolean;
  onCompleteLesson: (lessonId: string) => void;
  onPassQuiz: (score: number) => void;
  onOpenLab?: (labId: number) => void;
}

// Helper to render markdown text with formatted bold, code, and bullet lists
function renderFormattedMarkdown(text: string) {
  // Split into paragraphs / lines
  const sections = text.split('\n\n');

  return sections.map((sec, secIdx) => {
    // Header Level 3 (###) optionally followed immediately by list/body lines
    if (sec.startsWith('### ')) {
      const [headingLine, ...restLines] = sec.split('\n');
      const headingText = headingLine.replace(/^###\s+/, '');
      if (restLines.length === 0) {
        return (
          <h3 key={secIdx} className="text-base font-bold text-cyan-300 pt-3 pb-1">
            {headingText}
          </h3>
        );
      }
      const restText = restLines.join('\n').trim();
      return (
        <div key={secIdx} className="space-y-2 pt-2">
          <h3 className="text-base font-bold text-cyan-300">{headingText}</h3>
          {renderFormattedMarkdown(restText)}
        </div>
      );
    }

    // Code block (```)
    if (sec.startsWith('```')) {
      const codeContent = sec.replace(/```[a-z]*\n?/g, '').trim();
      return (
        <div key={secIdx} className="relative group my-3">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(codeContent).catch(() => {});
            }}
            className="absolute top-2.5 right-2.5 px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-mono inline-flex items-center gap-1 opacity-80 hover:opacity-100 transition"
            title="Copy code / command"
          >
            <Copy className="w-3 h-3" />
            <span>Copy</span>
          </button>
          <pre className="bg-slate-900/90 p-4 pr-16 rounded-xl border border-slate-800 text-xs font-mono text-cyan-300 overflow-x-auto leading-relaxed shadow-inner">
            {codeContent}
          </pre>
        </div>
      );
    }

    // Table (| Col 1 | Col 2 |)
    if (sec.includes('|') && sec.includes('\n|')) {
      const rows = sec.trim().split('\n').filter(r => !r.includes('---'));
      const headerRow = rows[0]?.split('|').map(c => c.trim()).filter(Boolean);
      const dataRows = rows.slice(1).map(r => r.split('|').map(c => c.trim()).filter(Boolean));

      return (
        <div key={secIdx} className="overflow-x-auto my-4 border border-slate-800 rounded-xl bg-slate-900/50">
          <table className="w-full text-xs text-left">
            {headerRow && (
              <thead className="bg-slate-950/80 text-cyan-400 font-bold border-b border-slate-800">
                <tr>
                  {headerRow.map((h, i) => (
                    <th key={i} className="p-3" dangerouslySetInnerHTML={{ __html: formatInline(h) }} />
                  ))}
                </tr>
              </thead>
            )}
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {dataRows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-800/40">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="p-3 text-slate-300" dangerouslySetInnerHTML={{ __html: formatInline(cell) }} />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    // Unordered or Ordered Bullet List
    const lines = sec.split('\n');
    if (lines.every(l => l.trim().startsWith('- ') || l.trim().startsWith('* ') || /^\d+\.\s/.test(l.trim()))) {
      return (
        <ul key={secIdx} className="space-y-1.5 my-3 pl-2">
          {lines.map((l, lIdx) => {
            const clean = l.replace(/^[-*]\s+|\d+\.\s+/, '');
            return (
              <li key={lIdx} className="flex items-start gap-2 text-slate-300">
                <span className="text-cyan-400 font-bold mt-0.5">•</span>
                <span dangerouslySetInnerHTML={{ __html: formatInline(clean) }} />
              </li>
            );
          })}
        </ul>
      );
    }

    // Regular Paragraph
    return (
      <p
        key={secIdx}
        className="leading-relaxed text-slate-300"
        dangerouslySetInnerHTML={{ __html: formatInline(sec) }}
      />
    );
  });
}

function formatInline(text: string): string {
  return text
    // Replace bold **text**
    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>')
    // Replace italic *text*
    .replace(/\*(.*?)\*/g, '<em class="text-slate-200 italic">$1</em>')
    // Replace inline code `code`
    .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono text-xs">$1</code>')
    // Replace breaklines
    .replace(/<br\s*\/?>/gi, '<br />');
}

export const ModuleReader: React.FC<ModuleReaderProps> = ({
  module,
  completedLessons,
  quizPassed,
  onCompleteLesson,
  onPassQuiz,
  onOpenLab
}) => {
  const [selectedLessonIndex, setSelectedLessonIndex] = useState<number | null>(null);
  const [showQuizModal, setShowQuizModal] = useState<boolean>(false);
  const [learningTab, setLearningTab] = useState<'notes' | 'flashcards' | 'models' | 'practice' | 'resources'>('notes');
  const [personalNote, setPersonalNote] = useState<string>('');
  const [noteSavedFeedback, setNoteSavedFeedback] = useState<boolean>(false);
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);

  // Crucial: Reset to null when module changes so lessons render properly
  useEffect(() => {
    setSelectedLessonIndex(null);
    setLearningTab('notes');
  }, [module.id]);

  const currentLesson: Lesson | null =
    selectedLessonIndex !== null ? module.lessons[selectedLessonIndex] : null;

  useEffect(() => {
    if (!currentLesson) return;
    setLearningTab('notes');
    setNoteSavedFeedback(false);
    try {
      setPersonalNote(localStorage.getItem(`elohim_lesson_note_${currentLesson.id}`) || '');
      const bmRaw = localStorage.getItem('elohim_bookmarked_lessons_v1');
      const bmList: string[] = bmRaw ? JSON.parse(bmRaw) : [];
      setIsBookmarked(bmList.includes(currentLesson.id));
    } catch {
      setPersonalNote('');
      setIsBookmarked(false);
    }
  }, [currentLesson?.id]);

  const handleSavePersonalNote = () => {
    if (!currentLesson) return;
    try {
      localStorage.setItem(`elohim_lesson_note_${currentLesson.id}`, personalNote);
      setNoteSavedFeedback(true);
      setTimeout(() => setNoteSavedFeedback(false), 2000);
    } catch {}
  };

  const handleToggleBookmark = () => {
    if (!currentLesson) return;
    try {
      const bmRaw = localStorage.getItem('elohim_bookmarked_lessons_v1');
      const bmList: string[] = bmRaw ? JSON.parse(bmRaw) : [];
      const next = bmList.includes(currentLesson.id)
        ? bmList.filter(id => id !== currentLesson.id)
        : [...bmList, currentLesson.id];
      localStorage.setItem('elohim_bookmarked_lessons_v1', JSON.stringify(next));
      setIsBookmarked(next.includes(currentLesson.id));
    } catch {}
  };

  const detectedDomain: 'networking' | 'cybersecurity' | 'programming' = (() => {
    const t = `${module.title} ${module.category}`.toLowerCase();
    if (t.includes('python') || t.includes('program') || t.includes('code') || t.includes('script')) return 'programming';
    if (t.includes('cyber') || t.includes('hack') || t.includes('owasp') || t.includes('security') || t.includes('xss') || t.includes('sql') || t.includes('exploit')) return 'cybersecurity';
    return 'networking';
  })();

  const handleNext = () => {
    if (selectedLessonIndex !== null && selectedLessonIndex < module.lessons.length - 1) {
      onCompleteLesson(currentLesson!.id);
      setSelectedLessonIndex(selectedLessonIndex + 1);
    } else if (selectedLessonIndex !== null) {
      onCompleteLesson(currentLesson!.id);
      setSelectedLessonIndex(null); // Return to module overview
    }
  };

  const handlePrevious = () => {
    if (selectedLessonIndex !== null && selectedLessonIndex > 0) {
      setSelectedLessonIndex(selectedLessonIndex - 1);
    } else {
      setSelectedLessonIndex(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-slate-950 text-slate-100">
      {/* Module Header Banner */}
      <div className="border-b border-slate-800 bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 px-8 py-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-1">
            <span>Module {module.id}</span>
            <span>•</span>
            <span>{module.category}</span>
            <span>•</span>
            <span className="flex items-center gap-1 text-slate-400">
              <Clock className="w-3.5 h-3.5" />
              {module.durationHours} Hours
            </span>
          </div>

          <h1 className="text-2xl font-extrabold text-white tracking-tight mb-2">
            {module.title}
          </h1>

          <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
            {module.overview}
          </p>

          {/* Module Action Pills */}
          <div className="flex flex-wrap items-center gap-3 mt-4">
            <button
              onClick={() => setShowQuizModal(true)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                quizPassed
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-sm'
              }`}
            >
              <Award className="w-4 h-4" />
              {quizPassed ? 'Assessment Completed (Retake)' : 'Take Module Assessment'}
            </button>

            {module.associatedLabId && onOpenLab && (
              <button
                onClick={() => onOpenLab(module.associatedLabId!)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-xs font-medium transition"
              >
                <FlaskConical className="w-4 h-4 text-cyan-400" />
                Launch Practical Lab {module.associatedLabId}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 max-w-4xl w-full mx-auto px-8 py-8">
        {selectedLessonIndex === null ? (
          /* Module Overview & Lesson List */
          <div className="space-y-8">
            {/* Learning Objectives */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-400 uppercase tracking-wider mb-3">
                <ListOrdered className="w-4 h-4" />
                <span>Learning Objectives</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-200">
                {module.objectives.map((obj, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Lesson Cards */}
            <div>
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-4">
                Structured Lessons ({module.lessons.length})
              </h2>

              <div className="space-y-3">
                {module.lessons.map((lesson, idx) => {
                  const isDone = completedLessons.includes(lesson.id);
                  return (
                    <button
                      key={lesson.id}
                      onClick={() => setSelectedLessonIndex(idx)}
                      className="w-full flex items-center justify-between p-4 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800/80 hover:border-cyan-500/40 text-left transition group shadow-sm"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold font-mono transition ${
                          isDone
                            ? 'bg-emerald-950 border border-emerald-500/50 text-emerald-400'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}>
                          {idx + 1}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-slate-100 group-hover:text-cyan-300 transition">
                            {lesson.title}
                          </div>
                          <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                            <span>{lesson.durationMinutes} mins</span>
                            {isDone && <span className="text-emerald-400 font-medium">• Completed</span>}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-xs font-medium text-slate-400 group-hover:text-cyan-300 transition">
                        <span>Start Lesson</span>
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Module Key Summary */}
            <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                Module Key Takeaways
              </h3>
              <ul className="space-y-2 text-xs text-slate-300">
                {module.summary.map((point, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-cyan-400 font-bold">•</span>
                    <span className="leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          /* Focused Individual Lesson Reader */
          currentLesson && (
            <div className="space-y-8 animate-fadeIn">
              {/* Back to Module + Actions Header */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => setSelectedLessonIndex(null)}
                  className="flex items-center gap-1.5 text-xs font-medium text-cyan-400 hover:text-cyan-300 transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back to Module Overview</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleToggleBookmark}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                      isBookmarked
                        ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
                  </button>

                  <button
                    onClick={() => onCompleteLesson(currentLesson.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                      completedLessons.includes(currentLesson.id)
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-cyan-600 hover:bg-cyan-500 text-white border-cyan-500'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{completedLessons.includes(currentLesson.id) ? 'Lesson Completed' : 'Mark Complete'}</span>
                  </button>
                </div>
              </div>

              {/* Lesson Title */}
              <div>
                <div className="text-xs font-mono text-cyan-400 font-semibold mb-1">
                  Lesson {selectedLessonIndex + 1} of {module.lessons.length} • {currentLesson.durationMinutes} mins
                </div>
                <h2 className="text-2xl font-bold text-white tracking-tight">
                  {currentLesson.title}
                </h2>
              </div>

              {/* Embedded Lesson Video Player (Google Drive, Direct Cloud MP4, Single-File Embed, or Protected Studio) */}
              {(currentLesson.videoUrl || currentLesson.driveFileId || ('contentType' in currentLesson && currentLesson.contentType === 'video')) && (() => {
                const previewProp = 'drivePreviewUrl' in currentLesson && typeof currentLesson.drivePreviewUrl === 'string' ? currentLesson.drivePreviewUrl : '';
                const rawUrl: string = previewProp || currentLesson.videoUrl || (currentLesson.driveFileId ? `https://drive.google.com/file/d/${currentLesson.driveFileId}/preview` : '');
                const isDrive = rawUrl.includes('drive.google.com');
                const isMegaEmbed = rawUrl.includes('mega.nz/embed/');
                const isLegacyMegaFolder = rawUrl.includes('mega.nz/folder/') || (rawUrl.includes('mega.nz/file/') && !isMegaEmbed);
                const embedUrl = isDrive && !rawUrl.includes('/preview')
                  ? rawUrl.replace(/\/view.*$/, '/preview')
                  : rawUrl;
                return (
                  <div className="rounded-2xl overflow-hidden border border-slate-800 bg-black shadow-xl space-y-2">
                    <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800 text-xs">
                      <span className="font-semibold text-indigo-300 flex items-center gap-2">
                        <Video className="w-4 h-4 text-indigo-400" />
                        <span>{isDrive ? 'Google Drive Embedded Classroom Stream' : isMegaEmbed ? 'Isolated Single-File Lecture Stream' : embedUrl && !isLegacyMegaFolder ? 'Lesson Video Lecture' : 'Protected Course Lecture Studio'}</span>
                      </span>
                      <span className="text-[11px] text-emerald-400 font-semibold">
                        Course-Isolated Playback
                      </span>
                    </div>
                    {!embedUrl || isLegacyMegaFolder ? (
                      <div className="p-6 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/60 text-center space-y-3">
                        <p className="text-xs text-slate-300 max-w-lg mx-auto">
                          External repository browsing is locked for course isolation. Open this course&apos;s <strong>Video Classroom</strong> in the sidebar to stream locally with interactive checkpoints, or bind a Google Drive <code>/preview</code> stream in Admin.
                        </p>
                      </div>
                    ) : (
                      <div className="aspect-video w-full bg-black relative">
                        {isDrive || isMegaEmbed || embedUrl.includes('youtube.com') || embedUrl.includes('vimeo.com') ? (
                          <>
                            <iframe
                              src={embedUrl}
                              title={currentLesson.title}
                              className="w-full h-full border-0"
                              allow="autoplay; encrypted-media; fullscreen"
                              allowFullScreen
                            />
                            {isDrive && (
                              <div
                                title="Stream locked inside Elohim Academy classroom"
                                className="absolute top-0 right-0 w-14 h-12 z-10 bg-transparent"
                              />
                            )}
                          </>
                        ) : (
                          <video
                            src={embedUrl}
                            controls
                            controlsList="nodownload"
                            className="w-full h-full object-contain"
                          />
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Supporting Learning Panel — Progressive Disclosure Tabs */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/50 overflow-hidden">
                <div className="flex flex-wrap items-center gap-1 p-2 bg-slate-950/90 border-b border-slate-800">
                  {[
                    { id: 'notes' as const, label: 'Structured Notes', icon: BookOpen },
                    { id: 'flashcards' as const, label: 'Flashcards', icon: Repeat },
                    { id: 'models' as const, label: 'Visual Models', icon: Layers },
                    { id: 'practice' as const, label: 'Practice & Quiz', icon: Award },
                    { id: 'resources' as const, label: `Resources (${currentLesson.resources?.length || 0})`, icon: FileText }
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const active = learningTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setLearningTab(tab.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                          active
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                            : 'text-slate-400 hover:text-white hover:bg-slate-900'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="p-5 sm:p-6">
                  {/* TAB 1: STRUCTURED NOTES & PERSONAL STUDY NOTES */}
                  {learningTab === 'notes' && (
                    <div className="space-y-6">
                      <div className="prose prose-invert prose-slate max-w-none text-slate-200 text-sm leading-relaxed space-y-4">
                        {renderFormattedMarkdown(currentLesson.content)}
                      </div>

                      {currentLesson.keyTakeaways && currentLesson.keyTakeaways.length > 0 && (
                        <div className="p-5 rounded-xl bg-slate-950/80 border border-slate-800">
                          <div className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">
                            Key Concept Takeaways
                          </div>
                          <ul className="space-y-1.5 text-xs text-slate-300">
                            {currentLesson.keyTakeaways.map((takeaway, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                                <span>{takeaway}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-200 flex items-center gap-1.5">
                            <StickyNote className="w-3.5 h-3.5 text-amber-400" />
                            <span>My Personal Study Notes</span>
                          </span>
                          {noteSavedFeedback && (
                            <span className="text-emerald-400 text-[11px] font-semibold inline-flex items-center gap-1">
                              <Check className="w-3 h-3" /> Saved
                            </span>
                          )}
                        </div>
                        <textarea
                          rows={3}
                          value={personalNote}
                          onChange={(e) => setPersonalNote(e.target.value)}
                          placeholder="Write your own summary notes, commands, or troubleshooting reminders for this lesson..."
                          className="w-full p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                        />
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={handleSavePersonalNote}
                            className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-xs font-semibold transition"
                          >
                            Save Personal Notes
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: INTERACTIVE FLASHCARDS */}
                  {learningTab === 'flashcards' && (
                    <FlashcardDeck initialDomain={detectedDomain} />
                  )}

                  {/* TAB 3: INTERACTIVE VISUAL MODELS */}
                  {learningTab === 'models' && (
                    <div className="space-y-4">
                      {currentLesson.diagram && (
                        <InteractiveDiagram spec={currentLesson.diagram} />
                      )}
                      <InteractiveVisualModels defaultDomain={detectedDomain} />
                    </div>
                  )}

                  {/* TAB 4: PRACTICE ACTIVITIES, KNOWLEDGE CHECK & QUIZ */}
                  {learningTab === 'practice' && (
                    <div className="space-y-5">
                      {currentLesson.knowledgeCheck ? (
                        <InlineKnowledgeCheck
                          key={currentLesson.knowledgeCheck.id}
                          question={currentLesson.knowledgeCheck}
                        />
                      ) : (
                        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400">
                          Review the module concepts and proceed to the Module Assessment or Practical Lab below.
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setShowQuizModal(true)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition"
                        >
                          <Award className="w-4 h-4" />
                          <span>{quizPassed ? 'Retake Module Assessment' : 'Launch Module Assessment'}</span>
                        </button>
                        {module.associatedLabId && onOpenLab && (
                          <button
                            type="button"
                            onClick={() => onOpenLab(module.associatedLabId!)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-xs font-semibold transition"
                          >
                            <FlaskConical className="w-4 h-4" />
                            <span>Open Associated Practical Lab {module.associatedLabId}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 5: LESSON STUDY RESOURCES */}
                  {learningTab === 'resources' && (
                    currentLesson.resources && currentLesson.resources.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {currentLesson.resources.map((res) => (
                          <a
                            key={res.id}
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-blue-500/40 flex items-center justify-between transition group"
                          >
                            <div className="min-w-0 pr-2">
                              <div className="text-xs font-semibold text-slate-200 group-hover:text-blue-300 truncate">
                                {res.title}
                              </div>
                              <div className="text-[10px] text-slate-500 uppercase font-mono">
                                {res.type} {res.fileSize ? `• ${res.fileSize}` : ''}
                              </div>
                            </div>
                            {res.isDownloadable ? (
                              <Download className="w-4 h-4 text-blue-400 shrink-0" />
                            ) : (
                              <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                          </a>
                        ))}
                      </div>
                    ) : (
                      <div className="p-6 text-center rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400">
                        No separate downloadable attachments for this lesson. Use Structured Notes, Flashcards, and Visual Models above.
                      </div>
                    )
                  )}
                </div>
              </div>

              {/* Lesson Bottom Navigation Bar */}
              <div className="flex items-center justify-between pt-6 border-t border-slate-800">
                <button
                  onClick={handlePrevious}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{selectedLessonIndex === 0 ? 'Module Overview' : 'Previous Lesson'}</span>
                </button>

                <button
                  onClick={handleNext}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition shadow-md"
                >
                  <span>
                    {selectedLessonIndex === module.lessons.length - 1
                      ? 'Complete & Review Module'
                      : 'Next Lesson'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )
        )}
      </div>

      {/* Module Quiz Modal */}
      {showQuizModal && (
        <ModuleQuizModal
          module={module}
          onPass={(score) => {
            onPassQuiz(score);
            setShowQuizModal(false);
          }}
          onClose={() => setShowQuizModal(false)}
        />
      )}
    </div>
  );
};
