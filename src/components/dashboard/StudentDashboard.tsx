import React, { useMemo } from 'react';
import type { UserProgressState } from '../../types/user';
import type { UserProfile } from '../../types/auth';
import { allModules } from '../../data/modulesData';
import { allLabs } from '../../data/labsData';
import { courseService } from '../../services/courseService';
import { certificateService } from '../../services/certificateService';
import {
  Award,
  BookOpen,
  FlaskConical,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Zap,
  Video,
  FileText,
  Compass,
  GraduationCap,
  PlayCircle,
  Download
} from 'lucide-react';

interface StudentDashboardProps {
  progress: UserProgressState;
  currentUser?: UserProfile | null;
  activeCourseId?: string;
  deviceCount?: number;
  cableCount?: number;
  onOpenModule: (moduleId: number) => void;
  onOpenLab: (labId: number) => void;
  onStartFinalExam: () => void;
  onViewCertificate?: () => void;
  onOpenSimulator: () => void;
  onOpenVideos?: () => void;
  onOpenResources?: () => void;
  onSelectCourse?: (courseId: string) => void;
  onOpenCatalog?: () => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  progress,
  currentUser,
  activeCourseId = 'course-net-01',
  deviceCount = 0,
  cableCount = 0,
  onOpenModule,
  onOpenLab,
  onStartFinalExam,
  onViewCertificate,
  onOpenSimulator,
  onOpenVideos,
  onOpenResources,
  onSelectCourse,
  onOpenCatalog
}) => {
  const userId = currentUser ? currentUser.id : 'guest-student';

  // Multi-Course enrollments
  const allCourses = useMemo(() => courseService.getAllCourses(), []);
  const enrollments = useMemo(() => courseService.getUserEnrollments(userId), [userId, allCourses]);

  const enrolledCourseList = useMemo(() => {
    return enrollments.map(enr => {
      const course = allCourses.find(c => c.id === enr.courseId);
      return {
        enrollment: enr,
        course
      };
    }).filter(item => item.course !== undefined);
  }, [enrollments, allCourses]);

  const activeCourse = useMemo(() => {
    return allCourses.find(c => c.id === activeCourseId) || allCourses[0];
  }, [allCourses, activeCourseId]);

  // Calculations for Networking Basics course
  const completedModulesCount = Object.values(progress.moduleProgress).filter(m => m.quizPassed).length;
  const completedLabsCount = Object.values(progress.labProgress).filter(l => l.completed).length;

  const totalCourseItems = allModules.length + allLabs.length + 1; // +1 for final exam
  const totalCompletedItems = completedModulesCount + completedLabsCount + (progress.finalExam?.passed ? 1 : 0);
  const overallPercentage = Math.round((totalCompletedItems / totalCourseItems) * 100);

  const defaultBadges = [
    { id: 'b1', name: 'First Packet', description: 'Placed your first network device and cable link', icon: '⚡', earned: completedLabsCount >= 1 || cableCount >= 1 || deviceCount >= 2 },
    { id: 'b2', name: 'Ethernet Specialist', description: 'Mastered Layer 2 framing and switch MAC learning', icon: '🔌', earned: completedModulesCount >= 7 },
    { id: 'b3', name: 'Subnet Navigator', description: 'Calculated IPv4 network IDs and default gateways', icon: '🌐', earned: completedModulesCount >= 9 },
    { id: 'b4', name: 'Wireless Pioneer', description: 'Secured a SOHO wireless network with WPA2/WPA3', icon: '📶', earned: completedLabsCount >= 10 },
    { id: 'b5', name: 'Packet Detective', description: 'Diagnosed and resolved multi-subnet routing faults', icon: '🔍', earned: completedLabsCount >= 13 },
    { id: 'b6', name: 'Certified Graduate', description: 'Passed the Elohim Academy Comprehensive Final Exam', icon: '🎓', earned: !!progress.finalExam?.passed }
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-6 sm:p-8 space-y-8 text-slate-800 dark:text-slate-100 transition-colors">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950/50 text-white border border-slate-800 p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-3xl relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Elohim Academy Learning Management System
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
            Welcome back, {currentUser ? currentUser.fullName : progress.studentName}
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            {activeCourse ? activeCourse.title : 'From Zero to Practical Networking. Master foundational protocols, build virtual topologies, and gain real hands-on technical competencies.'}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => onOpenModule(progress.currentModuleId || 1)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition shadow-lg shadow-cyan-500/20"
            >
              <BookOpen className="w-4 h-4" />
              <span>Continue Learning (Module {progress.currentModuleId || 1})</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {onOpenVideos && (
              <button
                onClick={onOpenVideos}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-400/30 font-semibold text-xs transition"
              >
                <Video className="w-4 h-4 text-indigo-300" />
                <span>Interactive Video Player</span>
              </button>
            )}

            <button
              onClick={onOpenSimulator}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-cyan-300 border border-slate-700 font-semibold text-xs transition"
            >
              <Zap className="w-4 h-4 text-cyan-400" />
              <span>Simulator</span>
            </button>

            {onOpenCatalog && (
              <button
                onClick={onOpenCatalog}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition"
              >
                <Compass className="w-4 h-4 text-cyan-400" />
                <span>Browse All Courses</span>
              </button>
            )}

            {onOpenResources && (
              <button
                onClick={onOpenResources}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700 font-semibold text-xs transition"
              >
                <FileText className="w-4 h-4 text-slate-400" />
                <span>Resource Library</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Multi-Course Enrolled Cohort Carousel / Switcher */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-cyan-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              My Enrolled Courses ({enrolledCourseList.length})
            </h2>
          </div>
          {onOpenCatalog && (
            <button
              onClick={onOpenCatalog}
              className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1"
            >
              <span>Explore Course Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {enrolledCourseList.map(({ course, enrollment }) => {
            if (!course) return null;
            const isActive = course.id === activeCourseId;
            const totalCourseLessons = course.modules.reduce((sum, m) => sum + m.lessons.length, 0);

            return (
              <div
                key={course.id}
                className={`p-5 rounded-2xl border transition duration-200 flex flex-col justify-between space-y-4 ${
                  isActive
                    ? 'bg-slate-900 border-cyan-500/50 shadow-md ring-1 ring-cyan-500/30'
                    : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                      {course.category}
                    </span>
                    {isActive && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500 text-slate-950 flex items-center gap-1">
                        Active Course
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2">
                    {course.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {course.subtitle || course.description}
                  </p>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                  <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Progress: {enrollment.progressPercentage}%</span>
                    <span>{course.modules.length} Mods • {totalCourseLessons} Lessons</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-cyan-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${enrollment.progressPercentage}%` }}
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    {onSelectCourse && !isActive && (
                      <button
                        onClick={() => onSelectCourse(course.id)}
                        className="flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition"
                      >
                        Switch to Course
                      </button>
                    )}
                    <button
                      onClick={() => {
                        if (onSelectCourse && !isActive) onSelectCourse(course.id);
                        if (course.id === 'course-cyber-net-02' && onOpenVideos) {
                          onOpenVideos();
                        } else {
                          onOpenModule(progress.currentModuleId || 1);
                        }
                      }}
                      className="flex-1 py-1.5 px-3 rounded-lg text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition flex items-center justify-center gap-1"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>{isActive ? 'Continue' : 'Open Course'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Progress Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Course Progress */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Overall Progress</span>
            <TrendingUp className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
          </div>
          <div className="my-2">
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">{overallPercentage}%</div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full mt-2 overflow-hidden">
              <div
                className="bg-blue-600 dark:bg-cyan-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${overallPercentage}%` }}
              />
            </div>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {totalCompletedItems} of {totalCourseItems} milestones finished
          </div>
        </div>

        {/* Modules */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Curriculum Modules</span>
            <BookOpen className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
          </div>
          <div className="my-2">
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
              {completedModulesCount} <span className="text-lg text-slate-400 font-normal">/ {allModules.length}</span>
            </div>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            ~22 Hours total learning scope
          </div>
        </div>

        {/* Practical Labs */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Practical Labs</span>
            <FlaskConical className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          </div>
          <div className="my-2">
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
              {completedLabsCount} <span className="text-lg text-slate-400 font-normal">/ {allLabs.length}</span>
            </div>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Guided hands-on simulator challenges
          </div>
        </div>

        {/* Final Exam Status */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Final Certification</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="my-2">
            {progress.finalExam?.passed ? (
              <div className="text-emerald-600 dark:text-emerald-400 font-bold text-lg flex items-center gap-1.5">
                <CheckCircle2 className="w-5 h-5" />
                <span>Passed ({progress.finalExam.percentage}%)</span>
              </div>
            ) : (
              <div className="text-slate-700 dark:text-slate-300 font-semibold text-sm">
                Ready for Assessment
              </div>
            )}
          </div>
          <div>
            {progress.finalExam?.passed && onViewCertificate ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={onViewCertificate}
                  className="text-xs text-blue-600 dark:text-cyan-400 hover:underline font-semibold"
                >
                  View Credential
                </button>
                <button
                  onClick={() => {
                    const certId = progress.finalExam?.certificateId || 'EA-NET-2026-0001';
                    const cert = certificateService.getCertificate(certId) || certificateService.issueCertificate({
                      studentId: currentUser?.studentId || 'EA-STD-1001',
                      studentName: currentUser?.fullName || progress.finalExam?.studentName || 'Student',
                      score: progress.finalExam?.percentage || 90
                    });
                    certificateService.downloadCertificateImage(cert);
                  }}
                  className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline font-semibold flex items-center gap-1"
                >
                  <Download className="w-3 h-3" />
                  <span>Download (.PNG)</span>
                </button>
              </div>
            ) : (
              <button
                onClick={onStartFinalExam}
                className="text-xs text-blue-600 dark:text-cyan-400 hover:underline font-semibold flex items-center gap-1"
              >
                <span>Launch Exam</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Achievement Badges Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Skill Achievement Badges
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {defaultBadges.filter(b => b.earned).length} of {defaultBadges.length} Earned
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          {defaultBadges.map((badge) => (
            <div
              key={badge.id}
              className={`p-4 rounded-xl border flex flex-col items-center text-center transition ${
                badge.earned
                  ? 'bg-white dark:bg-slate-900/90 border-blue-200 dark:border-cyan-500/40 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'bg-slate-100/50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800/80 text-slate-400 opacity-60'
              }`}
            >
              <div className="text-2xl mb-2">{badge.icon}</div>
              <div className="text-xs font-bold leading-tight mb-1 truncate max-w-full">
                {badge.name}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                {badge.description}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Launch Modules & Labs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Next Modules to complete */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Recommended Modules</h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">Modules 1–17</span>
          </div>

          <div className="space-y-2">
            {allModules.slice(0, 5).map(m => {
              const isPassed = progress.moduleProgress[m.id]?.quizPassed;
              return (
                <div
                  key={m.id}
                  onClick={() => onOpenModule(m.id)}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-950 border border-slate-200 dark:border-slate-800/80 hover:border-blue-500/40 dark:hover:border-cyan-500/40 flex items-center justify-between cursor-pointer transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 text-blue-600 dark:text-cyan-400 text-xs font-bold font-mono flex items-center justify-center border border-slate-300 dark:border-slate-700">
                      {m.id}
                    </span>
                    <div>
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">{m.title}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">{m.category} • {m.durationHours}h</div>
                    </div>
                  </div>
                  {isPassed ? (
                    <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">Passed</span>
                  ) : (
                    <span className="text-[11px] text-blue-600 dark:text-cyan-400 font-medium">Start</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Guided Labs quick launch */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Guided Practical Labs</h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">13 Guided Labs</span>
          </div>

          <div className="space-y-2">
            {allLabs.slice(0, 5).map(l => {
              const isCompleted = progress.labProgress[l.id]?.completed;
              return (
                <div
                  key={l.id}
                  onClick={() => onOpenLab(l.id)}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-950 border border-slate-200 dark:border-slate-800/80 hover:border-purple-500/40 flex items-center justify-between cursor-pointer transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 text-purple-600 dark:text-purple-400 text-xs font-bold font-mono flex items-center justify-center border border-slate-300 dark:border-slate-700">
                      {l.id}
                    </span>
                    <div>
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">{l.title}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">{l.difficulty} • {l.estimatedMinutes} mins</div>
                    </div>
                  </div>
                  {isCompleted ? (
                    <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">Completed</span>
                  ) : (
                    <span className="text-[11px] text-blue-600 dark:text-cyan-400 font-medium">Launch</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
