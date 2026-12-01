import React, { useMemo } from 'react';
import type { UserProgressState } from '../../types/user';
import type { UserProfile } from '../../types/auth';
import { allModules } from '../../data/modulesData';
import { allLabs } from '../../data/labsData';
import { courseService } from '../../services/courseService';
import { certificateService } from '../../services/certificateService';
import { progressService } from '../../services/progressService';
import { paymentService } from '../../services/paymentService';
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
  Check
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
  onSelectCourse?: (courseId: string, startLesson?: boolean) => void;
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

  // Multi-Course enrollments (live read to reflect admin publications and payments immediately)
  const allCourses = courseService.getAllCourses();
  const enrollments = courseService.getUserEnrollments(userId);

  // Ensure enrolled course list with isolated per-course progress (never auto-enroll unpaid paid/restricted courses)
  const enrolledCourseList = useMemo(() => {
    let list = enrollments
      .map(enr => {
        const course = allCourses.find(c => c.id === enr.courseId);
        const hasAccess = course ? paymentService.hasCourseAccess(userId, course.id, course.accessType) : false;
        return {
          enrollment: enr,
          course,
          hasAccess,
          isolatedProgress: course ? courseService.getCourseIsolatedProgress(userId, course.id, progress) : {
            percentage: enr.progressPercentage,
            completedCount: enr.completedLessonIds.length,
            totalCount: 1,
            statusText: `${enr.progressPercentage}% Completed`
          }
        };
      })
      .filter(item => item.course !== undefined && item.course.status === 'published' && item.hasAccess);

    if (list.length === 0) {
      // Auto-populate ONLY with published FREE courses or explicitly granted courses
      const eligible = allCourses.filter(
        c => c.status === 'published' && paymentService.hasCourseAccess(userId, c.id, c.accessType)
      );
      list = eligible.map(c => {
        const enr = courseService.enrollStudent(userId, c.id);
        return {
          enrollment: enr,
          course: c,
          hasAccess: true,
          isolatedProgress: courseService.getCourseIsolatedProgress(userId, c.id, progress)
        };
      });
    }

    return list;
  }, [enrollments.length, allCourses.length, userId, progress]);

  const activeCourse = useMemo(() => {
    return allCourses.find(c => c.id === activeCourseId) || allCourses[0];
  }, [allCourses, activeCourseId]);

  const activeCourseState = useMemo(() => {
    return activeCourse ? progressService.getCourseState(userId, activeCourse.id) : progressService.getCourseState(userId, 'course-net-01');
  }, [activeCourse, userId, progress]);

  // Active course specific videos and features
  const activeCourseVideos = useMemo(() => {
    return activeCourse ? courseService.getCourseVideos(activeCourse.id) : [];
  }, [activeCourse]);

  const activeCourseFeatures = useMemo(() => {
    return activeCourse ? courseService.getCourseFeatures(activeCourse) : ['curriculum'];
  }, [activeCourse]);

  // Platform-wide aggregate stats
  const totalEnrolled = enrolledCourseList.length;
  const completedCoursesCount = enrolledCourseList.filter(item => item.isolatedProgress.percentage >= 100).length;
  const averageProgress = Math.round(
    enrolledCourseList.reduce((sum, item) => sum + item.isolatedProgress.percentage, 0) / Math.max(totalEnrolled, 1)
  );

  const issuedCertificates = certificateService.getStudentCertificates(currentUser?.studentId || 'EA-STD-1001');

  // Skill Badges (strictly reflecting real course-specific achievements)
  const netState = progressService.getCourseState(userId, 'course-net-01');
  const netCompletedMods = Object.values(netState.moduleProgress || {}).filter(m => m.quizPassed).length;
  const netCompletedLabs = Object.values(netState.labProgress || {}).filter(l => l.completed).length;
  const badges = [
    { id: 'b1', name: 'First Packet', description: 'Placed your first network device and link', icon: '⚡', earned: netCompletedLabs >= 1 || cableCount >= 1 || deviceCount >= 2 },
    { id: 'b2', name: 'Ethernet Specialist', description: 'Mastered Layer 2 framing and switch MAC learning', icon: '🔌', earned: netCompletedMods >= 7 },
    { id: 'b3', name: 'Subnet Navigator', description: 'Calculated IPv4 network IDs and default gateways', icon: '🌐', earned: netCompletedMods >= 9 },
    { id: 'b4', name: 'Cyber Defender', description: 'Completed Threat Analysis & Packet Inspections', icon: '🛡️', earned: enrolledCourseList.some(c => c.course?.id === 'course-cyber-net-02' && c.isolatedProgress.completedCount >= 5) },
    { id: 'b5', name: 'Packet Detective', description: 'Diagnosed and resolved multi-subnet routing faults', icon: '🔍', earned: netCompletedLabs >= 13 },
    { id: 'b6', name: 'Certified Graduate', description: 'Passed official comprehensive qualification', icon: '🎓', earned: issuedCertificates.length > 0 || completedCoursesCount >= 1 || !!activeCourseState.finalExam?.passed }
  ];

  const handleLaunchCourse = (courseId: string) => {
    if (onSelectCourse) {
      onSelectCourse(courseId, true);
      return;
    }
    const targetCourseState = progressService.getCourseState(userId, courseId);
    const targetCourse = allCourses.find(c => c.id === courseId);
    if (courseId === 'course-cyber-net-02' || (targetCourse && (targetCourse.videoCount || 0) > 0)) {
      if (onOpenVideos) onOpenVideos();
    } else {
      onOpenModule(targetCourseState.currentModuleId || 1);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-6 sm:p-8 space-y-8 text-slate-800 dark:text-slate-100 transition-colors">
      {/* Welcome & Portal Header */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/60 text-white border border-slate-800 p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-3xl relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Elohim Academy LMS • Practical Structured Learning</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
            Welcome back, {currentUser ? currentUser.fullName : progress.studentName}
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Your independent multi-course learning environment. Each enrolled course maintains its own dedicated curriculum, interactive practical labs, video classroom, and academic progression.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => handleLaunchCourse(activeCourse?.id || 'course-net-01')}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition shadow-lg shadow-cyan-500/20"
            >
              <PlayCircle className="w-4 h-4" />
              <span>Resume Active Course ({activeCourse?.title.split('–')[0].trim()})</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {onOpenCatalog && (
              <button
                onClick={onOpenCatalog}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition"
              >
                <Compass className="w-4 h-4 text-cyan-400" />
                <span>Browse Course Catalog</span>
              </button>
            )}

            {onOpenResources && (
              <button
                onClick={onOpenResources}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 font-semibold text-xs transition"
              >
                <FileText className="w-4 h-4 text-slate-400" />
                <span>Resource Library</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* High-Level Platform Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Enrolled Courses */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Enrolled Programs</span>
            <GraduationCap className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="my-2">
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
              {totalEnrolled}
            </div>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Independent curriculum workspaces
          </div>
        </div>

        {/* Average Progress */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Cohort Completion</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="my-2">
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">{averageProgress}%</div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${averageProgress}%` }}
              />
            </div>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Weighted across all active courses
          </div>
        </div>

        {/* Completed Courses */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Completed Courses</span>
            <CheckCircle2 className="w-4 h-4 text-blue-400" />
          </div>
          <div className="my-2">
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
              {completedCoursesCount} <span className="text-lg text-slate-400 font-normal">/ {totalEnrolled}</span>
            </div>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Fully certified academic completions
          </div>
        </div>

        {/* Certifications Issued */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Official Credentials</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          <div className="my-2">
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
              {issuedCertificates.length > 0 ? issuedCertificates.length : (activeCourseState.finalExam?.passed ? 1 : 0)}
            </div>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Publicly verifiable with cryptographic ID
          </div>
          <div className="pt-2 flex items-center justify-between text-xs">
            {activeCourseState.finalExam?.passed && onViewCertificate ? (
              <button
                onClick={onViewCertificate}
                className="text-cyan-400 hover:underline font-semibold"
              >
                View Credential
              </button>
            ) : (
              <button
                onClick={onStartFinalExam}
                className="text-cyan-400 hover:underline font-semibold flex items-center gap-1"
              >
                <span>Launch Exam</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* MY ENROLLED COURSES SECTION (Udemy / NetAcad Core Hub) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-500" />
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enrolledCourseList.map(({ course, isolatedProgress }) => {
            if (!course) return null;
            const isActive = course.id === activeCourseId;
            const features = courseService.getCourseFeatures(course);

            return (
              <div
                key={course.id}
                className={`rounded-2xl border transition duration-200 flex flex-col justify-between overflow-hidden shadow-sm ${
                  isActive
                    ? 'bg-white dark:bg-slate-900 border-cyan-500 shadow-lg ring-1 ring-cyan-500/30'
                    : 'bg-white dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Course Card Top Thumbnail */}
                <div className="relative h-44 bg-slate-950 overflow-hidden">
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="w-full h-full object-cover opacity-80 hover:opacity-100 transition duration-300"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-cyan-400 border border-cyan-500/30">
                      {course.category}
                    </span>
                    {course.accessType === 'paid' ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/90 text-slate-950">
                        Paid Access
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/90 text-slate-950">
                        Free
                      </span>
                    )}
                  </div>

                  {isActive && (
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-cyan-500 text-slate-950 text-[10px] font-bold flex items-center gap-1 shadow-md">
                      <Check className="w-3 h-3 stroke-[3]" />
                      Active Focus
                    </div>
                  )}

                  <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/80 text-white text-[10px] font-mono rounded">
                    {course.estimatedDuration}
                  </div>
                </div>

                {/* Course Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {course.subtitle || course.description}
                    </p>

                    {/* Feature Pills */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {features.map((feat) => {
                        const labels: Record<string, string> = {
                          curriculum: 'Syllabus Modules',
                          videos: 'Video Classroom',
                          simulator: 'Packet Simulator',
                          labs: '13 Guided Labs',
                          thm_labs: 'TryHackMe AttackBox',
                          resources: 'Resources',
                          exam: 'Certification'
                        };
                        return (
                          <span
                            key={feat}
                            className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                          >
                            {labels[feat] || feat}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Isolated Course Progress */}
                  <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 dark:text-slate-400 font-medium">
                        {isolatedProgress.statusText}
                      </span>
                      <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400">
                        {isolatedProgress.percentage}%
                      </span>
                    </div>

                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-cyan-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${isolatedProgress.percentage}%` }}
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={() => handleLaunchCourse(course.id)}
                        className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm ${
                          isActive
                            ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                            : 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-800 dark:hover:bg-slate-700'
                        }`}
                      >
                        <PlayCircle className="w-4 h-4" />
                        <span>{isActive ? 'Resume Workspace' : 'Launch Course Workspace'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ACTIVE COURSE HIGHLIGHTS & SYLLABUS DIRECTORY */}
      {activeCourse && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  Currently Active Workspace
                </span>
                <span className="text-xs text-slate-400">• {activeCourse.instructor?.name || 'Faculty'}</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                {activeCourse.title} — Syllabus & Interactive Features
              </h2>
            </div>

            <div className="flex items-center gap-2">
              {activeCourseFeatures.includes('videos') && onOpenVideos && (
                <button
                  onClick={onOpenVideos}
                  className="px-3.5 py-2 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Open Video Studio</span>
                </button>
              )}
              {activeCourseFeatures.includes('simulator') && (
                <button
                  onClick={onOpenSimulator}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Topology Simulator</span>
                </button>
              )}
            </div>
          </div>

          {/* Conditional Modules / Videos by Active Course */}
          {activeCourse.id === 'course-cyber-net-02' ? (
            /* Cybersecurity Videos & Checkpoints List */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Video className="w-4 h-4 text-indigo-400" />
                  <span>28 Video Lectures with Synchronized Interactive Checkpoints</span>
                </h3>
                <span className="text-xs text-slate-400">ZeroToMastery Curriculum</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {activeCourseVideos.slice(0, 6).map((vid) => {
                  const vState = progressService.getVideoProgress(userId, vid.id, activeCourse.id);
                  const isDone = vState?.isCompleted;
                  return (
                    <div
                      key={vid.id}
                      onClick={() => onOpenVideos && onOpenVideos()}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/40 cursor-pointer transition flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3 truncate">
                        <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                          <PlayCircle className="w-4 h-4" />
                        </div>
                        <div className="truncate">
                          <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                            {vid.title}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            Section {vid.moduleId} • {Math.round(vid.durationSeconds / 60)}m • {vid.checkpoints.length} Checkpoints
                          </div>
                        </div>
                      </div>
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <span className="text-[10px] text-indigo-400 font-semibold shrink-0">Play</span>
                      )}
                    </div>
                  );
                })}
              </div>

              {onOpenVideos && (
                <div className="text-center pt-2">
                  <button
                    onClick={onOpenVideos}
                    className="text-xs font-bold text-indigo-400 hover:underline"
                  >
                    View All 28 Video Lectures & Interactive Player →
                  </button>
                </div>
              )}
            </div>
              ) : (
            /* Networking Basics (Guided 4-Stage Learning Path) or Custom Course Modules */
            <div className="space-y-6">
              {activeCourse.id === 'course-net-01' && (
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                        Guided 4-Stage Learning Path
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        Progress sequentially from network fundamentals and OSI/TCP-IP models to IPv4 subnetting, LAN switching, security, and final troubleshooting.
                      </p>
                    </div>
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400 shrink-0">
                      {netCompletedMods}/17 Modules • {netCompletedLabs}/{allLabs.length} Labs
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {[
                      { stage: 'Stage 1', title: 'Foundations & Models', range: [1, 5], labHint: 'Labs 1–3' },
                      { stage: 'Stage 2', title: 'IPv4, Subnetting & Routing', range: [6, 10], labHint: 'Labs 4–7' },
                      { stage: 'Stage 3', title: 'LAN, Wireless & Services', range: [11, 14], labHint: 'Labs 8–10' },
                      { stage: 'Stage 4', title: 'Security & Diagnostics', range: [15, 17], labHint: 'Labs 11–13 & Exam' }
                    ].map((st) => {
                      const stageMods = allModules.filter((m) => m.id >= st.range[0] && m.id <= st.range[1]);
                      const passedInStage = stageMods.filter((m) => activeCourseState.moduleProgress[m.id]?.quizPassed).length;
                      const firstOpen = stageMods.find((m) => !activeCourseState.moduleProgress[m.id]?.quizPassed) || stageMods[0];
                      return (
                        <button
                          key={st.stage}
                          onClick={() => firstOpen && onOpenModule(firstOpen.id)}
                          className="text-left p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-cyan-500/50 transition space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                              {st.stage} • Modules {st.range[0]}–{st.range[1]}
                            </span>
                            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                              {passedInStage}/{stageMods.length}
                            </span>
                          </div>
                          <div className="text-xs font-bold text-slate-900 dark:text-white">{st.title}</div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">{st.labHint}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Modules List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-cyan-400" />
                    <span>Curriculum Modules</span>
                  </h3>
                  <span className="text-xs text-slate-400">
                    {activeCourse.id === 'course-net-01' ? '17 Modules' : `${activeCourse.modules?.length || 0} Modules`}
                  </span>
                </div>

                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {(activeCourse.id === 'course-net-01' ? allModules : activeCourse.modules || []).length === 0 ? (
                    <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-400">
                      Modules for this course are being published by the instructor.
                    </div>
                  ) : (
                    (activeCourse.id === 'course-net-01' ? allModules : activeCourse.modules || []).map((m: any, idx: number) => {
                      const modId = typeof m.id === 'number' ? m.id : idx + 1;
                      const isPassed = activeCourseState.moduleProgress[modId]?.quizPassed;
                      return (
                        <div
                          key={m.id}
                          onClick={() => onOpenModule(modId)}
                          className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-950 border border-slate-200 dark:border-slate-800/80 hover:border-cyan-500/40 flex items-center justify-between cursor-pointer transition"
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 text-cyan-400 text-xs font-bold font-mono flex items-center justify-center border border-slate-300 dark:border-slate-700">
                              {modId}
                            </span>
                            <div>
                              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">{m.title}</div>
                              <div className="text-[10px] text-slate-400">
                                {activeCourse.id === 'course-net-01' ? `${m.category || 'Architecture'} • ${m.durationHours || 2}h` : `${(m.lessons || []).length} Lessons`}
                              </div>
                            </div>
                          </div>
                          {isPassed ? (
                            <span className="text-[11px] text-emerald-400 font-medium">Passed</span>
                          ) : (
                            <span className="text-[11px] text-cyan-400 font-medium">Start</span>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right Panel: Strictly Course-Specific Features (NO Cross-Course Lab Bleeding) */}
              {activeCourse.id === 'course-net-01' ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <FlaskConical className="w-4 h-4 text-purple-400" />
                      <span>Hands-On Practical Labs</span>
                    </h3>
                    <span className="text-xs text-slate-400">Guided Network Simulator ({allLabs.length} Labs)</span>
                  </div>

                  <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                    {allLabs.map((l) => {
                      const isDone = activeCourseState.labProgress[l.id]?.completed;
                      return (
                        <div
                          key={l.id}
                          onClick={() => onOpenLab(l.id)}
                          className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-950 border border-slate-200 dark:border-slate-800/80 hover:border-purple-500/40 flex items-center justify-between cursor-pointer transition"
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 text-purple-400 text-xs font-bold font-mono flex items-center justify-center border border-slate-300 dark:border-slate-700">
                              {l.id}
                            </span>
                            <div>
                              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">{l.title}</div>
                              <div className="text-[10px] text-slate-400">{l.difficulty} • {l.estimatedMinutes} mins</div>
                            </div>
                          </div>
                          {isDone ? (
                            <span className="text-[11px] text-emerald-400 font-medium">Completed</span>
                          ) : (
                            <span className="text-[11px] text-purple-400 font-medium">Launch</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : activeCourseVideos.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Video className="w-4 h-4 text-indigo-400" />
                      <span>Course Video Classroom ({activeCourseVideos.length})</span>
                    </h3>
                    <span className="text-xs text-slate-400">Dedicated Course Stream</span>
                  </div>

                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {activeCourseVideos.slice(0, 6).map((vid) => {
                      const vState = progressService.getVideoProgress(userId, vid.id, activeCourse.id);
                      return (
                        <div
                          key={vid.id}
                          onClick={() => onOpenVideos && onOpenVideos()}
                          className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-950 border border-slate-200 dark:border-slate-800/80 hover:border-indigo-500/40 flex items-center justify-between cursor-pointer transition"
                        >
                          <div className="flex items-center gap-3 truncate">
                            <PlayCircle className="w-5 h-5 text-indigo-400 shrink-0" />
                            <div className="truncate">
                              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{vid.title}</div>
                              <div className="text-[10px] text-slate-400">Module {vid.moduleId} • {Math.round(vid.durationSeconds / 60)}m</div>
                            </div>
                          </div>
                          <span className="text-[11px] text-indigo-400 font-medium shrink-0">
                            {vState?.isCompleted ? 'Watched' : 'Play'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  {activeCourseFeatures.includes('thm_labs') && (
                    <button
                      onClick={() => onOpenLab(1)}
                      className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-purple-600/20 to-indigo-600/20 hover:from-purple-600/30 hover:to-indigo-600/30 border border-purple-500/40 text-purple-200 text-xs font-bold flex items-center justify-between transition"
                    >
                      <span className="flex items-center gap-2">
                        <FlaskConical className="w-4 h-4 text-purple-400" />
                        <span>Launch Course Cyber Range &amp; Practical Labs</span>
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-purple-900/60 text-purple-300 border border-purple-600/40">
                        ATTACKBOX
                      </span>
                    </button>
                  )}
                </div>
              ) : activeCourseFeatures.includes('thm_labs') ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <FlaskConical className="w-4 h-4 text-purple-400" />
                      <span>Course Practical Labs (TryHackMe Cyber Range)</span>
                    </h3>
                    <span className="text-xs text-purple-300 font-semibold">Course-Isolated</span>
                  </div>

                  <div className="space-y-2">
                    {[1, 2, 3].map((labNum) => (
                      <div
                        key={labNum}
                        onClick={() => onOpenLab(labNum)}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-950 border border-slate-200 dark:border-slate-800/80 hover:border-purple-500/40 flex items-center justify-between cursor-pointer transition"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full bg-purple-950 text-purple-300 text-xs font-bold font-mono flex items-center justify-center border border-purple-700/60">
                            {labNum}
                          </span>
                          <div>
                            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                              {activeCourse.title} — Cyber Range Lab #{labNum}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              Interactive Kali AttackBox • Wireshark Telemetry • Flag Verification
                            </div>
                          </div>
                        </div>
                        <span className="text-[11px] text-purple-400 font-semibold">Launch</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-emerald-400" />
                      <span>Course Outcomes & Standards</span>
                    </h3>
                    <span className="text-xs text-slate-400">{activeCourse.estimatedDuration}</span>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2.5">
                    {(activeCourse.learningOutcomes || []).length > 0 ? (
                      activeCourse.learningOutcomes.slice(0, 5).map((outcome, oIdx) => (
                        <div key={oIdx} className="flex items-start gap-2 text-xs text-slate-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{outcome}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400">
                        {activeCourse.description}
                      </p>
                    )}
                  </div>
                </div>
              )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SKILL ACHIEVEMENT BADGES */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Skill Achievement Badges
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {badges.filter(b => b.earned).length} of {badges.length} Earned
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`p-4 rounded-xl border flex flex-col items-center text-center transition ${
                badge.earned
                  ? 'bg-white dark:bg-slate-900/90 border-cyan-500/40 text-slate-900 dark:text-slate-100 shadow-xs'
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
    </div>
  );
};
