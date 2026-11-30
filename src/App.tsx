import { useState, useEffect, useMemo } from 'react';
import type { NavView } from './components/navigation/Sidebar';
import { Sidebar } from './components/navigation/Sidebar';
import { Header } from './components/navigation/Header';
import { StudentDashboard } from './components/dashboard/StudentDashboard';
import { ModuleReader } from './components/curriculum/ModuleReader';
import { SimulatorWorkspace } from './components/simulator/SimulatorWorkspace';
import { TryHackMeLabExperience } from './components/thm/TryHackMeLabExperience';
import { FinalExamModal } from './components/exam/FinalExamModal';
import { CertificateModal } from './components/exam/CertificateModal';

// LMS Multi-Course & Enhancement Views
import { CourseCatalogView } from './components/courses/CourseCatalogView';
import { VideoLearningView } from './components/video/VideoLearningView';
import { ResourceLibraryView } from './components/resources/ResourceLibraryView';
import { PublicVerificationView } from './components/verification/PublicVerificationView';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AuthModal } from './components/auth/AuthModal';
import { UserProfileModal } from './components/auth/UserProfileModal';
import { WhatsAppSupportWidget } from './components/whatsapp/WhatsAppSupportWidget';
import { CheckoutModal } from './components/payment/CheckoutModal';
import { CourseAccessGuard } from './components/common/CourseAccessGuard';

import { allModules } from './data/modulesData';
import { allLabs, getLabById } from './data/labsData';
import { evaluateLab } from './simulator/validator';
import type { NetworkTopology } from './types/simulator';
import type { UserProgressState, FinalExamResult } from './types/user';
import type { LabEvaluationResult } from './types/lab';
import type { UserProfile } from './types/auth';
import type { Course, PaymentRecord, CourseModule } from './types/course';
import type { Module } from './types/curriculum';

import { authService } from './services/authService';
import { progressService } from './services/progressService';
import { certificateService } from './services/certificateService';
import { courseService } from './services/courseService';
import { paymentService } from './services/paymentService';

// Dynamic Module Converter for Multi-Course LMS Architecture
function convertCourseModuleToCurriculumModule(cm: CourseModule, idx: number, courseTitle: string): Module {
  const modId = typeof cm.id === 'number' ? cm.id : (idx + 1);
  return {
    id: modId,
    slug: `module-${modId}`,
    title: cm.title || `Module ${modId}`,
    category: 'Architecture',
    durationHours: Math.ceil((cm.lessons || []).reduce((acc, l) => acc + (l.durationMinutes || 15), 0) / 60) || 2,
    overview: cm.description || `Module ${modId} for ${courseTitle}.`,
    objectives: [
      `Master core architectural concepts of ${cm.title || `Module ${modId}`}.`,
      'Demonstrate technical proficiency through step-by-step practical modules.',
      'Validate competency in structured knowledge check quizzes.'
    ],
    lessons: (cm.lessons || []).map((cl, lIdx) => ({
      id: cl.id || `${modId}.${lIdx + 1}`,
      title: cl.title || `Lesson ${lIdx + 1}`,
      durationMinutes: cl.durationMinutes || 15,
      content: cl.content || `Welcome to ${cl.title || `Lesson ${lIdx + 1}`}. Review the lesson materials, instructions, and video stream below.`,
      keyTakeaways: ['Study the structural fundamentals', 'Apply the technical procedures systematically'],
      videoUrl: cl.drivePreviewUrl || cl.videoUrl,
      driveFileId: cl.driveFileId,
      resources: cl.resources
    })),
    summary: [
      `Completed all instructional units in ${cm.title || `Module ${modId}`}.`,
      'Ready for subsequent curriculum modules.'
    ],
    quiz: {
      passingScore: 75,
      questions: [
        {
          id: `q-${modId}-1`,
          type: 'multiple-choice',
          question: `What is the primary operational objective of ${cm.title || `Module ${modId}`}?`,
          options: [
            'Systematic comprehension and practical application of standard principles',
            'Unverified execution without logging or telemetry',
            'Bypassing system controls without authorization',
            'Disabling security safeguards'
          ],
          correctAnswer: 0,
          explanation: `${cm.title || `Module ${modId}`} establishes verified competence and systematic professional execution.`
        }
      ]
    },
    associatedLabId: cm.lessons?.find(l => l.labId)?.labId
  };
}

const STORAGE_KEY_TOPOLOGY = 'elohim_academy_topology_v1';
const STORAGE_KEY_ACTIVE_COURSE = 'elohim_lms_active_course_v1';

export function App() {
  // Authentication & Session State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const session = authService.getCurrentSession();
    return session ? session.user : null;
  });

  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);

  // Active Multi-Course Context
  const [activeCourseId, setActiveCourseId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ACTIVE_COURSE);
      return saved || 'course-net-01';
    } catch {
      return 'course-net-01';
    }
  });

  // Checkout modal
  const [checkoutCourse, setCheckoutCourse] = useState<Course | null>(null);

  // Check URL query parameters for public certificate verification or admin views
  const getInitialView = (): NavView => {
    try {
      const search = new URLSearchParams(window.location.search);
      if (search.get('verify')) return 'verify';
      if (search.get('view') === 'admin' || search.get('admin') === 'true') return 'admin';
      if (search.get('view') === 'catalog') return 'catalog';
      if (search.get('view') === 'resources') return 'resources';
      if (search.get('view') === 'simulator') return 'simulator';
      if (window.location.hash.includes('verify=')) return 'verify';
      if (window.location.hash.includes('view=admin')) return 'admin';
    } catch {}
    return 'dashboard';
  };

  const getInitialVerifyParam = () => {
    try {
      const search = new URLSearchParams(window.location.search).get('verify');
      if (search) return search;
      if (window.location.hash.includes('verify=')) {
        const hashQuery = window.location.hash.split('?')[1] || window.location.hash.slice(1);
        if (hashQuery) {
          const param = new URLSearchParams(hashQuery).get('verify');
          if (param) return param;
        }
      }
    } catch {}
    return null;
  };
  const urlVerifyParam = getInitialVerifyParam();
  const [verifyCertId, setVerifyCertId] = useState<string>(urlVerifyParam || '');

  // Navigation State
  const [currentView, setCurrentView] = useState<NavView>(getInitialView());
  const [selectedModuleId, setSelectedModuleId] = useState<number>(1);
  const [selectedLabId, setSelectedLabId] = useState<number>(1);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // User-Specific Learning Progress State
  const [progress, setProgress] = useState<UserProgressState>(() => {
    const userId = currentUser ? currentUser.id : 'guest-student';
    return progressService.getUserProgress(userId);
  });

  // Simulator Virtual Network Topology State
  const [topology, setTopology] = useState<NetworkTopology>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TOPOLOGY);
      return saved ? JSON.parse(saved) : { devices: [], cables: [] };
    } catch {
      return { devices: [], cables: [] };
    }
  });

  // Lab Evaluation State
  const [labEvaluationResult, setLabEvaluationResult] = useState<LabEvaluationResult | null>(null);

  // Assessment & Certificate Modals
  const [showFinalExamModal, setShowFinalExamModal] = useState<boolean>(false);
  const [showCertificateModal, setShowCertificateModal] = useState<boolean>(false);

  // Persist Active Course
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ACTIVE_COURSE, activeCourseId);
    } catch (e) {
      console.error('Failed to save active course', e);
    }
  }, [activeCourseId]);

  // Learning Continuity: Restore last position on user login or change
  useEffect(() => {
    const userId = currentUser ? currentUser.id : 'guest-student';
    const userRecord = progressService.getProgress(userId);
    setProgress(userRecord.userProgress);

    // If user has a saved last opened module, restore it
    if (userRecord.lastModuleId && userRecord.lastModuleId >= 1) {
      setSelectedModuleId(userRecord.lastModuleId);
    }
  }, [currentUser]);

  // Persist topology
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TOPOLOGY, JSON.stringify(topology));
    } catch (e) {
      console.error('Failed to save topology', e);
    }
  }, [topology]);

  // Handle lesson completion with automatic continuity
  const handleCompleteLesson = (lessonId: string) => {
    const userId = currentUser ? currentUser.id : 'guest-student';
    const updated = progressService.markLessonCompleted(userId, selectedModuleId, lessonId);
    setProgress(updated);

    // Also update multi-course enrollment progress
    courseService.completeLesson(userId, activeCourseId, lessonId, selectedModuleId);
  };

  // Handle module quiz pass
  const handlePassModuleQuiz = (score: number) => {
    const userId = currentUser ? currentUser.id : 'guest-student';
    const updated = progressService.recordQuizScore(userId, selectedModuleId, score);
    setProgress(updated);
    setSelectedModuleId(Math.min(allModules.length, selectedModuleId + 1));
  };

  // Run Lab Validation
  const handleRunLabValidation = () => {
    const lab = getLabById(selectedLabId);
    if (!lab) return;

    const result = evaluateLab(lab, topology);
    setLabEvaluationResult(result);

    if (result.overallPassed) {
      const userId = currentUser ? currentUser.id : 'guest-student';
      const updated = progressService.markLabCompleted(userId, selectedLabId, result.score);
      setProgress(updated);
    }
  };

  // Final Exam Completed
  const handleFinalExamComplete = (result: FinalExamResult) => {
    const userId = currentUser ? currentUser.id : 'guest-student';
    const studentName = currentUser ? currentUser.fullName : progress.studentName;

    // Issue certificate in institution registry
    const cert = certificateService.issueCertificate({
      studentId: currentUser ? currentUser.studentId : 'EA-STD-1001',
      studentName,
      score: result.percentage
    });

    const certResult: FinalExamResult = {
      ...result,
      certificateId: cert.certificateId
    };

    const updated = progressService.recordFinalExam(userId, certResult);
    setProgress(updated);
  };

  // Auth Handlers
  const handleAuthSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    const userRecord = progressService.getProgress(user.id);
    setProgress(userRecord.userProgress);
    if (userRecord.lastModuleId && userRecord.lastModuleId >= 1) {
      setSelectedModuleId(userRecord.lastModuleId);
    }
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
    setProgress(progressService.getUserProgress('guest-student'));
    setCurrentView('dashboard');
  };

  const handleProfileUpdate = (updated: UserProfile) => {
    setCurrentUser(updated);
    setProgress(prev => ({
      ...prev,
      studentName: updated.fullName
    }));
  };

  // Course Selector Handler
  const handleSelectCourse = (courseId: string, startLesson: boolean = false) => {
    const userId = currentUser ? currentUser.id : 'guest-student';
    const course = courseService.getCourseById(courseId);

    if (course && course.accessType === 'paid') {
      const hasAccess = paymentService.hasCourseAccess(userId, course.id, course.accessType);
      if (!hasAccess) {
        setCheckoutCourse(course);
        return;
      }
    }

    // Auto-enroll if not already enrolled
    if (course && !courseService.isStudentEnrolled(userId, course.id)) {
      courseService.enrollStudent(userId, course.id);
    }

    setActiveCourseId(courseId);
    setSelectedModuleId(1);
    if (courseId === 'course-cyber-net-02') {
      setCurrentView('videos');
    } else if (startLesson) {
      setCurrentView('module');
    } else {
      setCurrentView('dashboard');
    }
  };

  const handlePaymentSuccess = (payment: PaymentRecord) => {
    setActiveCourseId(payment.courseId);
    setSelectedModuleId(1);
    if (payment.courseId === 'course-cyber-net-02') {
      setCurrentView('videos');
    } else {
      setCurrentView('module');
    }
  };

  const activeCourse = courseService.getCourseById(activeCourseId) || courseService.getAllCourses()[0];

  // Dynamic Course Modules Resolver
  const currentCourseModules: Module[] = useMemo(() => {
    if (!activeCourse) return allModules;
    if (activeCourse.id === 'course-net-01') return allModules;
    if (activeCourse.modules && activeCourse.modules.length > 0) {
      return activeCourse.modules.map((cm, idx) => convertCourseModuleToCurriculumModule(cm, idx, activeCourse.title));
    }
    return [];
  }, [activeCourse]);

  const activeModule = currentCourseModules.find(m => m.id === selectedModuleId) || currentCourseModules[0] || allModules[0];
  const activeLab = getLabById(selectedLabId) || allLabs[0];

  // Navigation Title Lookup
  const currentTitle = (() => {
    if (currentView === 'dashboard') return 'Overview & Analytics';
    if (currentView === 'catalog') return 'Course Discovery Catalog';
    if (currentView === 'videos') return 'Interactive Video Studio (Google Drive)';
    if (currentView === 'resources') return 'Curated Resource Library';
    if (currentView === 'simulator') return 'Network Simulation Workspace';
    if (currentView === 'module') return activeModule ? activeModule.title : `Module ${selectedModuleId}`;
    if (currentView === 'lab') return getLabById(selectedLabId)?.title || `Lab ${selectedLabId}`;
    if (currentView === 'exam') return 'Comprehensive Final Assessment';
    if (currentView === 'verify') return 'Official Credential Registry';
    if (currentView === 'admin') return 'Staff & Institutional Management';
    return activeCourse ? activeCourse.title : 'Elohim Academy Learning Platform';
  })();

  const totalCourseItems = currentCourseModules.length + allLabs.length + 1;
  const completedModulesCount = Object.values(progress.moduleProgress).filter(m => m.quizPassed).length;
  const completedLabsCount = Object.values(progress.labProgress).filter(l => l.completed).length;
  const totalCompleted = completedModulesCount + completedLabsCount + (progress.finalExam?.passed ? 1 : 0);
  const overallPercentage = Math.round((totalCompleted / Math.max(1, totalCourseItems)) * 100);

  return (
    <div className="flex h-screen bg-slate-100 dark:bg-slate-950 text-slate-800 dark:text-slate-100 overflow-hidden font-sans transition-colors relative">
      {/* Sidebar Navigation */}
      <Sidebar
        currentView={currentView}
        selectedModuleId={selectedModuleId}
        selectedLabId={selectedLabId}
        progress={progress}
        currentUser={currentUser}
        activeCourseId={activeCourseId}
        onSelectCourse={handleSelectCourse}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onOpenAuth={() => setShowAuthModal(true)}
        onOpenProfile={() => setShowProfileModal(true)}
        onNavigate={(view, id) => {
          if (view === 'module' && id) {
            setSelectedModuleId(id);
            const userId = currentUser ? currentUser.id : 'guest-student';
            progressService.updateLastPosition(userId, id, 0);
          }
          if (view === 'lab' && id) {
            setSelectedLabId(id);
            setLabEvaluationResult(null);
          }
          if (view === 'exam') {
            setShowFinalExamModal(true);
            return;
          }
          setCurrentView(view);
        }}
      />

      {/* Main App Container */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top Header */}
        <Header
          currentView={currentView}
          currentTitle={currentTitle}
          studentName={currentUser ? currentUser.fullName : progress.studentName}
          overallPercentage={overallPercentage}
          currentUser={currentUser}
          activeCourseTitle={activeCourse?.title}
          onOpenAuth={() => setShowAuthModal(true)}
          onOpenProfile={() => setShowProfileModal(true)}
          onOpenSimulator={() => setCurrentView('simulator')}
          onOpenCatalog={() => setCurrentView('catalog')}
          onOpenAdmin={() => setCurrentView('admin')}
          onToggleSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />

        {/* Dynamic Main View */}
        <div className="flex-1 flex overflow-hidden">
          {currentView === 'dashboard' && (
            <StudentDashboard
              progress={progress}
              currentUser={currentUser}
              activeCourseId={activeCourseId}
              deviceCount={topology.devices.length}
              cableCount={topology.cables.length}
              onOpenModule={(id) => {
                setSelectedModuleId(id);
                setCurrentView('module');
              }}
              onOpenLab={(id) => {
                setSelectedLabId(id);
                setLabEvaluationResult(null);
                setCurrentView('lab');
              }}
              onStartFinalExam={() => setShowFinalExamModal(true)}
              onViewCertificate={() => setShowCertificateModal(true)}
              onOpenSimulator={() => setCurrentView('simulator')}
              onOpenVideos={() => setCurrentView('videos')}
              onOpenResources={() => setCurrentView('resources')}
              onSelectCourse={handleSelectCourse}
              onOpenCatalog={() => setCurrentView('catalog')}
            />
          )}

          {currentView === 'catalog' && (
            <CourseCatalogView
              currentUser={currentUser}
              onOpenAuth={() => setShowAuthModal(true)}
              onSelectCourse={handleSelectCourse}
            />
          )}

          {currentView === 'videos' && (
            <div className="flex-1 overflow-y-auto">
              {activeCourse && activeCourse.accessType === 'paid' ? (
                <CourseAccessGuard
                  course={activeCourse}
                  currentUser={currentUser}
                  onOpenCheckout={(c) => setCheckoutCourse(c)}
                  onOpenAuth={() => setShowAuthModal(true)}
                >
                  <VideoLearningView
                    currentUser={currentUser}
                    course={activeCourse}
                    onNavigateToModule={(moduleId) => {
                      setSelectedModuleId(moduleId);
                      setCurrentView('module');
                    }}
                    onBackToCourse={() => setCurrentView('module')}
                  />
                </CourseAccessGuard>
              ) : (
                <VideoLearningView
                  currentUser={currentUser}
                  course={activeCourse}
                  onNavigateToModule={(moduleId) => {
                    setSelectedModuleId(moduleId);
                    setCurrentView('module');
                  }}
                  onBackToCourse={() => setCurrentView('module')}
                />
              )}
            </div>
          )}

          {currentView === 'resources' && (
            <div className="flex-1 overflow-y-auto">
              <ResourceLibraryView />
            </div>
          )}

          {currentView === 'verify' && (
            <div className="flex-1 overflow-y-auto">
              <PublicVerificationView
                initialCertId={verifyCertId}
                onBackToApp={() => setCurrentView('dashboard')}
              />
            </div>
          )}

          {currentView === 'admin' && (
            <div className="flex-1 overflow-y-auto">
              <AdminDashboard 
                currentUser={currentUser}
                onLoginAsAdmin={(user) => {
                  setCurrentUser(user);
                  try {
                    localStorage.setItem('elohim_lms_active_session_v1', JSON.stringify({
                      token: 'session-' + Date.now(),
                      user,
                      expiresAt: Date.now() + 86400000
                    }));
                  } catch {}
                }}
                onExitAdmin={() => setCurrentView('dashboard')}
              />
            </div>
          )}

          {currentView === 'module' && (
            activeCourse.id !== 'course-net-01' && currentCourseModules.length === 0 ? (
              <div className="flex-1 flex items-center justify-center p-8 bg-slate-900/40">
                <div className="max-w-md p-6 bg-slate-900 border border-slate-800 rounded-2xl text-center space-y-3 shadow-xl">
                  <div className="w-12 h-12 mx-auto rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold">
                    EA
                  </div>
                  <h3 className="text-base font-bold text-white">{activeCourse.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    This course is published and active. The instructor ({activeCourse.instructor?.name || 'Faculty'}) is finalizing the lesson content for release.
                  </p>
                  <button
                    onClick={() => setCurrentView('catalog')}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition"
                  >
                    Browse Other Courses
                  </button>
                </div>
              </div>
            ) : (
              <ModuleReader
                module={activeModule}
                completedLessons={progress.moduleProgress[activeModule.id]?.completedLessons || []}
                quizPassed={progress.moduleProgress[activeModule.id]?.quizPassed || false}
                onCompleteLesson={handleCompleteLesson}
                onPassQuiz={handlePassModuleQuiz}
                onOpenLab={(labId) => {
                  setSelectedLabId(labId);
                  setLabEvaluationResult(null);
                  setCurrentView('lab');
                }}
              />
            )
          )}

          {currentView === 'simulator' && (
            <SimulatorWorkspace
              topology={topology}
              onUpdateTopology={setTopology}
            />
          )}

          {currentView === 'lab' && (
            <TryHackMeLabExperience
              lab={activeLab}
              topology={topology}
              onUpdateTopology={setTopology}
              evaluationResult={labEvaluationResult}
              onRunLabValidation={handleRunLabValidation}
            />
          )}
        </div>
      </div>

      {/* Floating Official WhatsApp Support Widget */}
      <WhatsAppSupportWidget
        currentUser={currentUser}
        activeCourseTitle={activeCourse?.title}
        activeCourseId={activeCourse?.id}
      />

      {/* Checkout Modal */}
      {checkoutCourse && (
        <CheckoutModal
          isOpen={!!checkoutCourse}
          course={checkoutCourse}
          currentUser={currentUser}
          onClose={() => setCheckoutCourse(null)}
          onOpenAuth={() => setShowAuthModal(true)}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}

      {/* Authentication Modal */}
      {showAuthModal && (
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          onSuccess={handleAuthSuccess}
        />
      )}

      {/* User Profile Modal */}
      {showProfileModal && currentUser && (
        <UserProfileModal
          isOpen={showProfileModal}
          user={currentUser}
          onClose={() => setShowProfileModal(false)}
          onUpdate={handleProfileUpdate}
          onLogout={handleLogout}
        />
      )}

      {/* Final Exam Modal */}
      {showFinalExamModal && (
        <FinalExamModal
          studentName={currentUser ? currentUser.fullName : progress.studentName}
          onComplete={(result) => {
            handleFinalExamComplete(result);
          }}
          onClose={() => setShowFinalExamModal(false)}
        />
      )}

      {/* Certificate Modal */}
      {showCertificateModal && progress.finalExam && (
        <CertificateModal
          result={progress.finalExam}
          studentId={currentUser ? currentUser.studentId : 'EA-STD-1001'}
          onClose={() => setShowCertificateModal(false)}
          onOpenVerify={(certId) => {
            setVerifyCertId(certId);
            setCurrentView('verify');
          }}
        />
      )}
    </div>
  );
}

export default App;
