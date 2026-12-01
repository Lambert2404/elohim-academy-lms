import React, { useState, useMemo } from 'react';
import type { UserProgressState } from '../../types/user';
import type { UserProfile } from '../../types/auth';
import { allModules } from '../../data/modulesData';
import { allLabs } from '../../data/labsData';
import { courseService } from '../../services/courseService';
import { progressService } from '../../services/progressService';
import { paymentService } from '../../services/paymentService';
import { useTranslation } from '../../i18n/LanguageContext';
import {
  LayoutDashboard,
  BookOpen,
  FlaskConical,
  Network,
  Award,
  CheckCircle2,
  LogIn,
  Compass,
  ChevronDown,
  ChevronRight,
  Video,
  FileText,
  ShieldCheck,
  Lock,
  ArrowLeft,
  GraduationCap,
  Home,
  ShieldAlert,
  Wrench,
  Code2
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';

export type NavView =
  | 'home'
  | 'dashboard'
  | 'catalog'
  | 'network-labs'
  | 'cyber-labs'
  | 'tools-hub'
  | 'playground'
  | 'module'
  | 'lab'
  | 'simulator'
  | 'exam'
  | 'videos'
  | 'resources'
  | 'admin'
  | 'verify';

interface SidebarProps {
  currentView: NavView;
  selectedModuleId: number;
  selectedLabId: number;
  progress: UserProgressState;
  currentUser: UserProfile | null;
  activeCourseId?: string;
  onSelectCourse?: (courseId: string, startLesson?: boolean) => void;
  onNavigate: (view: NavView, id?: number) => void;
  onOpenAuth: () => void;
  onOpenProfile: () => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  selectedModuleId,
  selectedLabId,
  progress,
  currentUser,
  activeCourseId = 'course-net-01',
  onSelectCourse,
  onNavigate,
  onOpenAuth,
  onOpenProfile,
  isOpenMobile = false,
  onCloseMobile
}) => {
  const { t } = useTranslation();
  const [modulesExpanded, setModulesExpanded] = useState(true);
  const [labsExpanded, setLabsExpanded] = useState(false);
  const [isCourseSelectorOpen, setIsCourseSelectorOpen] = useState(false);

  const userId = currentUser ? currentUser.id : 'guest-student';

  const allCourses = courseService.getAllCourses();
  const activeCourse = useMemo(() => {
    return allCourses.find(c => c.id === activeCourseId) || allCourses[0];
  }, [allCourses, activeCourseId]);

  const activeCourseState = useMemo(() => {
    return progressService.getCourseState(userId, activeCourseId);
  }, [userId, activeCourseId, progress]);

  const enrolledCourses = useMemo(() => {
    const list = courseService.ensureDefaultEnrollments(userId);
    return list
      .map(enr => allCourses.find(c => c.id === enr.courseId))
      .filter((c): c is NonNullable<typeof c> =>
        Boolean(c && c.status === 'published' && paymentService.hasCourseAccess(userId, c.id, c.accessType))
      );
  }, [userId, allCourses.length, currentView, activeCourseId]);

  // Is the student inside a specific course workspace? (NetAcad / Udemy style)
  const inCourseWorkspace = !['home', 'dashboard', 'catalog', 'verify', 'admin'].includes(currentView);

  const activeCourseFeatures = useMemo(() => {
    return activeCourse ? courseService.getCourseFeatures(activeCourse) : ['curriculum'];
  }, [activeCourse]);

  const activeCourseProgress = useMemo(() => {
    return activeCourse ? courseService.getCourseIsolatedProgress(userId, activeCourse.id, progress) : { percentage: 0 };
  }, [activeCourse, userId, progress]);

  const activeCourseVideos = useMemo(() => {
    return activeCourse ? courseService.getCourseVideos(activeCourse.id) : [];
  }, [activeCourse]);

  const handleNavClick = (view: NavView, id?: number) => {
    onNavigate(view, id);
    if (onCloseMobile) onCloseMobile();
  };

  const handleLaunchCourseFromPortal = (courseId: string) => {
    if (onSelectCourse) {
      onSelectCourse(courseId, true);
    } else if (courseId === 'course-cyber-net-02') {
      handleNavClick('videos');
    } else {
      handleNavClick('module', 1);
    }
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-slate-950 border-r border-slate-800 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header Brand */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div
            onClick={() => handleNavClick('home')}
            className="cursor-pointer group transition-opacity hover:opacity-90"
            title="Elohim Academy Home"
          >
            <BrandLogo size="sm" tone="dark" />
          </div>
        </div>

        {/* MODE A: COURSE WORKSPACE NAVIGATION (When inside a specific course) */}
        {inCourseWorkspace ? (
          <div className="flex-1 overflow-y-auto flex flex-col">
            {/* Top Workspace Exit Button */}
            <div className="p-3 border-b border-slate-800/80 bg-slate-900/40">
              <button
                onClick={() => handleNavClick('dashboard')}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-cyan-400 hover:text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 transition shadow-xs"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Exit to All Courses (Dashboard)</span>
              </button>

              {/* Course Title Card & Switcher */}
              <div className="mt-3 p-2.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    {activeCourse?.category}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-cyan-400">
                    {activeCourseProgress.percentage}% Done
                  </span>
                </div>
                <div className="text-xs font-bold text-white line-clamp-1">
                  {activeCourse?.title}
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-cyan-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${activeCourseProgress.percentage}%` }}
                  />
                </div>

                {/* Course Switcher Toggle */}
                {enrolledCourses.length > 1 && (
                  <button
                    onClick={() => setIsCourseSelectorOpen(!isCourseSelectorOpen)}
                    className="w-full pt-1 flex items-center justify-between text-[10px] text-slate-400 hover:text-slate-200"
                  >
                    <span>Switch Enrolled Course</span>
                    <ChevronDown className={`w-3 h-3 transition-transform ${isCourseSelectorOpen ? 'rotate-180' : ''}`} />
                  </button>
                )}

                {isCourseSelectorOpen && (
                  <div className="space-y-1 pt-1 border-t border-slate-800">
                    {enrolledCourses.map(c => {
                      if (!c) return null;
                      const isCurr = c.id === activeCourseId;
                      return (
                        <button
                          key={c.id}
                          onClick={() => {
                            if (onSelectCourse) onSelectCourse(c.id);
                            setIsCourseSelectorOpen(false);
                            if (c.id === 'course-cyber-net-02') {
                              handleNavClick('videos');
                            } else {
                              handleNavClick('module', 1);
                            }
                          }}
                          className={`w-full text-left p-1.5 rounded text-[11px] truncate flex items-center justify-between ${
                            isCurr ? 'text-cyan-400 font-bold bg-cyan-500/10' : 'text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          <span className="truncate pr-1">{c.title}</span>
                          {isCurr && <CheckCircle2 className="w-3 h-3 text-cyan-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Course-Isolated Navigation Links */}
            <div className="p-3 space-y-1 text-xs flex-1">
              {/* Feature 1: Video Classroom (if course has videos) */}
              {activeCourseFeatures.includes('videos') && (
                <button
                  onClick={() => handleNavClick('videos')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-medium transition ${
                    currentView === 'videos'
                      ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 font-semibold'
                      : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Video className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>Video Classroom ({activeCourseVideos.length || activeCourse?.videoCount || 0} Lectures)</span>
                  </div>
                </button>
              )}

              {/* Feature 2: TryHackMe Defense Labs (if course is cyber) */}
              {activeCourseFeatures.includes('thm_labs') && (
                <button
                  onClick={() => handleNavClick('lab', 1)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-medium transition ${
                    currentView === 'lab'
                      ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30 font-semibold'
                      : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <FlaskConical className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>TryHackMe Defense Labs</span>
                  </div>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-purple-900/60 text-purple-300 border border-purple-700/60">
                    KALI
                  </span>
                </button>
              )}

              {/* Feature 3: Network Topology Simulator (for Networking Basics) */}
              {activeCourseFeatures.includes('simulator') && (
                <button
                  onClick={() => handleNavClick('simulator')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition ${
                    currentView === 'simulator'
                      ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-semibold'
                      : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <Network className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>{t('nav_simulator')}</span>
                </button>
              )}

              {/* Feature 4: Guided Packet Tracer Labs (for Networking Basics) */}
              {activeCourseFeatures.includes('labs') && (
                <div className="pt-1">
                  <button
                    onClick={() => setLabsExpanded(!labsExpanded)}
                    className="w-full flex items-center justify-between px-3 py-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider hover:text-slate-200"
                  >
                    <div className="flex items-center gap-2">
                      <FlaskConical className="w-3.5 h-3.5 text-purple-400" />
                      <span>{t('nav_labs')} (13 Labs)</span>
                    </div>
                    {labsExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                  </button>

                  {labsExpanded && (
                    <div className="space-y-0.5 mt-1 pl-2 max-h-48 overflow-y-auto">
                      {allLabs.map((l) => {
                        const isSelected = currentView === 'lab' && selectedLabId === l.id;
                        const isDone = activeCourseState.labProgress[l.id]?.completed;

                        return (
                          <button
                            key={l.id}
                            onClick={() => handleNavClick('lab', l.id)}
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-xs transition ${
                              isSelected
                                ? 'bg-slate-800 text-purple-300 font-semibold border border-slate-700'
                                : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2 truncate">
                              <span className="font-mono text-[10px] text-slate-500 w-4">
                                {l.id.toString().padStart(2, '0')}
                              </span>
                              <span className="truncate">{l.title}</span>
                            </div>
                            {isDone && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Feature 5: Course Modules & Syllabus (Strictly for this Course!) */}
              <div className="pt-1">
                <button
                  onClick={() => setModulesExpanded(!modulesExpanded)}
                  className="w-full flex items-center justify-between px-3 py-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider hover:text-slate-200"
                >
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                    <span>
                      {activeCourseId === 'course-net-01'
                        ? `${t('nav_curriculum')} (17 ${t('course_modules_count')})`
                        : `${t('nav_curriculum')} (${activeCourse?.moduleCount ?? activeCourse?.modules?.length ?? 0} ${t('course_modules_count')})`}
                    </span>
                  </div>
                  {modulesExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                </button>

                {modulesExpanded && (
                  <div className="space-y-0.5 mt-1 pl-2 max-h-56 overflow-y-auto">
                    {activeCourseId === 'course-net-01' ? (
                      allModules.map((m) => {
                        const isSelected = currentView === 'module' && selectedModuleId === m.id;
                        const isPassed = activeCourseState.moduleProgress[m.id]?.quizPassed;

                        return (
                          <button
                            key={m.id}
                            onClick={() => handleNavClick('module', m.id)}
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-xs transition ${
                              isSelected
                                ? 'bg-slate-800 text-cyan-300 font-semibold border border-slate-700'
                                : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2 truncate">
                              <span className="font-mono text-[10px] text-slate-500 w-4">
                                {m.id.toString().padStart(2, '0')}
                              </span>
                              <span className="truncate">{m.title}</span>
                            </div>
                            {isPassed && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            )}
                          </button>
                        );
                      })
                    ) : (activeCourse?.modules || []).length > 0 ? (
                      (activeCourse?.modules || []).map((m, idx) => {
                        const modNum = typeof m.id === 'number' ? m.id : idx + 1;
                        const isSelected = currentView === 'module' && selectedModuleId === modNum;
                        const isPassed = activeCourseState.moduleProgress[modNum]?.quizPassed;
                        return (
                          <button
                            key={m.id}
                            onClick={() => handleNavClick('module', modNum)}
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-xs transition ${
                              isSelected
                                ? 'bg-slate-800 text-cyan-300 font-semibold border border-slate-700'
                                : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2 truncate">
                              <span className="font-mono text-[10px] text-slate-500 w-4">
                                {modNum.toString().padStart(2, '0')}
                              </span>
                              <span className="truncate">{m.title}</span>
                            </div>
                            {isPassed ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            ) : (
                              <span className="text-[10px] text-slate-500 shrink-0 font-mono">
                                {m.lessons.length}L
                              </span>
                            )}
                          </button>
                        );
                      })
                    ) : (
                      <div className="px-3 py-2 text-[11px] text-slate-500 italic font-mono">
                        Syllabus initializing...
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Feature 6: Course Learning Resources */}
              <button
                onClick={() => handleNavClick('resources')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition ${
                  currentView === 'resources'
                    ? 'bg-blue-500/10 text-blue-300 border border-blue-500/30 font-semibold'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                <span>{activeCourse.title.split('–')[0].trim()} Resources</span>
              </button>

              {/* Feature 7: Course Certification Exam */}
              <button
                onClick={() => handleNavClick('exam')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-medium transition ${
                  currentView === 'exam'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Award className="w-4 h-4 text-amber-400" />
                  <span>Certification Exam</span>
                </div>
                {activeCourseState.finalExam?.passed && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                )}
              </button>
            </div>
          </div>
        ) : (
          /* MODE B: GLOBAL LMS PORTAL NAVIGATION (Dashboard, Catalog, Registry) */
          <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs">
            {/* Primary Portal Navigation */}
            <div className="space-y-1">
              <button
                onClick={() => handleNavClick('home')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition ${
                  currentView === 'home'
                    ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-semibold'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Home className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Home</span>
              </button>

              <button
                onClick={() => handleNavClick('dashboard')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition ${
                  currentView === 'dashboard'
                    ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-semibold'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <LayoutDashboard className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>{t('nav_dashboard')}</span>
              </button>

              <button
                onClick={() => handleNavClick('catalog')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition ${
                  currentView === 'catalog'
                    ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-semibold'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Compass className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>{t('nav_catalog')}</span>
              </button>

              <div className="pt-3 pb-1 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Practice &amp; Resources
              </div>

              <button
                onClick={() => handleNavClick('network-labs')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition ${
                  currentView === 'network-labs'
                    ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-semibold'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                <Network className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Network Lab Center</span>
              </button>

              <button
                onClick={() => handleNavClick('cyber-labs')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition ${
                  currentView === 'cyber-labs'
                    ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 font-semibold'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                <ShieldAlert className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Cybersecurity Labs</span>
              </button>

              <button
                onClick={() => handleNavClick('playground')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition ${
                  currentView === 'playground'
                    ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 font-semibold'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                <Code2 className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>Code Playground</span>
              </button>

              <button
                onClick={() => handleNavClick('tools-hub')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition ${
                  currentView === 'tools-hub'
                    ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30 font-semibold'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                <Wrench className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Tools &amp; Resources</span>
              </button>

              <button
                onClick={() => handleNavClick('verify')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition ${
                  currentView === 'verify'
                    ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 font-semibold'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{t('nav_verify')}</span>
              </button>

              <button
                onClick={() => handleNavClick('admin')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium transition ${
                  currentView === 'admin'
                    ? 'bg-purple-500/10 text-purple-300 border border-purple-500/30 font-semibold'
                    : 'text-purple-300/80 hover:bg-slate-900 hover:text-purple-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Lock className="w-4 h-4 text-purple-400" />
                  <span>{t('nav_admin')}</span>
                </div>
                <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-900/60 text-purple-300 border border-purple-700/60">
                  STAFF
                </span>
              </button>
            </div>

            {/* My Enrolled Programs (Quick Launch) */}
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <div className="flex items-center justify-between px-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  My Enrolled Courses ({enrolledCourses.length})
                </span>
                <GraduationCap className="w-3.5 h-3.5 text-cyan-400" />
              </div>

              <div className="space-y-1.5">
                {enrolledCourses.map(c => {
                  if (!c) return null;
                  const isCurr = c.id === activeCourseId;
                  const p = courseService.getCourseIsolatedProgress(userId, c.id, progress);
                  return (
                    <button
                      key={c.id}
                      onClick={() => handleLaunchCourseFromPortal(c.id)}
                      className={`w-full text-left p-2.5 rounded-xl transition border flex flex-col gap-1.5 ${
                        isCurr
                          ? 'bg-slate-900 border-cyan-500/50 text-white'
                          : 'bg-slate-950 hover:bg-slate-900 border-slate-800 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-cyan-500/10 text-cyan-400">
                          {c.category}
                        </span>
                        <span className="text-[10px] font-mono text-cyan-400 font-bold">
                          {p.percentage}%
                        </span>
                      </div>
                      <div className="text-xs font-semibold truncate leading-tight">
                        {c.title}
                      </div>
                      <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                        <div
                          className="bg-cyan-500 h-full rounded-full transition-all duration-300"
                          style={{ width: `${p.percentage}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Sidebar Footer User Info */}
        <div className="p-3.5 border-t border-slate-800 bg-slate-950/80">
          {currentUser ? (
            <button
              onClick={onOpenProfile}
              className="w-full flex items-center gap-3 text-left p-1.5 rounded-lg hover:bg-slate-900 transition group"
            >
              <div className="w-8 h-8 rounded-lg bg-blue-600/30 border border-blue-400/30 flex items-center justify-center text-xs font-bold text-blue-300 group-hover:border-blue-400">
                {currentUser.fullName.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-slate-200 truncate group-hover:text-blue-300 transition-colors">
                  {currentUser.fullName}
                </div>
                <div className="text-[10px] text-slate-400 font-mono truncate">
                  {currentUser.studentId}
                </div>
              </div>
            </button>
          ) : (
            <button
              onClick={onOpenAuth}
              className="w-full py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 shadow-xs"
            >
              <LogIn className="w-3.5 h-3.5" />
              {t('btn_signin_register')}
            </button>
          )}
        </div>
      </aside>
    </>
  );
};
