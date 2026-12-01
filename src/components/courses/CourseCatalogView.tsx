import React, { useState, useMemo, useEffect } from 'react';
import type { Course, CourseCategory, CourseDifficulty, CourseEnrollment, PaymentRecord } from '../../types/course';
import type { UserProfile } from '../../types/auth';
import { courseService } from '../../services/courseService';
import { paymentService } from '../../services/paymentService';
import { megaCatalogService } from '../../services/megaCatalogService';
import { OFFICIAL_WHATSAPP_PHONE } from '../../services/whatsappService';
import { CheckoutModal } from '../payment/CheckoutModal';
import { useTranslation } from '../../i18n/LanguageContext';
import {
  Search,
  BookOpen,
  Clock,
  CheckCircle,
  PlayCircle,
  GraduationCap,
  Sparkles,
  ArrowRight,
  X,
  FileText,
  FlaskConical,
  HelpCircle,
  Video,
  ShieldCheck,
  CheckCircle2,
  LogIn,
  CreditCard,
  Lock,
  Phone
} from 'lucide-react';

interface CourseCatalogViewProps {
  currentUser: UserProfile | null;
  initialCategory?: CourseCategory | 'all';
  onOpenAuth: () => void;
  onSelectCourse: (courseId: string, startLesson?: boolean) => void;
}

export const CourseCatalogView: React.FC<CourseCatalogViewProps> = ({
  currentUser,
  initialCategory = 'all',
  onOpenAuth,
  onSelectCourse
}) => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CourseCategory | 'all'>(initialCategory);

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);
  const [selectedDifficulty, setSelectedDifficulty] = useState<CourseDifficulty | 'all'>('all');
  const [selectedCollection, setSelectedCollection] = useState<string>('all');
  const [selectedPricing, setSelectedPricing] = useState<'all' | 'free' | 'paid'>('all');
  const [visibleCount, setVisibleCount] = useState<number>(24);
  const [activeDetailCourse, setActiveDetailCourse] = useState<Course | null>(null);

  // Checkout modal state
  const [checkoutCourse, setCheckoutCourse] = useState<Course | null>(null);

  // Active courses from service (live read so newly published admin courses appear immediately)
  const allCourses = courseService.getAllCourses().filter(c => c.status === 'published');
  const collections = useMemo(() => {
    const set = new Set<string>(['Elohim Academy Core']);
    allCourses.forEach(c => {
      if (c.providerCollection) set.add(c.providerCollection);
    });
    return Array.from(set);
  }, [allCourses.length]);

  const userId = currentUser ? currentUser.id : 'guest-student';

  // Enrollments map for active user
  const userEnrollments = useMemo(() => {
    const list = courseService.getUserEnrollments(userId);
    const map = new Map<string, CourseEnrollment>();
    list.forEach(e => map.set(e.courseId, e));
    return map;
  }, [userId, allCourses.length]);

  // Filtered courses
  const filteredCourses = useMemo(() => {
    return allCourses.filter(course => {
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = course.title.toLowerCase().includes(q);
        const matchesDesc = course.description.toLowerCase().includes(q);
        const matchesInstructor = course.instructor.name.toLowerCase().includes(q);
        const matchesCollection = (course.providerCollection || '').toLowerCase().includes(q);
        const matchesTags = course.learningOutcomes.some(o => o.toLowerCase().includes(q));
        if (!matchesTitle && !matchesDesc && !matchesInstructor && !matchesCollection && !matchesTags) return false;
      }
      // Collection filter
      if (selectedCollection !== 'all') {
        const col = course.providerCollection || 'Elohim Academy Core';
        if (col !== selectedCollection) return false;
      }
      // Category filter
      if (selectedCategory !== 'all' && course.category !== selectedCategory) return false;
      // Difficulty filter
      if (selectedDifficulty !== 'all' && course.difficulty !== selectedDifficulty) return false;
      // Pricing filter
      if (selectedPricing === 'free' && !course.isFree) return false;
      if (selectedPricing === 'paid' && course.isFree) return false;

      return true;
    });
  }, [allCourses, searchQuery, selectedCategory, selectedDifficulty, selectedCollection, selectedPricing]);

  const visibleCourses = filteredCourses.slice(0, visibleCount);

  const handleOpenCourseDetails = (course: Course) => {
    setActiveDetailCourse(course);
    if (course.id.startsWith('mega-') && !megaCatalogService.isCatalogLoaded()) {
      megaCatalogService.ensureCatalogLoaded().then(() => {
        const hydrated = courseService.getCourseById(course.id);
        if (hydrated) setActiveDetailCourse(hydrated);
      });
    }
  };

  const handleEnrollOrOpen = (course: Course) => {
    const hasAccess = paymentService.hasCourseAccess(userId, course.id, course.accessType);

    if (course.accessType === 'paid' && !hasAccess) {
      // Open checkout for paid course
      setCheckoutCourse(course);
      return;
    }

    if (hasAccess && !userEnrollments.has(course.id)) {
      courseService.enrollStudent(userId, course.id);
    }
    onSelectCourse(course.id, true);
  };

  const handlePaymentSuccess = (payment: PaymentRecord) => {
    courseService.enrollStudent(userId, payment.courseId);
    onSelectCourse(payment.courseId, true);
  };

  const getCategoryBadgeClass = (category: CourseCategory) => {
    switch (category) {
      case 'networking':
        return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
      case 'cybersecurity':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'programming':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'database':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'cloud':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const getDifficultyBadgeClass = (difficulty: CourseDifficulty) => {
    switch (difficulty) {
      case 'beginner':
        return 'bg-teal-500/10 text-teal-400 border-teal-500/20';
      case 'intermediate':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'advanced':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-900 text-slate-100 p-6 lg:p-8 space-y-8">
      {/* Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950/40 border border-slate-800 p-8 lg:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold tracking-wide">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('catalog_badge')}</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
            {t('catalog_title')}
          </h1>
          <p className="text-slate-300 text-sm lg:text-base leading-relaxed">
            {t('catalog_subtitle')}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-cyan-400" />
              <span>Independent Student Tracking</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-emerald-400" />
              <span>M-Pesa, Mixx by Yas & Airtel Money</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-amber-400" />
              <span>WhatsApp: {OFFICIAL_WHATSAPP_PHONE}</span>
            </div>
            {!currentUser && (
              <button
                onClick={onOpenAuth}
                className="inline-flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 font-semibold underline underline-offset-4"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t('btn_signin')}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-950/80 backdrop-blur-md rounded-2xl p-5 border border-slate-800 space-y-4 shadow-xl">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Search Box */}
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('search_placeholder')}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Quick Stats */}
          <div className="text-xs text-slate-400 flex items-center gap-4">
            <span>Showing <strong className="text-white">{filteredCourses.length}</strong> Genuine Courses</span>
            {userEnrollments.size > 0 && (
              <span className="px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 font-semibold border border-cyan-500/20">
                {userEnrollments.size} Active Enrolled
              </span>
            )}
          </div>
        </div>

        {/* Filter Badges */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
          <span className="text-xs font-semibold text-slate-400 mr-2">Category:</span>
          {(['all', 'networking', 'cybersecurity', 'programming', 'database', 'cloud'] as const).map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition border ${
                selectedCategory === cat
                  ? 'bg-cyan-500 text-slate-950 font-bold border-cyan-400 shadow-sm'
                  : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {cat === 'all' ? 'All Subjects' : cat}
            </button>
          ))}

          <div className="h-4 w-px bg-slate-800 mx-2 hidden md:block" />

          <span className="text-xs font-semibold text-slate-400 mr-2 hidden md:inline">Difficulty:</span>
          {(['all', 'beginner', 'intermediate', 'advanced'] as const).map(diff => (
            <button
              key={diff}
              onClick={() => {
                setSelectedDifficulty(diff);
                setVisibleCount(24);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition border ${
                selectedDifficulty === diff
                  ? 'bg-blue-600 text-white font-bold border-blue-500 shadow-sm'
                  : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {diff}
            </button>
          ))}

          <div className="h-4 w-px bg-slate-800 mx-2 hidden md:block" />

          <select
            value={selectedCollection}
            onChange={(e) => {
              setSelectedCollection(e.target.value);
              setVisibleCount(24);
            }}
            aria-label="Filter by Course Collection"
            className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-semibold text-cyan-300"
          >
            <option value="all">All Collections ({allCourses.length} Courses)</option>
            {collections.map(col => (
              <option key={col} value={col}>{col}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Featured Academy Tracks Quick Filter */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mr-1">Featured Tracks:</span>
        {[
          { label: `All Courses (${allCourses.length})`, col: 'all', q: '' },
          { label: 'ZSECURITY ALL COURSE (10)', col: 'ZSECURITY ALL COURSE', q: '' },
          { label: 'OWASP & Web Hacking', col: 'all', q: 'OWASP' },
          { label: 'Penetration Testing & OSCP', col: 'all', q: 'OSCP' },
          { label: 'Elohim Academy Core', col: 'Elohim Academy Core', q: '' }
        ].map((track) => {
          const isActive = selectedCollection === track.col && searchQuery === track.q;
          return (
            <button
              key={track.label}
              onClick={() => {
                setSelectedCollection(track.col);
                setSearchQuery(track.q);
                setVisibleCount(24);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                isActive
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-sm'
                  : 'bg-slate-950/70 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
              }`}
            >
              {track.label}
            </button>
          );
        })}
      </div>

      {/* Course Grid */}
      {allCourses.length === 0 ? (
        /* PART 10 Requirement: Professional empty-state when no genuine course published */
        <div className="text-center py-20 bg-slate-950/60 rounded-3xl border border-dashed border-slate-800 p-8 space-y-4 max-w-lg mx-auto">
          <GraduationCap className="w-16 h-16 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-slate-200">No courses are currently available. Please check again soon.</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Elohim Academy only publishes verified, institutional-grade engineering courses. Contact admissions via WhatsApp for scheduled cohort intake dates.
          </p>
          <div className="pt-2">
            <span className="text-xs font-mono text-cyan-400">Official WhatsApp: {OFFICIAL_WHATSAPP_PHONE}</span>
          </div>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="text-center py-16 bg-slate-950/40 rounded-3xl border border-dashed border-slate-800 p-8 space-y-3">
          <GraduationCap className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-base font-semibold text-slate-300">No courses match your filter criteria</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Try adjusting your search terms or clearing selected category filters.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setSelectedDifficulty('all');
              setSelectedCollection('all');
              setSelectedPricing('all');
              setVisibleCount(24);
            }}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-xl text-slate-200 transition"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleCourses.map(course => {
            const enrollment = userEnrollments.get(course.id);
            const isEnrolled = !!enrollment;
            const hasAccess = paymentService.hasCourseAccess(userId, course.id, course.accessType);
            const progressPct = enrollment?.progressPercentage || 0;
            const modCount = course.moduleCount ?? course.modules.length;
            const totalLessons = course.lessonCount ?? course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
            const priceTzs = course.priceTzs || (course.price ? course.price * 2600 : 65000);

            return (
              <div
                key={course.id}
                className="group flex flex-col bg-slate-950 rounded-2xl border border-slate-800 hover:border-slate-700 overflow-hidden shadow-lg hover:shadow-2xl transition duration-300"
              >
                {/* Course Thumbnail */}
                <div className="relative h-48 w-full overflow-hidden bg-slate-900">
                  <img
                    src={course.thumbnailUrl || 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80'}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border backdrop-blur-md ${getCategoryBadgeClass(course.category)}`}>
                      {course.category}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold capitalize border backdrop-blur-md ${getDifficultyBadgeClass(course.difficulty)}`}>
                      {course.difficulty}
                    </span>
                  </div>

                  {/* Free/Enrolled/Paid Status */}
                  <div className="absolute top-3 right-3">
                    {hasAccess && isEnrolled ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/90 text-slate-950 border border-emerald-400 flex items-center gap-1 shadow-sm">
                        <CheckCircle2 className="w-3 h-3" />
                        Enrolled
                      </span>
                    ) : course.isFree ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                        FREE
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono">
                        TZS {priceTzs.toLocaleString()}
                      </span>
                    )}
                  </div>

                  {/* Duration overlay */}
                  <div className="absolute bottom-3 left-3 text-[11px] text-slate-300 flex items-center gap-1.5 font-medium bg-slate-950/80 px-2 py-0.5 rounded-md backdrop-blur-sm">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{course.estimatedDuration}</span>
                    <span className="text-slate-500">•</span>
                    <span>{modCount} Modules</span>
                    <span className="text-slate-500">•</span>
                    <span>{totalLessons} Lessons</span>
                  </div>
                </div>

                  {/* Body Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      {course.providerCollection && (
                        <div className="flex items-center justify-between gap-2 text-[10px]">
                          <span className="font-bold uppercase tracking-wider text-indigo-400 truncate">
                            {course.providerCollection}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-purple-950/70 text-purple-300 border border-purple-700/50 font-semibold shrink-0">
                            Modules • Video • Cyber Labs
                          </span>
                        </div>
                      )}
                      <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition line-clamp-2">
                        {course.title}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {course.subtitle || course.description}
                      </p>
                    </div>

                  {/* Instructor & Outcomes */}
                  <div className="pt-2 border-t border-slate-900 space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <div className="flex items-center gap-2 truncate">
                        <div className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-cyan-400 shrink-0">
                          {course.instructor.name.charAt(0)}
                        </div>
                        <span className="truncate text-slate-300 text-[11px]">{course.instructor.name}</span>
                      </div>
                      <span className="text-[11px] text-amber-400 font-semibold flex items-center gap-1 shrink-0">
                        ★ {course.rating ? course.rating.toFixed(1) : '5.0'}
                      </span>
                    </div>

                    {/* Progress Bar (if enrolled & active) */}
                    {hasAccess && isEnrolled && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-slate-400">
                          <span>Learning Progress</span>
                          <span className="text-cyan-400 font-semibold">{progressPct}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-500"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => handleOpenCourseDetails(course)}
                      className="flex-1 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-300 hover:text-white transition flex items-center justify-center gap-1.5"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Syllabus</span>
                    </button>

                    <button
                      onClick={() => handleEnrollOrOpen(course)}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 shadow-sm ${
                        hasAccess && isEnrolled
                          ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold'
                          : course.accessType === 'paid'
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white font-bold'
                          : 'bg-blue-600 hover:bg-blue-500 text-white'
                      }`}
                    >
                      {hasAccess && isEnrolled ? (
                        <>
                          <PlayCircle className="w-3.5 h-3.5" />
                          <span>{t('course_continue')}</span>
                        </>
                      ) : course.accessType === 'paid' ? (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>{t('course_enroll_now')} (TZS {priceTzs.toLocaleString()})</span>
                        </>
                      ) : (
                        <>
                          <span>{t('course_enroll_now')}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {filteredCourses.length > visibleCount && (
          <div className="flex items-center justify-center pt-4">
            <button
              onClick={() => setVisibleCount(v => v + 24)}
              className="px-6 py-3 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-cyan-400 font-bold text-xs shadow-md transition"
            >
              Show More Courses ({filteredCourses.length - visibleCount} remaining of {filteredCourses.length})
            </button>
          </div>
        )}
        </>
      )}

      {/* Course Detail / Syllabus Preview Modal */}
      {activeDetailCourse && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-950 border border-slate-800 rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="relative h-56 bg-slate-900 overflow-hidden shrink-0">
              <img
                src={activeDetailCourse.coverImageUrl || activeDetailCourse.thumbnailUrl}
                alt={activeDetailCourse.title}
                className="w-full h-full object-cover opacity-40"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent" />
              <button
                onClick={() => setActiveDetailCourse(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-slate-950/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 transition"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="absolute bottom-4 left-6 right-6 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getCategoryBadgeClass(activeDetailCourse.category)}`}>
                    {activeDetailCourse.category}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold capitalize border ${getDifficultyBadgeClass(activeDetailCourse.difficulty)}`}>
                    {activeDetailCourse.difficulty}
                  </span>
                  <span className="text-xs text-slate-400 flex items-center gap-1 font-mono">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    {activeDetailCourse.estimatedDuration}
                  </span>
                </div>
                <h2 className="text-xl lg:text-2xl font-black text-white">
                  {activeDetailCourse.title}
                </h2>
                <p className="text-xs text-slate-300 max-w-2xl line-clamp-2">
                  {activeDetailCourse.subtitle || activeDetailCourse.description}
                </p>
              </div>
            </div>

            {/* Modal Content Scrollable Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Instructor Card */}
              <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center font-bold text-slate-950 text-base shadow-md">
                    {activeDetailCourse.instructor.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{activeDetailCourse.instructor.name}</h4>
                    <p className="text-xs text-cyan-400">{activeDetailCourse.instructor.title}</p>
                    {activeDetailCourse.instructor.bio && (
                      <p className="text-[11px] text-slate-400 mt-1 max-w-xl">{activeDetailCourse.instructor.bio}</p>
                    )}
                  </div>
                </div>

                <div className="text-right hidden sm:block">
                  <div className="text-xs text-slate-400">Admissions Desk</div>
                  <div className="text-xs font-bold text-emerald-400 font-mono">{OFFICIAL_WHATSAPP_PHONE}</div>
                </div>
              </div>

              {/* Outcomes & Prerequisites Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4" />
                    Key Learning Outcomes
                  </h4>
                  <ul className="space-y-1.5">
                    {activeDetailCourse.learningOutcomes.map((outcome, idx) => (
                      <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                        <span className="text-cyan-400 font-bold shrink-0">✓</span>
                        <span>{outcome}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    Prerequisites & Requirements
                  </h4>
                  <ul className="space-y-1.5">
                    {activeDetailCourse.prerequisites.map((prereq, idx) => (
                      <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                        <span className="text-blue-400 font-bold shrink-0">•</span>
                        <span>{prereq}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Curriculum Breakdown */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-cyan-400" />
                    <span>Curriculum Structure ({activeDetailCourse.modules.length} Modules)</span>
                  </h4>
                  <span className="text-xs text-slate-400">
                    {activeDetailCourse.modules.reduce((sum, m) => sum + m.lessons.length, 0)} total lectures & practical labs
                  </span>
                </div>

                <div className="space-y-3">
                  {activeDetailCourse.modules.map((mod, modIdx) => (
                    <div key={mod.id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className="font-semibold text-xs text-slate-200 flex items-center gap-2">
                          <span className="w-5 h-5 rounded-md bg-slate-800 text-cyan-400 font-mono flex items-center justify-center text-[10px] font-bold">
                            {modIdx + 1}
                          </span>
                          <span>{mod.title}</span>
                        </div>
                        <span className="text-[11px] text-slate-400">{mod.lessons.length} lessons</span>
                      </div>

                      {/* Lesson items preview */}
                      <div className="pl-7 space-y-1 pt-1">
                        {mod.lessons.map(lesson => {
                          const icon =
                            lesson.contentType === 'video' ? <Video className="w-3.5 h-3.5 text-indigo-400" /> :
                            lesson.contentType === 'lab' ? <FlaskConical className="w-3.5 h-3.5 text-purple-400" /> :
                            lesson.contentType === 'quiz' ? <HelpCircle className="w-3.5 h-3.5 text-amber-400" /> :
                            <FileText className="w-3.5 h-3.5 text-cyan-400" />;

                          return (
                            <div key={lesson.id} className="flex items-center justify-between py-1 px-2 rounded-lg bg-slate-950/60 text-xs text-slate-300">
                              <div className="flex items-center gap-2 truncate">
                                {icon}
                                <span className="truncate">{lesson.title}</span>
                              </div>
                              <span className="text-[10px] text-slate-500 font-mono shrink-0">
                                {lesson.durationMinutes}m
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer CTA */}
            <div className="p-4 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between shrink-0">
              <div className="text-xs text-slate-400">
                {paymentService.hasCourseAccess(userId, activeDetailCourse.id, activeDetailCourse.accessType) ? (
                  <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Course access unlocked for your account
                  </span>
                ) : (
                  <span>
                    Price: <strong className="text-cyan-400 font-mono">TZS {(activeDetailCourse.priceTzs || 65000).toLocaleString()}</strong>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveDetailCourse(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    handleEnrollOrOpen(activeDetailCourse);
                    setActiveDetailCourse(null);
                  }}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition flex items-center gap-2 shadow-md shadow-cyan-500/20"
                >
                  {paymentService.hasCourseAccess(userId, activeDetailCourse.id, activeDetailCourse.accessType)
                    ? 'Continue Learning'
                    : `Enroll (TZS ${(activeDetailCourse.priceTzs || 65000).toLocaleString()})`}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {checkoutCourse && (
        <CheckoutModal
          isOpen={!!checkoutCourse}
          course={checkoutCourse}
          currentUser={currentUser}
          onClose={() => setCheckoutCourse(null)}
          onOpenAuth={onOpenAuth}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
};
