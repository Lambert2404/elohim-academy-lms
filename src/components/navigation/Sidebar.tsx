import React, { useState, useMemo } from 'react';
import { allModules } from '../../data/modulesData';
import { allLabs } from '../../data/labsData';
import { courseService } from '../../services/courseService';
import { useTranslation } from '../../i18n/LanguageContext';
import type { UserProgressState } from '../../types/user';
import type { UserProfile } from '../../types/auth';
import {
  LayoutDashboard,
  Network,
  BookOpen,
  FlaskConical,
  Award,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  X,
  Video,
  FileText,
  ShieldCheck,
  Lock,
  LogIn,
  Compass,
  GraduationCap
} from 'lucide-react';

export type NavView =
  | 'dashboard'
  | 'catalog'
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
  onSelectCourse?: (courseId: string) => void;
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

  const allCourses = useMemo(() => courseService.getAllCourses(), []);
  const activeCourse = useMemo(() => {
    return allCourses.find(c => c.id === activeCourseId) || allCourses[0];
  }, [allCourses, activeCourseId]);

  const enrolledCourses = useMemo(() => {
    const list = courseService.getUserEnrollments(userId);
    return list.map(enr => allCourses.find(c => c.id === enr.courseId)).filter(Boolean);
  }, [userId, allCourses]);

  const handleNavClick = (view: NavView, id?: number) => {
    onNavigate(view, id);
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
        className={`fixed lg:static top-0 bottom-0 left-0 z-40 w-72 bg-slate-950 border-r border-slate-800 flex flex-col h-screen select-none transition-transform duration-300 ease-in-out ${
          isOpenMobile ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 border-b border-slate-800 flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-slate-950 font-black shadow-md shadow-cyan-500/20">
              EA
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-sm font-extrabold text-white tracking-wider truncate">
                ELOHIM ACADEMY
              </h1>
              <p className="text-[10px] text-cyan-400 font-medium truncate">
                {t('app_subtitle')}
              </p>
            </div>
          </div>

          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="p-1 rounded text-slate-400 hover:text-white lg:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Active Course Context Switcher */}
        <div className="p-3 border-b border-slate-800/80 bg-slate-950/60 relative">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <GraduationCap className="w-3 h-3 text-cyan-400" />
              {t('active_course')}
            </span>
            {onSelectCourse && (
              <button
                onClick={() => setIsCourseSelectorOpen(!isCourseSelectorOpen)}
                className="text-[10px] text-cyan-400 hover:text-cyan-300 font-semibold"
              >
                {isCourseSelectorOpen ? t('btn_close') : t('btn_switch')}
              </button>
            )}
          </div>

          <div
            onClick={() => onSelectCourse && setIsCourseSelectorOpen(!isCourseSelectorOpen)}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 cursor-pointer flex items-center justify-between transition"
          >
            <div className="min-w-0 pr-2">
              <div className="text-xs font-bold text-white truncate">
                {activeCourse?.title || 'Networking Basics'}
              </div>
              <div className="text-[10px] text-slate-400 capitalize truncate">
                {activeCourse?.category} • {activeCourse?.difficulty}
              </div>
            </div>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${isCourseSelectorOpen ? 'rotate-180' : ''}`} />
          </div>

          {/* Course Selector Dropdown */}
          {isCourseSelectorOpen && onSelectCourse && (
            <div className="absolute top-full left-3 right-3 z-50 mt-1 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 space-y-1 animate-in fade-in zoom-in-95 duration-150">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1">
                {t('enrolled_courses')}
              </div>
              {enrolledCourses.map(c => {
                if (!c) return null;
                const isCurrent = c.id === activeCourseId;
                return (
                  <button
                    key={c.id}
                    onClick={() => {
                      onSelectCourse(c.id);
                      setIsCourseSelectorOpen(false);
                      if (c.id === 'course-cyber-net-02') {
                        onNavigate('videos');
                      }
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition flex items-center justify-between ${
                      isCurrent
                        ? 'bg-cyan-500/10 text-cyan-300 font-bold border border-cyan-500/20'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <span className="truncate pr-2">{c.title}</span>
                    {isCurrent && <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                  </button>
                );
              })}

              <div className="pt-1 border-t border-slate-800 mt-1">
                <button
                  onClick={() => {
                    setIsCourseSelectorOpen(false);
                    onNavigate('catalog');
                  }}
                  className="w-full text-center py-1.5 rounded-lg text-xs font-semibold text-cyan-400 hover:bg-cyan-500/10 transition flex items-center justify-center gap-1.5"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>{t('browse_catalog')}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Menu */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1 text-xs">
          {/* Dashboard Link */}
          <button
            onClick={() => handleNavClick('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition ${
              currentView === 'dashboard'
                ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-semibold'
                : 'text-slate-300 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{t('nav_dashboard')}</span>
          </button>

          {/* Course Catalog Link */}
          <button
            onClick={() => handleNavClick('catalog')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition ${
              currentView === 'catalog'
                ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-semibold'
                : 'text-slate-300 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <Compass className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{t('nav_catalog')}</span>
          </button>

          {/* Interactive Video Studio */}
          <button
            onClick={() => handleNavClick('videos')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition ${
              currentView === 'videos'
                ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 font-semibold'
                : 'text-slate-300 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <Video className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>{t('nav_videos')}</span>
          </button>

          {/* Learning Resource Library */}
          <button
            onClick={() => handleNavClick('resources')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition ${
              currentView === 'resources'
                ? 'bg-blue-500/10 text-blue-300 border border-blue-500/30 font-semibold'
                : 'text-slate-300 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4 text-blue-400 shrink-0" />
            <span>{t('nav_resources')}</span>
          </button>

          {/* Network Simulator Link */}
          <button
            onClick={() => handleNavClick('simulator')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition ${
              currentView === 'simulator'
                ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-semibold'
                : 'text-slate-300 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <Network className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{t('nav_simulator')}</span>
          </button>

          {/* Modules Collapsible Section */}
          <div className="pt-2">
            <button
              onClick={() => setModulesExpanded(!modulesExpanded)}
              className="w-full flex items-center justify-between px-3 py-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider hover:text-slate-200"
            >
              <div className="flex items-center gap-2">
                <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                <span>
                  {activeCourseId === 'course-net-01'
                    ? `${t('nav_curriculum')} (17 ${t('course_modules_count')})`
                    : `${t('nav_curriculum')} (${activeCourse?.modules?.length || 0} ${t('course_modules_count')})`}
                </span>
              </div>
              {modulesExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {modulesExpanded && (
              <div className="space-y-0.5 mt-1 pl-2 max-h-56 overflow-y-auto">
                {activeCourseId === 'course-net-01' ? (
                  allModules.map((m) => {
                    const isSelected = currentView === 'module' && selectedModuleId === m.id;
                    const isPassed = progress.moduleProgress[m.id]?.quizPassed;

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
                    return (
                      <button
                        key={m.id}
                        onClick={() => {
                          if (activeCourseId === 'course-cyber-net-02') {
                            handleNavClick('videos');
                          } else {
                            handleNavClick('module', modNum);
                          }
                        }}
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
                        <span className="text-[10px] text-slate-500 shrink-0 font-mono">
                          {m.lessons.length}L
                        </span>
                      </button>
                    );
                  })
                ) : (
                  <div className="px-3 py-2 text-[11px] text-slate-500 italic font-mono">
                    Staging module content...
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Guided Labs Collapsible Section (for Networking Basics) */}
          {activeCourseId === 'course-net-01' && (
            <div className="pt-2">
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
                    const isDone = progress.labProgress[l.id]?.completed;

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

          {/* Final Exam Link */}
          <div className="pt-2">
            <button
              onClick={() => handleNavClick('exam')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-medium transition ${
                currentView === 'exam'
                  ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30 font-semibold'
                  : 'text-slate-300 hover:bg-slate-900 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Award className="w-4 h-4 text-amber-400" />
                <span>{t('nav_exam')}</span>
              </div>
              {progress.finalExam?.passed && (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              )}
            </button>
          </div>

          {/* Public Verification Link */}
          <div className="pt-2">
            <button
              onClick={() => handleNavClick('verify')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition ${
                currentView === 'verify'
                  ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 font-semibold'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{t('nav_verify')}</span>
            </button>
          </div>

          {/* Staff & Admin Console Link */}
          <div className="pt-2">
            <button
              onClick={() => handleNavClick('admin')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl font-medium transition ${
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
                {currentUser?.role === 'admin' ? 'ADMIN' : currentUser?.role === 'instructor' ? 'INSTRUCTOR' : 'STAFF'}
              </span>
            </button>
          </div>
        </div>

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
