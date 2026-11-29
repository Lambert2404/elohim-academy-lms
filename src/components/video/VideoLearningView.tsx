import React, { useState } from 'react';
import { Play, CheckCircle2, ArrowLeft, Video, Layers } from 'lucide-react';
import { allVideoLessons } from '../../data/videoLessonsData';
import type { VideoLesson } from '../../types/video';
import { InteractiveVideoPlayer } from './InteractiveVideoPlayer';
import { progressService } from '../../services/progressService';
import type { UserProfile } from '../../types/auth';

interface VideoLearningViewProps {
  currentUser?: UserProfile | null;
  onNavigateToModule?: (moduleId: number) => void;
}

export const VideoLearningView: React.FC<VideoLearningViewProps> = ({
  currentUser
}) => {
  const [activeVideo, setActiveVideo] = useState<VideoLesson | null>(null);

  const studentProgress = currentUser ? progressService.getProgress(currentUser.id) : null;

  const handleSelectVideo = (video: VideoLesson) => {
    setActiveVideo(video);
    if (currentUser) {
      progressService.updateLastPosition(currentUser.id, video.moduleId, 0, video.id);
    }
  };

  const handleSavePosition = (pos: number, completedCheckpoints: string[]) => {
    if (!currentUser || !activeVideo) return;
    progressService.saveVideoPosition(currentUser.id, activeVideo.id, pos, completedCheckpoints);
  };

  const handleCompleteVideo = (score: number) => {
    if (!currentUser || !activeVideo) return;
    progressService.markVideoCompleted(currentUser.id, activeVideo.id, score);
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
          <button
            onClick={() => setActiveVideo(null)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors bg-white dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Video Course Library
          </button>

          <InteractiveVideoPlayer
            lesson={activeVideo}
            savedPosition={studentProgress?.videoProgress[activeVideo.id]?.lastPositionSeconds || 0}
            completedCheckpoints={studentProgress?.videoProgress[activeVideo.id]?.completedCheckpoints || []}
            onSavePosition={handleSavePosition}
            onCompleteVideo={handleCompleteVideo}
          />
        </div>
      ) : (
        <>
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 rounded-2xl p-8 text-white relative overflow-hidden shadow-lg border border-slate-800">
            <div className="max-w-2xl relative z-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 mb-3">
                <Video className="w-3.5 h-3.5" />
                Interactive Video Lecture Series
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight">Interactive Networking Video Studio</h1>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                Learn core networking concepts visually with timeline-based checkpoints. Videos pause automatically at key timestamps to test your comprehension with interactive questions.
              </p>
            </div>
          </div>

          {/* Videos Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allVideoLessons.map((video) => {
              const videoState = studentProgress?.videoProgress[video.id];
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
                          Module {video.moduleId}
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
        </>
      )}
    </div>
  );
};
