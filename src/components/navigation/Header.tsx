import React, { useState, useEffect } from 'react';
import type { NavView } from './Sidebar';
import { Network, Menu, Sun, Moon, LogIn, Compass, Globe, Lock } from 'lucide-react';
import type { UserProfile } from '../../types/auth';
import { useTranslation } from '../../i18n/LanguageContext';

interface HeaderProps {
  currentView: NavView;
  currentTitle: string;
  studentName: string;
  overallPercentage: number;
  currentUser: UserProfile | null;
  activeCourseTitle?: string;
  onOpenAuth: () => void;
  onOpenProfile: () => void;
  onOpenSimulator: () => void;
  onOpenCatalog?: () => void;
  onOpenAdmin?: () => void;
  onToggleSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  currentTitle,
  overallPercentage,
  currentUser,
  activeCourseTitle,
  onOpenAuth,
  onOpenProfile,
  onOpenSimulator,
  onOpenCatalog,
  onOpenAdmin,
  onToggleSidebar
}) => {
  const { language, setLanguage, t } = useTranslation();
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const savedTheme = localStorage.getItem('elohim_lms_theme');
      if (savedTheme) return savedTheme === 'dark';
      return document.documentElement.classList.contains('dark') || true;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      if (isDarkMode) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('elohim_lms_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('elohim_lms_theme', 'light');
      }
    } catch (e) {
      console.error('Failed to toggle theme', e);
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  const getBreadcrumbLabel = (view: NavView) => {
    switch (view) {
      case 'home': return 'Home';
      case 'dashboard': return t('nav_dashboard');
      case 'catalog': return t('nav_catalog');
      case 'videos': return t('nav_videos');
      case 'resources': return t('nav_resources');
      case 'module': return t('nav_curriculum');
      case 'lab': return t('nav_labs');
      case 'simulator': return t('nav_simulator');
      case 'exam': return t('nav_exam');
      case 'verify': return t('nav_verify');
      case 'admin': return t('nav_admin');
      default: return 'LMS';
    }
  };

  return (
    <header className="h-14 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sm:px-6 z-10 select-none transition-colors">
      {/* Breadcrumb / Title */}
      <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden mr-3">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden transition shrink-0"
            title="Toggle Navigation Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <span className="text-[11px] uppercase font-semibold text-slate-500 dark:text-slate-500 tracking-wider hidden lg:inline truncate max-w-[140px]">
          {['home', 'dashboard', 'catalog', 'admin', 'verify'].includes(currentView)
            ? getBreadcrumbLabel(currentView)
            : (activeCourseTitle ? activeCourseTitle.split('–')[0].trim() : getBreadcrumbLabel(currentView))}
        </span>
        <span className="text-slate-300 dark:text-slate-700 hidden lg:inline shrink-0">/</span>
        <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 truncate min-w-0">
          {currentTitle}
        </span>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
        {/* Language Switcher (EN / SW) */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-0.5 text-[11px] font-bold">
          <Globe className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-1 hidden sm:inline" />
          <button
            onClick={() => setLanguage('en')}
            className={`px-2 py-0.5 rounded transition-all ${
              language === 'en'
                ? 'bg-blue-600 dark:bg-cyan-500 text-white dark:text-slate-950 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
            title="Switch to English"
          >
            EN
          </button>
          <button
            onClick={() => setLanguage('sw')}
            className={`px-2 py-0.5 rounded transition-all ${
              language === 'sw'
                ? 'bg-blue-600 dark:bg-cyan-500 text-white dark:text-slate-950 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
            title="Badili kwenda Kiswahili"
          >
            SW
          </button>
        </div>

        {/* Browse Courses Shortcut */}
        {onOpenCatalog && currentView !== 'catalog' && (
          <button
            onClick={onOpenCatalog}
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-cyan-400 text-xs font-semibold transition"
            title="Explore All Courses"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>{t('btn_courses')}</span>
          </button>
        )}

        {/* Staff & Admin Console Button */}
        {onOpenAdmin && (
          <button
            onClick={onOpenAdmin}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition ${
              currentView === 'admin'
                ? 'bg-purple-600 text-white border-purple-500 shadow-xs'
                : 'bg-purple-950/20 dark:bg-purple-950/40 hover:bg-purple-900/50 border-purple-800/50 text-purple-600 dark:text-purple-300'
            }`}
            title="Institutional Admin Console"
          >
            <Lock className="w-3.5 h-3.5 text-purple-500 dark:text-purple-400" />
            <span className="hidden sm:inline">{t('nav_admin')}</span>
            <span className="sm:hidden">Admin</span>
          </button>
        )}

        {/* Progress Pill (Course workspace & Student portal only) */}
        {currentView !== 'admin' && (
          <div className="hidden xl:flex items-center gap-2 px-2.5 sm:px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
            <span className="text-slate-500 dark:text-slate-400">{t('lbl_progress')}:</span>
            <span className="font-bold text-blue-600 dark:text-cyan-400 font-mono pr-1">{overallPercentage}%</span>
            <div className="w-10 sm:w-12 bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-blue-600 dark:bg-cyan-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${overallPercentage}%` }}
              />
            </div>
          </div>
        )}

        {/* Theme Toggle (Light / Dark) */}
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          title={isDarkMode ? t('lbl_light_mode') : t('lbl_dark_mode')}
          aria-label="Toggle Theme"
        >
          {isDarkMode ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-slate-700" />
          )}
        </button>

        {/* Student Profile / Login Button */}
        {currentUser ? (
          <button
            onClick={onOpenProfile}
            className="flex items-center gap-2 py-1 px-2.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 transition text-slate-800 dark:text-slate-200"
            title="Manage Student Profile"
          >
            <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
              {currentUser.fullName.charAt(0).toUpperCase()}
            </div>
            <span className="hidden sm:inline max-w-[120px] truncate">{currentUser.fullName}</span>
            {currentUser.role !== 'student' && (
              <span className="text-[9px] font-mono px-1 py-0.2 bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300 rounded uppercase">
                {currentUser.role}
              </span>
            )}
          </button>
        ) : (
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-1.5 py-1 px-2.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition shadow-xs"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t('btn_signin')}</span>
          </button>
        )}

        {/* Simulator fast launcher button */}
        {currentView !== 'simulator' && currentView !== 'admin' && (
          <button
            onClick={onOpenSimulator}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white text-xs font-semibold transition shadow-xs"
          >
            <Network className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t('btn_simulator')}</span>
          </button>
        )}
      </div>
    </header>
  );
};
