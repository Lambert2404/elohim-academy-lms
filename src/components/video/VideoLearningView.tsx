import React, { useState, useMemo } from 'react';
import { Play, CheckCircle2, ArrowLeft, Video, Layers, BookOpen } from 'lucide-react';
import type { VideoLesson } from '../../types/video';
import type { Course } from '../../types/course';
import { InteractiveVideoPlayer } from './InteractiveVideoPlayer';
import { progressService } from '../../services/progressService';
import { courseService } from '../../services/courseService';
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

  const userId = currentUser ? currentUser.id : 'guest-student';
  const videos = useMemo(() => courseService.getCourseVideos(course.id), [course.id]);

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
              <div className="text-xs text-slate-400 font-mono pt-1">
                {videos.length} Interactive Video Lectures Available for this Course
              </div>
            </div>
          </div>

          {/* Videos Grid or Empty State */}
          {videos.length === 0 ? (
            <div className="py-16 text-center bg-white dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 space-y-4 shadow-xs">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <BookOpen className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Reading & Hands-On Lab Curriculum
              </h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                "{course.title}" is structured around interactive modules, visual architecture diagrams, and virtual practical labs rather than video stream lectures.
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.map((video) => {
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
          )}
        </>
      )}
    </div>
  );
};
