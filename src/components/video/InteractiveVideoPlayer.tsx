import React, { useState, useRef, useEffect } from 'react';
import type { VideoLesson, VideoCheckpoint } from '../../types/video';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  CheckCircle2,
  HelpCircle,
  Award,
  FileText,
  List,
  Sparkles,
  ChevronRight,
  Bookmark,
  StickyNote,
  Save,
  Trash2,
  Upload,
  ShieldCheck,
  Lock
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface InteractiveVideoPlayerProps {
  lesson: VideoLesson;
  savedPosition?: number;
  completedCheckpoints?: string[];
  onSavePosition: (positionSeconds: number, completedCheckpoints: string[]) => void;
  onCompleteVideo: (score: number) => void;
}

export const InteractiveVideoPlayer: React.FC<InteractiveVideoPlayerProps> = ({
  lesson,
  savedPosition = 0,
  completedCheckpoints = [],
  onSavePosition,
  onCompleteVideo
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [localVideoUrl, setLocalVideoUrl] = useState<string | null>(null);
  const effectiveVideoUrl = localVideoUrl || lesson.videoUrl || '';
  const isDriveVideo = effectiveVideoUrl.includes('drive.google.com');
  const isMegaEmbed = effectiveVideoUrl.includes('mega.nz/embed/');
  const isIframeEmbed = isDriveVideo || isMegaEmbed;
  const isProtectedPendingStream = !effectiveVideoUrl || (effectiveVideoUrl.includes('mega.nz') && !isMegaEmbed);

  useEffect(() => {
    return () => {
      if (localVideoUrl) {
        URL.revokeObjectURL(localVideoUrl);
      }
    };
  }, [localVideoUrl]);

  useEffect(() => {
    setLocalVideoUrl(null);
    setIsPlaying(false);
  }, [lesson.id]);

  const handleLoadLocalMp4 = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localVideoUrl) URL.revokeObjectURL(localVideoUrl);
    const objUrl = URL.createObjectURL(file);
    setLocalVideoUrl(objUrl);
  };

  const [isPlaying, setIsPlaying] = useState(false);
  const [driveSyncActive, setDriveSyncActive] = useState<boolean>(() => isIframeEmbed);
  const [currentTime, setCurrentTime] = useState(savedPosition);
  const [duration, setDuration] = useState(lesson.durationSeconds);

  useEffect(() => {
    setCurrentTime(savedPosition);
    setDuration(lesson.durationSeconds);
    setDriveSyncActive(isIframeEmbed);
  }, [lesson.id, lesson.durationSeconds, savedPosition, isIframeEmbed]);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Checkpoints State
  const [activeCheckpoint, setActiveCheckpoint] = useState<VideoCheckpoint | null>(null);
  const [finishedCheckpoints, setFinishedCheckpoints] = useState<Set<string>>(new Set(completedCheckpoints));
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [checkpointSubmitted, setCheckpointSubmitted] = useState(false);
  const [checkpointPoints, setCheckpointPoints] = useState(0);

  // Tabs
  const [sideTab, setSideTab] = useState<'chapters' | 'transcript' | 'checkpoints' | 'notes'>('chapters');

  // Student Notes & Bookmarks State
  const [studentNotes, setStudentNotes] = useState<string>(() => {
    return localStorage.getItem(`elohim_notes_${lesson.id}`) || '';
  });
  const [notesSavedAlert, setNotesSavedAlert] = useState(false);
  const [bookmarks, setBookmarks] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(`elohim_bookmarks_${lesson.id}`);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Reload notes when lesson changes
  useEffect(() => {
    setStudentNotes(localStorage.getItem(`elohim_notes_${lesson.id}`) || '');
    try {
      const raw = localStorage.getItem(`elohim_bookmarks_${lesson.id}`);
      setBookmarks(raw ? JSON.parse(raw) : []);
    } catch {
      setBookmarks([]);
    }
  }, [lesson.id]);

  const handleSaveNotes = () => {
    localStorage.setItem(`elohim_notes_${lesson.id}`, studentNotes);
    setNotesSavedAlert(true);
    setTimeout(() => setNotesSavedAlert(false), 2000);
  };

  const handleAddBookmark = () => {
    const currentSec = Math.floor(currentTime);
    if (!bookmarks.includes(currentSec)) {
      const updated = [...bookmarks, currentSec].sort((a, b) => a - b);
      setBookmarks(updated);
      localStorage.setItem(`elohim_bookmarks_${lesson.id}`, JSON.stringify(updated));
    }
  };

  const handleRemoveBookmark = (sec: number) => {
    const updated = bookmarks.filter(b => b !== sec);
    setBookmarks(updated);
    localStorage.setItem(`elohim_bookmarks_${lesson.id}`, JSON.stringify(updated));
  };

  // Resume saved position on initial mount
  useEffect(() => {
    if (videoRef.current && savedPosition > 0 && !isIframeEmbed) {
      videoRef.current.currentTime = savedPosition;
    }
  }, [savedPosition, isIframeEmbed]);

  // Periodic position autosave (HTML5 video & embedded Google Drive study sync)
  useEffect(() => {
    const interval = setInterval(() => {
      if (videoRef.current && isPlaying && !isIframeEmbed) {
        onSavePosition(
          Math.floor(videoRef.current.currentTime),
          Array.from(finishedCheckpoints)
        );
      } else if (isIframeEmbed && driveSyncActive) {
        onSavePosition(
          Math.floor(currentTime),
          Array.from(finishedCheckpoints)
        );
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [isPlaying, driveSyncActive, currentTime, finishedCheckpoints, onSavePosition, isIframeEmbed]);

  // Embedded Google Drive Study-Sync Timer: triggers interactive checkpoints during /preview playback
  useEffect(() => {
    if (!isIframeEmbed || !driveSyncActive || activeCheckpoint) return;
    const tick = setInterval(() => {
      setCurrentTime((prev) => {
        const next = Math.min(duration || lesson.durationSeconds, prev + 1);
        const upcoming = lesson.checkpoints.find(
          (cp) => !finishedCheckpoints.has(cp.id) && Math.abs(cp.timestampSeconds - next) < 1
        );
        if (upcoming) {
          setDriveSyncActive(false);
          setActiveCheckpoint(upcoming);
          setSelectedOption(null);
          setCheckpointSubmitted(false);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(tick);
  }, [isIframeEmbed, driveSyncActive, activeCheckpoint, duration, lesson.durationSeconds, lesson.checkpoints, finishedCheckpoints]);

  // Fullscreen change listener
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const togglePlay = () => {
    if (!videoRef.current || isDriveVideo) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current || isDriveVideo) return;
    const time = videoRef.current.currentTime;
    setCurrentTime(time);

    // Scan for checkpoints within 1 second threshold
    const upcomingCheckpoint = lesson.checkpoints.find(cp => {
      return (
        !finishedCheckpoints.has(cp.id) &&
        Math.abs(cp.timestampSeconds - time) < 0.75
      );
    });

    if (upcomingCheckpoint && !activeCheckpoint) {
      videoRef.current.pause();
      setIsPlaying(false);
      setActiveCheckpoint(upcomingCheckpoint);
      setSelectedOption(null);
      setCheckpointSubmitted(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetTime = parseFloat(e.target.value);
    setCurrentTime(targetTime);
    if (videoRef.current && !isDriveVideo) {
      videoRef.current.currentTime = targetTime;
    }
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current && !isDriveVideo) {
      videoRef.current.playbackRate = speed;
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleCheckpointSubmit = () => {
    if (!activeCheckpoint || selectedOption === null) return;
    setCheckpointSubmitted(true);

    const isCorrect = selectedOption === activeCheckpoint.correctAnswer;
    if (isCorrect) {
      const newPoints = checkpointPoints + activeCheckpoint.points;
      setCheckpointPoints(newPoints);
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
    }

    const updatedFinished = new Set(finishedCheckpoints).add(activeCheckpoint.id);
    setFinishedCheckpoints(updatedFinished);

    onSavePosition(
      Math.floor(currentTime),
      Array.from(updatedFinished)
    );

    if (updatedFinished.size === lesson.checkpoints.length) {
      onCompleteVideo(checkpointPoints + (isCorrect ? activeCheckpoint.points : 0));
    }
  };

  const handleResumeAfterCheckpoint = () => {
    setActiveCheckpoint(null);
    setSelectedOption(null);
    setCheckpointSubmitted(false);
    if (isIframeEmbed) {
      setDriveSyncActive(true);
    } else if (videoRef.current) {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const formatSeconds = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div ref={containerRef} className="flex-1 flex flex-col lg:flex-row bg-slate-950 text-slate-100 overflow-hidden font-sans rounded-2xl border border-slate-800 shadow-xl">
      {/* Video Screen & Controls Pane */}
      <div className="flex-1 flex flex-col bg-black relative justify-center">
        {/* Video / Embed Display Area */}
        <div className="relative w-full aspect-video bg-black flex items-center justify-center overflow-hidden">
          {isIframeEmbed ? (
            <div className="relative w-full h-full">
              <iframe
                src={effectiveVideoUrl}
                className="w-full h-full border-0"
                allow="autoplay; fullscreen"
                allowFullScreen
                title={lesson.title}
              />
              {isDriveVideo && (
                <div
                  title="Stream isolated inside Elohim Academy classroom"
                  className="absolute top-0 right-0 w-16 h-14 z-10 bg-transparent"
                />
              )}
            </div>
          ) : isProtectedPendingStream ? (
            <div className="w-full h-full bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/70 p-6 sm:p-10 flex flex-col items-center justify-center text-center space-y-4 overflow-y-auto">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div className="space-y-1.5 max-w-xl">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                  <Lock className="w-3 h-3" />
                  Course-Isolated Lecture Studio
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
                  {lesson.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {lesson.description}
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
                  Direct cloud master repository browsing is disabled so students can only access this course&apos;s authorized lessons. Bind a course Google Drive stream in Admin or load your local <code>.mp4</code> below to watch inside this interactive player.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <label className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md cursor-pointer transition">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Load Local MP4 to Stream</span>
                  <input
                    type="file"
                    accept="video/*,.mp4,.mkv,.webm,.mov"
                    onChange={handleLoadLocalMp4}
                    className="hidden"
                  />
                </label>

                {lesson.checkpoints.length > 0 && (
                  <button
                    onClick={() => {
                      const nextCp = lesson.checkpoints.find(c => !finishedCheckpoints.has(c.id)) || lesson.checkpoints[0];
                      setActiveCheckpoint(nextCp);
                      setSelectedOption(null);
                      setCheckpointSubmitted(false);
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-indigo-500/30 font-semibold text-xs flex items-center gap-1.5 transition"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Launch Interactive Checkpoints ({finishedCheckpoints.size}/{lesson.checkpoints.length})</span>
                  </button>
                )}

                <button
                  onClick={() => onCompleteVideo(checkpointPoints)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Complete Lecture Studio</span>
                </button>
              </div>
            </div>
          ) : (
            <video
              ref={videoRef}
              src={effectiveVideoUrl}
              poster={lesson.thumbnailUrl}
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={() => {
                if (videoRef.current) setDuration(videoRef.current.duration || lesson.durationSeconds);
              }}
              onEnded={() => {
                setIsPlaying(false);
                onCompleteVideo(checkpointPoints);
              }}
              onClick={togglePlay}
              className="w-full h-full object-contain cursor-pointer"
            />
          )}

          {/* Interactive Checkpoint Modal Overlay */}
          {activeCheckpoint && (
            <div className="absolute inset-0 z-30 bg-black/85 backdrop-blur-md flex items-center justify-center p-6 animate-fadeIn">
              <div className="bg-slate-900 border border-cyan-500/60 rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs uppercase tracking-wider">
                    <HelpCircle className="w-4 h-4" />
                    <span>Interactive Checkpoint ({formatSeconds(activeCheckpoint.timestampSeconds)})</span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                    +{activeCheckpoint.points} pts
                  </span>
                </div>

                <h3 className="text-sm font-semibold text-white leading-snug">
                  {activeCheckpoint.question}
                </h3>

                <div className="space-y-2">
                  {activeCheckpoint.options.map((opt, idx) => {
                    let optStyle = 'bg-slate-800/80 border-slate-700 text-slate-200 hover:bg-slate-800';

                    if (checkpointSubmitted) {
                      if (idx === activeCheckpoint.correctAnswer) {
                        optStyle = 'bg-emerald-950 border-emerald-500 text-emerald-200 font-semibold';
                      } else if (idx === selectedOption) {
                        optStyle = 'bg-rose-950 border-rose-500 text-rose-200';
                      } else {
                        optStyle = 'bg-slate-900 border-slate-800 text-slate-500 opacity-60';
                      }
                    } else if (selectedOption === idx) {
                      optStyle = 'bg-cyan-950 border-cyan-500 text-cyan-200 font-semibold';
                    }

                    return (
                      <button
                        key={idx}
                        disabled={checkpointSubmitted}
                        onClick={() => setSelectedOption(idx)}
                        className={`w-full p-2.5 rounded-xl border text-left text-xs transition ${optStyle}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {checkpointSubmitted && (
                  <div className={`p-3 rounded-xl text-xs leading-relaxed ${
                    selectedOption === activeCheckpoint.correctAnswer
                      ? 'bg-emerald-950/70 border border-emerald-800 text-emerald-200'
                      : 'bg-rose-950/70 border border-rose-800 text-rose-200'
                  }`}>
                    <span className="font-bold">
                      {selectedOption === activeCheckpoint.correctAnswer ? 'Correct! ' : 'Incorrect. '}
                    </span>
                    {activeCheckpoint.explanation}
                  </div>
                )}

                <div className="pt-2 flex justify-end">
                  {!checkpointSubmitted ? (
                    <button
                      disabled={selectedOption === null}
                      onClick={handleCheckpointSubmit}
                      className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white font-semibold rounded-xl text-xs transition shadow-md"
                    >
                      Submit Answer
                    </button>
                  ) : (
                    <button
                      onClick={handleResumeAfterCheckpoint}
                      className="flex items-center gap-1.5 px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-xl text-xs transition shadow-md"
                    >
                      <span>Continue Lecture</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Video Player Control Bar */}
        <div className="bg-slate-900/95 border-t border-slate-800 px-4 py-2.5 flex flex-col gap-2 select-none z-10">
          {!isIframeEmbed && !isProtectedPendingStream ? (
            <>
              {/* Progress Timeline with Checkpoint Dots */}
              <div className="relative flex items-center group">
                <input
                  type="range"
                  min="0"
                  max={duration || 100}
                  value={currentTime}
                  onChange={handleSeek}
                  aria-label="Video Seek Timeline"
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 focus:outline-hidden"
                />

                {/* Checkpoint Markers on Timeline */}
                {duration > 0 && lesson.checkpoints.map(cp => {
                  const leftPercent = (cp.timestampSeconds / duration) * 100;
                  const isFinished = finishedCheckpoints.has(cp.id);
                  return (
                    <div
                      key={cp.id}
                      style={{ left: `${leftPercent}%` }}
                      title={`Checkpoint: ${cp.title} (${formatSeconds(cp.timestampSeconds)})`}
                      className={`absolute w-3 h-3 -top-0.5 -translate-x-1/2 rounded-full border border-slate-900 pointer-events-none transition ${
                        isFinished ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'
                      }`}
                    />
                  );
                })}
              </div>

              {/* Lower Controls Row */}
              <div className="flex items-center justify-between text-xs text-slate-300">
                <div className="flex items-center gap-3">
                  <button
                    onClick={togglePlay}
                    className="p-1.5 rounded-lg hover:bg-slate-800 text-cyan-400 hover:text-cyan-300 transition"
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
                  </button>

                  <button
                    onClick={() => {
                      if (videoRef.current) videoRef.current.currentTime = Math.max(0, currentTime - 10);
                    }}
                    title="Rewind 10s"
                    className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <div className="font-mono text-slate-400 text-xs">
                    <span className="text-white">{formatSeconds(currentTime)}</span> / {formatSeconds(duration)}
                  </div>

                  <button
                    onClick={() => {
                      setIsMuted(!isMuted);
                      if (videoRef.current) videoRef.current.muted = !isMuted;
                    }}
                    className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 bg-slate-800 px-2 py-0.5 rounded text-[11px] font-mono">
                    {[0.75, 1, 1.25, 1.5, 2].map(speed => (
                      <button
                        key={speed}
                        onClick={() => handleSpeedChange(speed)}
                        className={`px-1 py-0.5 rounded transition ${
                          playbackSpeed === speed ? 'text-cyan-400 font-bold bg-slate-900' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {speed}x
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={toggleFullscreen}
                    className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
                  >
                    {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </>
          ) : isProtectedPendingStream ? (
            /* Course-Isolated Lecture Studio Toolbar */
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-400/30 text-[11px]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Protected Interactive Studio (Course Isolated)
                </span>
                <span className="text-slate-400 font-mono text-[11px]">
                  Est. Duration: {formatSeconds(lesson.durationSeconds)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onCompleteVideo(checkpointPoints)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition inline-flex items-center gap-1.5 shadow-xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Mark Lecture Completed
                </button>
              </div>
            </div>
          ) : (
            /* Embedded Google Drive / Single-File Stream Actions Toolbar with Interactive Study-Sync Timeline */
            <div className="space-y-2 text-xs">
              <div className="relative flex items-center">
                <input
                  type="range"
                  min="0"
                  max={duration || 100}
                  value={currentTime}
                  onChange={(e) => setCurrentTime(parseFloat(e.target.value))}
                  aria-label="Study Sync & Checkpoint Timeline"
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-400 focus:outline-hidden"
                />
                {lesson.checkpoints.map((cp) => {
                  const pct = duration > 0 ? (cp.timestampSeconds / duration) * 100 : 0;
                  const done = finishedCheckpoints.has(cp.id);
                  return (
                    <button
                      type="button"
                      key={cp.id}
                      onClick={() => {
                        setDriveSyncActive(false);
                        setActiveCheckpoint(cp);
                        setSelectedOption(null);
                        setCheckpointSubmitted(false);
                      }}
                      title={`${cp.title} (${formatSeconds(cp.timestampSeconds)})`}
                      style={{ left: `${Math.min(98, Math.max(2, pct))}%` }}
                      className={`absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-slate-900 shadow-xs transition cursor-pointer ${
                        done ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'
                      }`}
                    />
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDriveSyncActive(prev => !prev)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-400 transition"
                    title={driveSyncActive ? 'Pause Study-Sync Checkpoints Timer' : 'Resume Study-Sync Checkpoints Timer'}
                  >
                    {driveSyncActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  </button>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-500/20 text-blue-300 font-semibold border border-blue-400/30 text-[11px]">
                    <Sparkles className="w-3.5 h-3.5" />
                    {isDriveVideo ? 'Google Drive Embedded Classroom Stream' : 'Isolated Lecture Stream'}
                  </span>
                  <span className="text-slate-400 font-mono text-[11px]">
                    {formatSeconds(currentTime)} / {formatSeconds(duration || lesson.durationSeconds)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {lesson.checkpoints.length > 0 && (
                    <button
                      onClick={() => {
                        setDriveSyncActive(false);
                        const nextCp = lesson.checkpoints.find(c => !finishedCheckpoints.has(c.id)) || lesson.checkpoints[0];
                        setActiveCheckpoint(nextCp);
                        setSelectedOption(null);
                        setCheckpointSubmitted(false);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 font-semibold text-xs transition inline-flex items-center gap-1.5"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      Quiz Checkpoint ({finishedCheckpoints.size}/{lesson.checkpoints.length})
                    </button>
                  )}
                  <button
                    onClick={() => onCompleteVideo(checkpointPoints)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition inline-flex items-center gap-1.5 shadow-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Mark Lecture Completed
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Sidebar: Chapters, Checkpoints, Transcript */}
      <div className="w-full lg:w-96 bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-800 flex flex-col h-auto lg:h-[600px] select-none">
        {/* Lesson Title Header */}
        <div className="p-4 border-b border-slate-800">
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-bold text-[10px] uppercase tracking-wider">
              Module {lesson.moduleId}
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              {lesson.language}
            </span>
          </div>
          <h2 className="text-sm font-bold text-white leading-snug">
            {lesson.title}
          </h2>
          <div className="text-[11px] text-slate-400 mt-1 line-clamp-1">
            Source: <span className="text-slate-300 font-medium">{lesson.sourceAttribution}</span>
          </div>
        </div>

        {/* Sidebar Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/40 text-xs">
          <button
            onClick={() => setSideTab('chapters')}
            className={`flex-1 py-2 text-center font-medium border-b-2 transition flex items-center justify-center gap-1 ${
              sideTab === 'chapters' ? 'border-cyan-400 text-cyan-300' : 'border-transparent text-slate-400'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Plan</span>
          </button>
          <button
            onClick={() => setSideTab('checkpoints')}
            className={`flex-1 py-2 text-center font-medium border-b-2 transition flex items-center justify-center gap-1 ${
              sideTab === 'checkpoints' ? 'border-amber-400 text-amber-300' : 'border-transparent text-slate-400'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Checks ({finishedCheckpoints.size}/{lesson.checkpoints.length})</span>
          </button>
          <button
            onClick={() => setSideTab('transcript')}
            className={`flex-1 py-2 text-center font-medium border-b-2 transition flex items-center justify-center gap-1 ${
              sideTab === 'transcript' ? 'border-cyan-400 text-cyan-300' : 'border-transparent text-slate-400'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Script</span>
          </button>
          <button
            onClick={() => setSideTab('notes')}
            className={`flex-1 py-2 text-center font-medium border-b-2 transition flex items-center justify-center gap-1 ${
              sideTab === 'notes' ? 'border-indigo-400 text-indigo-300' : 'border-transparent text-slate-400'
            }`}
          >
            <StickyNote className="w-3.5 h-3.5" />
            <span>Notes</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
          {sideTab === 'chapters' && (
            <div className="space-y-1.5">
              {lesson.chapters.map((chap, i) => (
                <div
                  key={i}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-800/40 border border-slate-700/60 text-left transition"
                >
                  <span className="font-medium text-slate-200">{chap.title}</span>
                  <span className="font-mono text-[10px] text-cyan-400">
                    {formatSeconds(chap.timestampSeconds)}
                  </span>
                </div>
              ))}

              <div className="mt-4 p-3 rounded-xl bg-blue-950/30 border border-blue-800/40 text-[11px] text-blue-200 space-y-1">
                <span className="font-semibold block text-blue-300">Learning Objectives:</span>
                <ul className="list-disc pl-4 space-y-0.5 text-slate-300">
                  {lesson.learningObjectives.map((obj, idx) => (
                    <li key={idx}>{obj}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {sideTab === 'checkpoints' && (
            <div className="space-y-2">
              {lesson.checkpoints.map((cp, idx) => {
                const isFinished = finishedCheckpoints.has(cp.id);
                return (
                  <div
                    key={cp.id}
                    className={`p-3 rounded-xl border transition ${
                      isFinished
                        ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200'
                        : 'bg-slate-800/40 border-slate-700/60 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-[11px] text-slate-300">
                        Checkpoint {idx + 1}: {cp.title}
                      </span>
                      <span className="font-mono text-[10px] text-cyan-400">
                        {formatSeconds(cp.timestampSeconds)}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed mb-2">
                      {cp.question}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-500">+{cp.points} pts</span>
                      {isFinished ? (
                        <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Completed
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            setActiveCheckpoint(cp);
                            setSelectedOption(null);
                            setCheckpointSubmitted(false);
                          }}
                          className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 font-semibold text-[11px] transition border border-amber-500/40"
                        >
                          Answer Question
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {sideTab === 'transcript' && (
            <div className="text-slate-300 leading-relaxed text-xs whitespace-pre-wrap font-sans space-y-2">
              {lesson.transcript ? (
                <p className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                  {lesson.transcript}
                </p>
              ) : (
                <p className="text-slate-500 italic">No transcript available for this lecture.</p>
              )}
            </div>
          )}

          {sideTab === 'notes' && (
            <div className="space-y-4">
              {/* Add Bookmark Action */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-[11px] text-slate-300 flex items-center gap-1.5">
                  <Bookmark className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Pin current timestamp: <strong className="font-mono text-cyan-400">{formatSeconds(currentTime)}</strong></span>
                </span>
                <button
                  onClick={handleAddBookmark}
                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-[11px] rounded-lg transition"
                >
                  + Add Pin
                </button>
              </div>

              {/* Bookmarks List */}
              {bookmarks.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Bookmarked Positions</span>
                  <div className="flex flex-wrap gap-1.5">
                    {bookmarks.map((sec) => (
                      <div
                        key={sec}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-xs"
                      >
                        <button
                          onClick={() => {
                            if (videoRef.current && !isDriveVideo) {
                              videoRef.current.currentTime = sec;
                            }
                          }}
                          className="font-mono text-cyan-300 hover:underline"
                        >
                          {formatSeconds(sec)}
                        </button>
                        <button
                          onClick={() => handleRemoveBookmark(sec)}
                          className="text-slate-500 hover:text-rose-400 transition ml-1"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Student Personal Notes Editor */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">My Personal Lesson Notes</span>
                  {notesSavedAlert && (
                    <span className="text-[10px] text-emerald-400 font-bold animate-in fade-in">✓ Notes saved</span>
                  )}
                </div>
                <textarea
                  value={studentNotes}
                  onChange={(e) => setStudentNotes(e.target.value)}
                  placeholder="Record insights, commands, questions, or key takeaways for this lecture..."
                  rows={8}
                  className="w-full p-3 bg-slate-950/80 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-hidden focus:border-indigo-500 transition leading-relaxed resize-none"
                />
                <button
                  onClick={handleSaveNotes}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-md shadow-indigo-500/20"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Personal Notes</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
