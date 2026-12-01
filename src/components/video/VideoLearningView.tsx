import React, { useState, useMemo, useEffect } from 'react';
import { Play, CheckCircle2, ArrowLeft, Video, Layers, BookOpen, ShieldCheck, Search } from 'lucide-react';
import type { VideoLesson } from '../../types/video';
import type { Course } from '../../types/course';
import { InteractiveVideoPlayer } from './InteractiveVideoPlayer';
import { progressService } from '../../services/progressService';
import { courseService } from '../../services/courseService';
import { megaCatalogService } from '../../services/megaCatalogService';
import type { UserProfile } from '../../types/auth';

interface VideoLearningViewProps {
  currentUser?: UserProfile | null;
  course: Course;
  onNavigateToModule?: (moduleId: number) => void;
  onBackToCourse?: () => void;
}

export const VideoLearningView: React.FC<VideoLearningViewProps> = ({
  currentUser,
  course,
  onNavigateToModule,
  onBackToCourse
}) => {
  const [activeVideo, setActiveVideo] = useState<VideoLesson | null>(null);
  const [selectedModuleFilter, setSelectedModuleFilter] = useState<number | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(24);
  const [catalogTick, setCatalogTick] = useState(0);

  useEffect(() => {
    setActiveVideo(null);
    setSelectedModuleFilter('all');
    setSearchQuery('');
    setVisibleLimit(24);
    if (course.id.startsWith('mega-') && !megaCatalogService.isCatalogLoaded()) {
      megaCatalogService.ensureCatalogLoaded().then(() => setCatalogTick(t => t + 1));
    }
  }, [course.id]);

  const userId = currentUser ? currentUser.id : 'guest-student';
  const videos = useMemo(() => courseService.getCourseVideos(course.id), [course.id, catalogTick]);
  const streamStats = useMemo(() => {
    const driveReady = videos.filter(v => (v.videoUrl || '').includes('drive.google.com') || (v.videoUrl || '').includes('mega.nz/embed/')).length;
    const cloudReady = videos.filter(v => Boolean(v.videoUrl) && !v.videoUrl.includes('mega.nz/folder')).length;
    return { driveReady, cloudReady };
  }, [videos]);
  const moduleIds = useMemo(() => Array.from(new Set(videos.map(v => v.moduleId))).sort((a, b) => a - b), [videos]);
  const filteredVideos = useMemo(() => {
    let list = selectedModuleFilter === 'all' ? videos : videos.filter(v => v.moduleId === selectedModuleFilter);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(v => v.title.toLowerCase().includes(q) || v.description.toLowerCase().includes(q));
    }
    return list;
  }, [videos, selectedModuleFilter, searchQuery]);
  const displayedVideos = filteredVideos.slice(0, visibleLimit);

  const handleSelectVideo = (video: VideoLesson) => {
    setActiveVideo(video);
    if (currentUser) {
      progressService.updateLastPosition(currentUser.id, video.moduleId, 0, video.id);
    }
  };

  const handleSavePosition = (pos: number, completedCheckpoints: string[]) => {
    if (!activeVideo) return;
    progressService.saveVideoPosition(userId, activeVideo.id, pos, completedCheckpoints, course.id);
  };

  const handleCompleteVideo = (score: number) => {
    if (!activeVideo) return;
    progressService.markVideoCompleted(userId, activeVideo.id, score, course.id);
    courseService.completeLesson(userId, course.id, activeVideo.id, activeVideo.moduleId);
  };

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins}m ${s > 0 ? `${s}s` : ''}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 animate-in fade-in">
      {activeVideo ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setActiveVideo(null)}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors bg-white dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 shadow-xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to {course.title.split('–')[0]} Lectures</span>
            </button>
            <span className="text-xs text-slate-400 font-mono">
              Course: <strong className="text-slate-200">{course.title}</strong>
            </span>
          </div>

          <InteractiveVideoPlayer
            lesson={activeVideo}
            savedPosition={progressService.getVideoProgress(userId, activeVideo.id, course.id)?.lastPositionSeconds || 0}
            completedCheckpoints={progressService.getVideoProgress(userId, activeVideo.id, course.id)?.completedCheckpoints || []}
            onSavePosition={handleSavePosition}
            onCompleteVideo={handleCompleteVideo}
          />
        </div>
      ) : (
        <>
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 rounded-2xl p-8 text-white relative overflow-hidden shadow-lg border border-slate-800">
            <div className="max-w-3xl relative z-10 space-y-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                  <Video className="w-3.5 h-3.5" />
                  <span>{course.category.toUpperCase()} VIDEO CLASSROOM</span>
                </span>
                {onBackToCourse && (
                  <button
                    onClick={onBackToCourse}
                    className="text-xs text-indigo-300 hover:text-white underline font-medium"
                  >
                    View Full Syllabus
                  </button>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {course.title} — Video Classroom
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                {course.subtitle || 'Learn core concepts visually with timeline-based checkpoints. Videos pause automatically at key timestamps to test your comprehension with interactive questions.'}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="text-xs text-slate-300 font-mono flex flex-wrap items-center gap-2.5">
                  <span>{videos.length} Interactive Video Lectures</span>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                    streamStats.cloudReady > 0
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                      : 'bg-cyan-500/15 text-cyan-200 border-cyan-400/30'
                  }`}>
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {streamStats.cloudReady > 0
                      ? `${streamStats.cloudReady}/${videos.length} Embedded Stream${streamStats.cloudReady > 1 ? 's' : ''} Active`
                      : 'Protected Course-Isolated Studio'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Module Section Filter & Search Bar */}
          {(moduleIds.length > 1 || videos.length > 6) && (
            <div className="flex items-center justify-between flex-wrap gap-3 bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setVisibleLimit(24);
                  }}
                  placeholder={`Search inside ${course.title}...`}
                  className="w-full bg-transparent text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none"
                />
              </div>
              {moduleIds.length > 1 && (
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-400" />
                  <select
                    value={selectedModuleFilter}
                    onChange={(e) => {
                      setSelectedModuleFilter(e.target.value === 'all' ? 'all' : Number(e.target.value));
                      setVisibleLimit(24);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-slate-100"
                  >
                    <option value="all">All Modules ({videos.length} Lectures)</option>
                    {moduleIds.map(mId => {
                      const modTitle = course.modules?.find(m => Number(m.id) === mId)?.title;
                      return (
                        <option key={mId} value={mId}>
                          {modTitle ? modTitle : `Module ${mId}`}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* Videos Grid or Empty State */}
          {videos.length === 0 ? (
            <div className="py-16 text-center bg-white dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 space-y-4 shadow-xs">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <BookOpen className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {course.id.startsWith('mega-') && !megaCatalogService.isCatalogLoaded()
                  ? 'Loading Course Video Classroom...'
                  : 'Reading & Hands-On Lab Curriculum'}
              </h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                {course.id.startsWith('mega-') && !megaCatalogService.isCatalogLoaded()
                  ? `Fetching extracted modules and video checkpoints for "${course.title}"...`
                  : `"${course.title}" is structured around interactive modules, visual architecture diagrams, and virtual practical labs rather than video stream lectures.`}
              </p>
              {onNavigateToModule && (
                <button
                  onClick={() => onNavigateToModule(1)}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition shadow-md"
                >
                  Open Course Curriculum
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayedVideos.map((video) => {
                const videoState = progressService.getVideoProgress(userId, video.id, course.id);
                const isCompleted = videoState?.isCompleted || false;
                const savedPos = videoState?.lastPositionSeconds || 0;
                const hasStarted = savedPos > 5;

                return (
                  <div
                    key={video.id}
                    className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between hover:border-blue-500/40 dark:hover:border-blue-500/40 transition-all hover:shadow-lg group"
                  >
                    {/* Thumbnail */}
                    <div className="relative aspect-video bg-slate-950 overflow-hidden">
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90 group-hover:opacity-100"
                      />
                      <div className="absolute inset-0 bg-slate-900/30 group-hover:bg-slate-900/10 transition-colors flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-blue-600/90 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                          <Play className="w-5 h-5 ml-0.5" />
                        </div>
                      </div>

                      <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/80 text-white text-[10px] font-mono font-medium rounded">
                        {formatDuration(video.durationSeconds)}
                      </div>

                      {isCompleted && (
                        <div className="absolute top-2 right-2 px-2 py-1 bg-emerald-600 text-white text-[10px] font-bold rounded-md flex items-center gap-1 shadow-sm">
                          <CheckCircle2 className="w-3 h-3" />
                          Completed
                        </div>
                      )}
                    </div>

                    {/* Body Content */}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 uppercase tracking-wider">
                            Section {video.moduleId}
                          </span>
                          <span className="text-[10px] text-slate-400 flex items-center gap-1">
                            <Layers className="w-3 h-3" />
                            {video.checkpoints.length} Checkpoints
                          </span>
                        </div>

                        <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {video.title}
                        </h3>

                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                          {video.description}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <div className="text-[11px] text-slate-400">
                          {hasStarted && !isCompleted ? (
                            <span className="text-amber-500 font-medium">In Progress ({Math.round((savedPos / video.durationSeconds) * 100)}%)</span>
                          ) : (
                            <span>{video.language} • {video.chapters.length} Chapters</span>
                          )}
                        </div>

                        <button
                          onClick={() => handleSelectVideo(video)}
                          className="py-1.5 px-3.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors flex items-center gap-1.5 shadow-xs"
                        >
                          <Play className="w-3.5 h-3.5" />
                          {hasStarted && !isCompleted ? 'Resume Video' : 'Watch & Learn'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {filteredVideos.length > visibleLimit && (
              <div className="text-center pt-4">
                <button
                  onClick={() => setVisibleLimit(v => v + 24)}
                  className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 font-bold text-xs border border-slate-700 transition"
                >
                  Load More Lectures ({filteredVideos.length - visibleLimit} remaining)
                </button>
              </div>
            )}
            </>
          )}
        </>
      )}
    </div>
  );
};
