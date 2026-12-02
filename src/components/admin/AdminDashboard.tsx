import React, { useState, useEffect } from 'react';
import {
  Users,
  Settings,
  Award,
  CheckCircle2,
  Trash2,
  Lock,
  ExternalLink,
  BookOpen,
  Plus,
  BarChart3,
  Video,
  FolderDown,
  RefreshCw,
  CreditCard,
  MessageSquare,
  ShieldCheck,
  Search,
  Clock,
  UserCheck,
  FileText,
  X,
  Upload,
  Save,
  Play,
  Mail,
  Download,
  GraduationCap,
  Send,
  Activity,
  HardDrive,
  Server,
  AlertTriangle,
  Wrench
} from 'lucide-react';
import { AdminContentPanel } from './AdminContentPanel';
import { CertificateModal } from '../exam/CertificateModal';
import type { UserProfile } from '../../types/auth';
import type { BrandConfig, IssuedCertificate } from '../../types/brand';
import type {
  Course,
  DriveImportedItem,
  PlatformStats,
  PaymentRecord,
  AccessGrantRecord,
  AdminAuditLog,
  WhatsAppConfig,
  WhatsAppNotification
} from '../../types/course';
import { getBrandConfig, saveBrandConfig } from '../../config/brandConfig';
import { authService } from '../../services/authService';
import { certificateService } from '../../services/certificateService';
import { courseService } from '../../services/courseService';
import { googleDriveService } from '../../services/googleDriveService';
import { paymentService, TANZANIA_PAYMENT_CHANNELS, type AzamPayMerchantConfig } from '../../services/paymentService';
import { whatsappService, OFFICIAL_WHATSAPP_PHONE, OFFICIAL_WHATSAPP_LINK } from '../../services/whatsappService';
import { emailService, type EmailLogRecord } from '../../services/emailService';
import { storageService, type StorageMetrics, type StorageBucket } from '../../services/storageService';
import { telemetryService, type SubsystemHealth, type SystemErrorLog } from '../../services/telemetryService';
import { megaCatalogService } from '../../services/megaCatalogService';
import { CourseBuilderModal } from './CourseBuilderModal';
import { AdminAuthGate } from './AdminAuthGate';

interface AdminDashboardProps {
  currentUser: UserProfile | null;
  onOpenCourse?: (courseId: string) => void;
  onLoginAsAdmin?: (user: UserProfile) => void;
  onExitAdmin?: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  currentUser, 
  onOpenCourse,
  onLoginAsAdmin,
  onExitAdmin
}) => {
  const [activeTab, setActiveTab] = useState<
    'courses' | 'payments' | 'access' | 'whatsapp' | 'emails' | 'instructors' | 'drive' | 'analytics' | 'students' | 'certificates' | 'brand' | 'content' | 'health'
  >('courses');
  const [showAdminCertPreview, setShowAdminCertPreview] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [brandConfig, setBrandConfig] = useState<BrandConfig>(getBrandConfig());
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  // Telemetry & Cloud Storage State
  const [subsystems, setSubsystems] = useState<SubsystemHealth[]>([]);
  const [storageMetrics, setStorageMetrics] = useState<StorageMetrics | null>(null);
  const [systemErrors, setSystemErrors] = useState<SystemErrorLog[]>(telemetryService.getRecentErrors());
  const [selectedUploadBucket, setSelectedUploadBucket] = useState<StorageBucket>('eloheim-course-assets');
  const [testUploadResult, setTestUploadResult] = useState<string | null>(null);
  const [isUploadingTestFile, setIsUploadingTestFile] = useState(false);

  // Email Desk State (Section 16)
  const [emailLogs, setEmailLogs] = useState<EmailLogRecord[]>(emailService.getLogs());
  const [testEmailRecipient, setTestEmailRecipient] = useState('');
  const [emailFeedback, setEmailFeedback] = useState<string | null>(null);

  // Payments & Access State
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [azamConfig, setAzamConfig] = useState<AzamPayMerchantConfig>(() => paymentService.getAzamPayConfig());
  const [accessGrants, setAccessGrants] = useState<AccessGrantRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);
  const [paymentSearch, setPaymentSearch] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>('all');

  // Manual Access Grant Form State
  const [grantStudentEmail, setGrantStudentEmail] = useState('');
  const [grantStudentName, setGrantStudentName] = useState('');
  const [grantCourseId, setGrantCourseId] = useState('course-cyber-net-02');
  const [grantType, setGrantType] = useState<AccessGrantRecord['grantType']>('manual_complimentary');
  const [grantNotes, setGrantNotes] = useState('');
  const [grantDurationDays, setGrantDurationDays] = useState(365);

  // Manual Verify Payment Modal State
  const [selectedPaymentToVerify, setSelectedPaymentToVerify] = useState<PaymentRecord | null>(null);
  const [verifyNotes, setVerifyNotes] = useState('');
  const [verifyTransactionId, setVerifyTransactionId] = useState('');

  // WhatsApp Config State
  const [waConfig, setWaConfig] = useState<WhatsAppConfig>(whatsappService.getConfig());
  const [waLogs, setWaLogs] = useState<WhatsAppNotification[]>([]);

  // Course Builder & Directory Filter State
  const [builderOpen, setBuilderOpen] = useState(false);
  const [courseToEdit, setCourseToEdit] = useState<Course | null>(null);
  const [adminCourseSearch, setAdminCourseSearch] = useState('');
  const [adminCollectionFilter, setAdminCollectionFilter] = useState('all');
  const [adminCourseLimit, setAdminCourseLimit] = useState(24);

  // MEGA Lesson Media Uploader & Google Drive Stream Binder State
  const [selectedMegaCourseId, setSelectedMegaCourseId] = useState('mega-xbsW1RxT');
  const [selectedMegaLessonId, setSelectedMegaLessonId] = useState('');
  const [megaUploadMsg, setMegaUploadMsg] = useState<string | null>(null);
  const [isUploadingMegaMedia, setIsUploadingMegaMedia] = useState(false);
  const [megaLoadedTick, setMegaLoadedTick] = useState(0);
  const [driveManifestInput, setDriveManifestInput] = useState('');

  // Google Drive Importer State
  const [driveFolderInput, setDriveFolderInput] = useState('https://drive.google.com/drive/folders/10pMbnZwOCaDoqImdtXMWCn59Fu7BMDOF');
  const [discoveredItems, setDiscoveredItems] = useState<DriveImportedItem[]>([]);
  const [scanningDrive, setScanningDrive] = useState(false);
  const [targetCourseId, setTargetCourseId] = useState<string>('course-cyber-net-02');
  const [importStatus, setImportStatus] = useState<string | null>(null);

  // Authorization check
  const isAuthorized = currentUser && (currentUser.role === 'admin' || currentUser.role === 'instructor');

  useEffect(() => {
    if (isAuthorized) {
      loadData();
    }
  }, [isAuthorized]);

  const loadData = async () => {
    const courseList = courseService.getAllCourses();
    setCourses(courseList);
    setStats(courseService.getPlatformStats());

    const userList = await authService.getAllUsers();
    setUsers(userList);

    // Load payments, access grants, audit logs, and WhatsApp logs
    setPayments(paymentService.getAllPayments());
    setAccessGrants(paymentService.getAllAccessGrants());
    setAuditLogs(paymentService.getAuditLogs());
    setWaConfig(whatsappService.getConfig());
    setWaLogs(whatsappService.getNotifications());

    // Load Telemetry & Storage Metrics
    telemetryService.getSubsystemHealth().then(setSubsystems);
    storageService.getStorageMetrics().then(setStorageMetrics);
    setSystemErrors(telemetryService.getRecentErrors());
  };

  const handleOpenNewCourse = () => {
    setCourseToEdit(null);
    setBuilderOpen(true);
  };

  const handleEditCourse = (course: Course) => {
    setCourseToEdit(course);
    setBuilderOpen(true);
  };

  const handleSaveCourse = (savedCourse: Course) => {
    if (courseToEdit) {
      courseService.updateCourse(savedCourse.id, savedCourse);
      setSaveStatus(`Course "${savedCourse.title}" successfully updated.`);
    } else {
      courseService.createCourse(savedCourse);
      setSaveStatus(`New course "${savedCourse.title}" successfully created and saved.`);
    }
    loadData();
    setTimeout(() => setSaveStatus(null), 4000);
  };

  const handleDeleteCourse = (courseId: string) => {
    if (courseId === 'course-net-01' || courseId === 'course-cyber-net-02') {
      alert('Flagship core courses cannot be deleted.');
      return;
    }
    if (confirm('Are you sure you want to delete this course? All modules and lessons will be removed.')) {
      courseService.deleteCourse(courseId);
      loadData();
      setSaveStatus('Course deleted.');
      setTimeout(() => setSaveStatus(null), 3000);
    }
  };

  const handleSubmitReview = (course: Course) => {
    courseService.submitForApproval(course.id);
    setSaveStatus(`Course "${course.title}" submitted for academic review.`);
    loadData();
    setTimeout(() => setSaveStatus(null), 3000);
  };

  const handleApproveCourse = (course: Course) => {
    courseService.approveCourse(course.id, currentUser?.fullName || 'Institutional Academic Board');
    courseService.publishCourse(course.id);
    setSaveStatus(`Course "${course.title}" approved & published live for students.`);
    loadData();
    setTimeout(() => setSaveStatus(null), 4000);
  };

  const handlePublishCourse = (course: Course) => {
    courseService.publishCourse(course.id);
    setSaveStatus(`Course "${course.title}" published to student discovery catalog.`);
    loadData();
    setTimeout(() => setSaveStatus(null), 3000);
  };

  const handleArchiveCourse = (course: Course) => {
    courseService.archiveCourse(course.id);
    setSaveStatus(`Course "${course.title}" archived.`);
    loadData();
    setTimeout(() => setSaveStatus(null), 3000);
  };

  // Google Drive Scan & Import
  const handleScanDrive = async () => {
    setScanningDrive(true);
    setImportStatus(null);
    try {
      const items = await googleDriveService.discoverFolderContents(driveFolderInput);
      setDiscoveredItems(items);
      setImportStatus(`Discovered ${items.length} files in Google Drive folder.`);
    } catch {
      setImportStatus('Failed to retrieve contents from the provided Google Drive link.');
    } finally {
      setScanningDrive(false);
    }
  };

  const handleToggleSelectItem = (id: string) => {
    setDiscoveredItems(items =>
      items.map(item => item.id === id ? { ...item, selected: !item.selected } : item)
    );
  };

  const handleSelectAll = (select: boolean) => {
    setDiscoveredItems(items => items.map(item => ({ ...item, selected: select })));
  };

  const handleExecuteImport = () => {
    const selected = discoveredItems.filter(i => i.selected);
    if (selected.length === 0) {
      alert('Please select at least one item to import.');
      return;
    }

    const course = courseService.getCourseById(targetCourseId);
    if (!course) {
      alert('Please select a valid target course.');
      return;
    }

    const targetModuleId = course.modules[0]?.id || 1;
    const nextOrder = (course.modules[0]?.lessons.length || 0) + 1;

    const newLessons = selected.map((item, idx) =>
      googleDriveService.createLessonFromDriveItem(item, course.id, targetModuleId, nextOrder + idx)
    );

    const updatedModules = [...course.modules];
    if (updatedModules.length === 0) {
      updatedModules.push({
        id: 1,
        courseId: course.id,
        title: 'Module 1: Imported Google Drive Lectures',
        description: 'Curriculum resources imported directly from Google Drive.',
        order: 1,
        lessons: newLessons
      });
    } else {
      updatedModules[0] = {
        ...updatedModules[0],
        lessons: [...updatedModules[0].lessons, ...newLessons]
      };
    }

    courseService.updateCourse(course.id, { modules: updatedModules });
    setImportStatus(`Successfully imported ${newLessons.length} lessons into "${course.title}".`);
    loadData();
    setTimeout(() => setImportStatus(null), 5000);
  };

  // Manual Verify Payment Execution
  const handleConfirmManualVerification = () => {
    if (!selectedPaymentToVerify || !currentUser) return;

    paymentService.manualVerifyPayment(
      selectedPaymentToVerify.id,
      currentUser.id,
      currentUser.fullName,
      verifyNotes.trim() || 'Verified via mobile money statement / cash voucher',
      verifyTransactionId.trim() || undefined
    );

    setSelectedPaymentToVerify(null);
    setVerifyNotes('');
    setVerifyTransactionId('');
    loadData();
    setSaveStatus('Payment successfully verified and course access unlocked.');
    setTimeout(() => setSaveStatus(null), 4000);
  };

  // Manual Access Grant Execution
  const handleGrantManualAccessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!grantStudentEmail.trim() || !currentUser) {
      alert('Please enter a student email address.');
      return;
    }

    const course = courses.find(c => c.id === grantCourseId);
    if (!course) {
      alert('Please select a valid course.');
      return;
    }

    const safeGrantType = (grantType === 'payment' ? 'manual_complimentary' : grantType) as
      | 'manual_complimentary'
      | 'scholarship'
      | 'special_enrollment';

    paymentService.grantManualAccess({
      studentId: `std-${Date.now().toString().slice(-6)}`,
      studentName: grantStudentName.trim() || grantStudentEmail.split('@')[0],
      studentEmail: grantStudentEmail.trim(),
      courseId: course.id,
      courseTitle: course.title,
      grantType: safeGrantType,
      adminId: currentUser.id,
      adminName: currentUser.fullName,
      notes: grantNotes.trim() || 'Granted via Admin Manual Access Control',
      durationDays: grantDurationDays
    });

    setGrantStudentEmail('');
    setGrantStudentName('');
    setGrantNotes('');
    loadData();
    setSaveStatus(`Access to "${course.title}" granted successfully.`);
    setTimeout(() => setSaveStatus(null), 4000);
  };

  // Revoke Access
  const handleRevokeAccess = (grant: AccessGrantRecord) => {
    if (!currentUser) return;
    const reason = prompt(`Enter reason for revoking access for ${grant.studentName}:`, 'Course access expired / Administrative review');
    if (!reason) return;

    paymentService.revokeAccess(grant.id, currentUser.id, currentUser.fullName, reason);
    loadData();
    setSaveStatus(`Access revoked for ${grant.studentName}. Previous student progress is preserved.`);
    setTimeout(() => setSaveStatus(null), 4000);
  };

  // Extend Access
  const handleExtendAccess = (grant: AccessGrantRecord) => {
    if (!currentUser) return;
    paymentService.extendAccess(grant.id, 90, currentUser.id, currentUser.fullName);
    loadData();
    setSaveStatus(`Access extended by 90 days for ${grant.studentName}.`);
    setTimeout(() => setSaveStatus(null), 4000);
  };

  // Save WhatsApp Config
  const handleSaveWhatsAppConfig = () => {
    whatsappService.saveConfig(waConfig);
    setSaveStatus('WhatsApp configuration updated.');
    setTimeout(() => setSaveStatus(null), 3000);
  };

  // Brand Management
  const handleSaveBrand = (e: React.FormEvent) => {
    e.preventDefault();
    saveBrandConfig(brandConfig);
    setSaveStatus('Brand settings successfully updated and persisted across the platform.');
    setTimeout(() => setSaveStatus(null), 3500);
  };

  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setBrandConfig(prev => ({
          ...prev,
          signatureImageUrl: base64,
          isAuthenticSignatureSupplied: true
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClearSignature = () => {
    setBrandConfig(prev => ({
      ...prev,
      signatureImageUrl: undefined,
      isAuthenticSignatureSupplied: false
    }));
  };

  const handleTestFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingTestFile(true);
    setTestUploadResult(null);

    const validation = storageService.validateFile(file, { maxSizeBytes: 20 * 1024 * 1024 });
    if (!validation.valid) {
      setTestUploadResult(`Validation Error: ${validation.error}`);
      setIsUploadingTestFile(false);
      return;
    }

    const uniquePath = `test-uploads/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const res = await storageService.uploadAsset({
      bucket: selectedUploadBucket,
      path: uniquePath,
      file,
      contentType: file.type
    });

    if (res.ok) {
      setTestUploadResult(`Asset uploaded successfully to bucket [${res.bucket}]!\nPath: ${res.path}\nPublic URL: ${res.publicUrl}`);
      storageService.getStorageMetrics().then(setStorageMetrics);
    } else {
      setTestUploadResult(`Upload failed: ${res.error || 'Network error'}`);
    }
    setIsUploadingTestFile(false);
  };

  const handleMegaLessonFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedMegaLessonId) return;

    setIsUploadingMegaMedia(true);
    setMegaUploadMsg(null);
    const cleanPath = `mega-courses/${selectedMegaCourseId}/${selectedMegaLessonId}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const res = await storageService.uploadAsset({
      bucket: 'eloheim-course-assets',
      path: cleanPath,
      file,
      contentType: file.type
    });

    if (res.ok) {
      megaCatalogService.attachUploadedMedia(selectedMegaLessonId, res.publicUrl, file.name);
      setMegaUploadMsg(`Uploaded & bound "${file.name}" to lesson ${selectedMegaLessonId}!\nActive Stream URL: ${res.publicUrl}`);
      setMegaLoadedTick(t => t + 1);
    } else {
      setMegaUploadMsg(`Upload failed: ${res.error || 'Storage error'}`);
    }
    setIsUploadingMegaMedia(false);
  };

  const handleBindCourseDriveManifest = async () => {
    const raw = driveManifestInput.trim();
    if (!raw) return;

    await megaCatalogService.ensureCatalogLoaded();
    const mods = megaCatalogService.getCourseModulesSync(selectedMegaCourseId);
    const flatLessons = mods.flatMap(m => m.lessons);
    if (flatLessons.length === 0) {
      setMegaUploadMsg('Selected course has 0 lessons loaded. Please load the course catalog first.');
      return;
    }

    const bindings: Record<string, { driveFileId?: string; videoUrl?: string; fileName?: string; boundAt: string }> = {};
    const now = new Date().toISOString();
    let matchedCount = 0;

    // 1. Try JSON manifest ([{ name, id }]) from rclone lsjson or Apps Script
    if (raw.startsWith('[') || raw.startsWith('{')) {
      try {
        const parsed = JSON.parse(raw);
        const list: { name?: string; Name?: string; id?: string; ID?: string; url?: string }[] = Array.isArray(parsed)
          ? parsed
          : (parsed.files || parsed.items || []);

        const norm = (s: string) => s.toLowerCase().replace(/\.[^.]+$/, '').replace(/[^a-z0-9]+/g, '');
        for (const item of list) {
          const itemName = item.name || item.Name || '';
          const itemId = item.id || item.ID || item.url?.match(/\/d\/([a-zA-Z0-9_-]+)/)?.[1] || '';
          if (!itemId && !item.url) continue;
          const cleanItem = norm(itemName);
          const hit =
            flatLessons.find(l => norm(l.title) === cleanItem || norm(l.id) === cleanItem) ||
            flatLessons.find(l => cleanItem && (norm(l.title).includes(cleanItem) || cleanItem.includes(norm(l.title))));
          if (hit) {
            bindings[hit.id] = {
              driveFileId: itemId || undefined,
              videoUrl: item.url || (itemId ? `https://drive.google.com/file/d/${itemId}/preview` : undefined),
              fileName: itemName || hit.title,
              boundAt: now
            };
            matchedCount++;
          }
        }
      } catch (err) {
        setMegaUploadMsg(`Invalid JSON manifest: ${err instanceof Error ? err.message : 'parse error'}`);
        return;
      }
    } else {
      // 2. Sequential newline-separated Google Drive / single-file embed URLs mapped 1-to-1 to lessons
      const lines = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      const videoLessons = flatLessons.filter(l => l.contentType === 'video' || l.order >= 1);
      lines.forEach((line, idx) => {
        const target = videoLessons[idx];
        if (!target) return;
        if (line.includes('mega.nz/folder/')) return; // Security guard: block root folder links
        const driveId = line.match(/\/d\/([a-zA-Z0-9_-]+)/)?.[1] || line.match(/[?&]id=([a-zA-Z0-9_-]+)/)?.[1];
        bindings[target.id] = {
          driveFileId: driveId || undefined,
          videoUrl: driveId ? `https://drive.google.com/file/d/${driveId}/preview` : line,
          fileName: target.title,
          boundAt: now
        };
        matchedCount++;
      });
    }

    if (matchedCount === 0) {
      setMegaUploadMsg('No lessons matched the provided manifest/URLs. Ensure JSON entries have "name" + "id" or paste one Drive /preview URL per line.');
      return;
    }

    megaCatalogService.attachCourseDriveStreams(selectedMegaCourseId, bindings);
    setMegaLoadedTick(t => t + 1);
    setMegaUploadMsg(`Successfully bound ${matchedCount} isolated embedded stream(s) to course ${selectedMegaCourseId}. Students now stream directly in-app without accessing MEGA!`);
    setDriveManifestInput('');
  };

  const handleImportDriveManifestFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await megaCatalogService.ensureCatalogLoaded();
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) {
        setDriveManifestInput(text);
        setMegaUploadMsg(`Loaded single-course JSON array from "${file.name}". Click "Bind Google Drive Streams to Course" to apply to ${selectedMegaCourseId}.`);
      } else if (parsed && typeof parsed === 'object') {
        const res = megaCatalogService.importDriveStreamsManifestJson(parsed);
        setMegaLoadedTick(t => t + 1);
        setMegaUploadMsg(`Imported global manifest "${file.name}": ${res.streamsImported} Drive stream(s) across ${res.coursesImported} course(s) are now active in InteractiveVideoPlayer!`);
      }
    } catch (err) {
      setMegaUploadMsg(`Manifest JSON error: ${err instanceof Error ? err.message : 'invalid file'}`);
    }
    e.target.value = '';
  };

  const handleDownloadMergedStreamsManifest = () => {
    const merged = megaCatalogService.exportAllDriveStreamsManifest();
    const blob = new Blob([JSON.stringify(merged, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'drive-course-streams.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isAuthorized) {
    return (
      <AdminAuthGate
        onSuccess={(user) => {
          if (onLoginAsAdmin) {
            onLoginAsAdmin(user);
          }
        }}
        onCancel={onExitAdmin}
      />
    );
  }

  // Filtered Payments
  const filteredPayments = payments.filter(p => {
    if (paymentStatusFilter !== 'all' && p.status !== paymentStatusFilter) return false;
    if (paymentSearch.trim()) {
      const q = paymentSearch.toLowerCase();
      return (
        p.studentName.toLowerCase().includes(q) ||
        p.studentEmail.toLowerCase().includes(q) ||
        p.paymentReference.toLowerCase().includes(q) ||
        p.courseTitle.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalRevenueTzs = payments
    .filter(p => p.status === 'successful' || p.status === 'manually_verified')
    .reduce((sum, p) => sum + p.amountTzs, 0);

  const allCerts = certificateService.getAllCertificates();

  // CSV Export Helper (Section 13)
  const exportDataToCsv = (filename: string, headers: string[], rows: (string | number)[][]) => {
    const csvContent = [headers.join(','), ...rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Test Email Triggers (Section 16)
  const handleSendTestProgressReport = async () => {
    if (!testEmailRecipient.trim()) {
      setEmailFeedback('Please enter a valid recipient email address.');
      return;
    }
    const dummyProfile: UserProfile = {
      id: 'test-usr-' + Date.now().toString(36),
      studentId: 'EA-STU-9900',
      fullName: testEmailRecipient.split('@')[0],
      email: testEmailRecipient.trim(),
      role: 'student',
      enrolledAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      isEmailVerified: true
    };
    const res = await emailService.sendWeeklyProgressReport({
      student: dummyProfile,
      courseTitle: 'Networking Basics – From Zero to Practical Networking',
      progressPercentage: 68,
      completedModulesCount: 11,
      completedLessonsCount: 44,
      completedLabsCount: 8,
      totalStudyHours: 15,
      recommendedNextActivity: 'Module 12: Router Configuration & Default Gateways',
      courseUrl: 'https://lambert2404.github.io/elohim-academy-lms/'
    });
    setEmailLogs(emailService.getLogs());
    setEmailFeedback(res.message);
    setTimeout(() => setEmailFeedback(null), 5000);
  };

  const handleSendTestCertificate = async () => {
    if (!testEmailRecipient.trim()) {
      setEmailFeedback('Please enter a valid recipient email address.');
      return;
    }
    const dummyProfile: UserProfile = {
      id: 'test-usr-' + Date.now().toString(36),
      studentId: 'EA-STU-9900',
      fullName: testEmailRecipient.split('@')[0],
      email: testEmailRecipient.trim(),
      role: 'student',
      enrolledAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      isEmailVerified: true
    };
    const certId = 'EA-NET-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
    const certRecord: IssuedCertificate = {
      certificateId: certId,
      studentId: dummyProfile.studentId,
      studentName: dummyProfile.fullName,
      courseTitle: 'Networking Basics – From Zero to Practical Networking',
      completionDate: new Date().toISOString().slice(0, 10),
      score: 94,
      status: 'valid',
      verificationUrl: `https://lambert2404.github.io/elohim-academy-lms/?verify=${certId}`,
      founderName: 'Dr. S. K. Elohim',
      founderDesignation: 'Founder, Elohim Academy'
    };
    const res = await emailService.sendCertificateDeliveryEmail({
      student: dummyProfile,
      certificate: certRecord,
      verificationUrl: `https://lambert2404.github.io/elohim-academy-lms/?verify=${certId}`
    });
    setEmailLogs(emailService.getLogs());
    setEmailFeedback(res.message);
    setTimeout(() => setEmailFeedback(null), 5000);
  };

  const handleRetryEmail = async (logId: string) => {
    await emailService.retryEmail(logId);
    setEmailLogs(emailService.getLogs());
    setEmailFeedback('Email requeued for delivery.');
    setTimeout(() => setEmailFeedback(null), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 animate-in fade-in font-sans">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-8 text-white relative overflow-hidden shadow-2xl border border-slate-800">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                <Lock className="w-3.5 h-3.5" />
                Multi-Course LMS Master Control
              </span>
              <span className="text-xs text-cyan-400 font-mono">
                Admissions Desk: {OFFICIAL_WHATSAPP_PHONE}
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">Elohim Academy Administration</h1>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Comprehensive institutional management: Course catalog, mobile money payments, manual access control, WhatsApp automation, and academic credentials.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleOpenNewCourse}
              className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Course</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 bg-slate-800/80 px-3.5 py-2 rounded-xl border border-slate-700 text-xs">
              <span className="text-slate-400">Staff:</span>
              <span className="font-semibold text-blue-400">{currentUser?.fullName}</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-600/30 text-blue-300 border border-blue-500/30">
                {currentUser?.role}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Global Status Alert */}
      {saveStatus && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-xs text-emerald-300 flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span className="font-medium">{saveStatus}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-800 gap-4 text-xs font-semibold overflow-x-auto pb-1">
        {[
          { id: 'courses', label: `Courses (${courses.length})`, icon: BookOpen },
          { id: 'payments', label: `Payments & Revenue`, icon: CreditCard },
          { id: 'access', label: `Manual Access (${accessGrants.length})`, icon: UserCheck },
          { id: 'emails', label: `Email Desk & Reports`, icon: Mail },
          { id: 'instructors', label: `Faculty & Staff`, icon: GraduationCap },
          { id: 'whatsapp', label: `WhatsApp Desk`, icon: MessageSquare },
          { id: 'drive', label: `Drive & MEGA Importer`, icon: FolderDown },
          { id: 'analytics', label: `Analytics`, icon: BarChart3 },
          { id: 'students', label: `Cohort (${users.length})`, icon: Users },
          { id: 'certificates', label: `Certificates (${allCerts.length})`, icon: Award },
          { id: 'brand', label: `Institution Brand`, icon: Settings },
          { id: 'content', label: `Content & Sandbox`, icon: Wrench },
          { id: 'health', label: `Health & Storage`, icon: Activity }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-3 border-b-2 flex items-center gap-2 transition whitespace-nowrap px-1 ${
                isActive
                  ? 'border-cyan-400 text-cyan-400 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: COURSES MANAGEMENT */}
      {activeTab === 'courses' && (() => {
        const collections = Array.from(new Set(courses.map(c => c.providerCollection || 'Elohim Academy Core')));
        const filteredAdminCourses = courses.filter(c => {
          if (adminCollectionFilter !== 'all' && (c.providerCollection || 'Elohim Academy Core') !== adminCollectionFilter) return false;
          if (adminCourseSearch.trim()) {
            const q = adminCourseSearch.toLowerCase();
            return c.title.toLowerCase().includes(q) || (c.providerCollection || '').toLowerCase().includes(q) || c.category.toLowerCase().includes(q);
          }
          return true;
        });
        const shownAdminCourses = filteredAdminCourses.slice(0, adminCourseLimit);
        return (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Active Curriculum Directory ({filteredAdminCourses.length} of {courses.length} Courses)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Each course from the MEGA archive is isolated independently by its exact folder name (zero cross-course mixing).
              </p>
            </div>
            <button
              onClick={handleOpenNewCourse}
              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs transition shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Course</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={adminCourseSearch}
                onChange={(e) => {
                  setAdminCourseSearch(e.target.value);
                  setAdminCourseLimit(24);
                }}
                placeholder="Search 130+ courses by title, category, or MEGA folder collection..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
              />
            </div>
            <select
              value={adminCollectionFilter}
              onChange={(e) => {
                setAdminCollectionFilter(e.target.value);
                setAdminCourseLimit(24);
              }}
              className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold"
            >
              <option value="all">All Collections ({courses.length})</option>
              {collections.map(col => (
                <option key={col} value={col}>{col}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {shownAdminCourses.map(course => (
              <div
                key={course.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between overflow-hidden"
              >
                <div className="relative h-40 bg-slate-950 overflow-hidden">
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="w-full h-full object-cover opacity-60"
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-950/80 text-cyan-400 border border-cyan-500/30">
                      {course.category}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${course.isFree ? 'bg-cyan-500/20 text-cyan-300' : 'bg-amber-500/20 text-amber-300'}`}>
                      {course.isFree ? 'FREE' : `TZS ${(course.priceTzs || 65000).toLocaleString()}`}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                      course.status === 'published' 
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' 
                        : course.status === 'approved'
                        ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                        : course.status === 'pending_review'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse'
                        : course.status === 'archived'
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                        : 'bg-slate-700/60 text-slate-300 border-slate-600'
                    }`}>
                      {course.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {course.subtitle || course.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500">
                      {course.moduleCount ?? course.modules.length} Modules
                      {course.lessonCount ? ` • ${course.lessonCount} Lessons` : ''}
                    </span>
                    <div className="flex items-center gap-2">
                      {onOpenCourse && (
                        <button
                          onClick={() => onOpenCourse(course.id)}
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 flex items-center gap-1"
                        >
                          <Play className="w-3 h-3" />
                          <span>View</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleEditCourse(course)}
                        className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
                      >
                        Edit
                      </button>

                      {course.status === 'draft' && (
                        <>
                          <button
                            onClick={() => handleSubmitReview(course)}
                            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
                            title="Submit to Academic Reviewer"
                          >
                            Submit Review
                          </button>
                          {currentUser?.role === 'admin' && (
                            <button
                              onClick={() => handleApproveCourse(course)}
                              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs"
                              title="Approve & Publish Live"
                            >
                              Approve & Publish
                            </button>
                          )}
                        </>
                      )}
                      {course.status === 'pending_review' && (
                        <button
                          onClick={() => handleApproveCourse(course)}
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white shadow-xs"
                          title="Approve & Publish Live to Student Catalog"
                        >
                          Approve & Publish
                        </button>
                      )}
                      {course.status === 'approved' && (
                        <button
                          onClick={() => handlePublishCourse(course)}
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs"
                          title="Publish Course to Catalog"
                        >
                          Publish
                        </button>
                      )}
                      {course.status === 'published' && (
                        <button
                          onClick={() => handleArchiveCourse(course)}
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
                          title="Archive Course"
                        >
                          Archive
                        </button>
                      )}
                      {course.status === 'archived' && (
                        <button
                          onClick={() => handlePublishCourse(course)}
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                          title="Republish Course"
                        >
                          Republish
                        </button>
                      )}
                      {course.id !== 'course-net-01' && course.id !== 'course-cyber-net-02' && (
                        <button
                          onClick={() => handleDeleteCourse(course.id)}
                          className="p-1 rounded text-rose-400 hover:bg-rose-500/20"
                          title="Delete Course"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {filteredAdminCourses.length > adminCourseLimit && (
            <div className="text-center pt-2">
              <button
                onClick={() => setAdminCourseLimit(l => l + 24)}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs font-bold border border-slate-700 transition"
              >
                Show More Courses ({filteredAdminCourses.length - adminCourseLimit} remaining)
              </button>
            </div>
          )}
        </div>
        );
      })()}

      {/* TAB 2: PAYMENTS & MOBILE MONEY MANAGEMENT */}
      {activeTab === 'payments' && (
        <div className="space-y-6">
          {/* Revenue KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl space-y-1">
              <span className="text-xs text-slate-400 font-medium">Total Verified Revenue</span>
              <div className="text-2xl font-black text-cyan-400 font-mono">
                TZS {totalRevenueTzs.toLocaleString()}
              </div>
              <span className="text-[11px] text-slate-500">M-Pesa, Mixx, Airtel, HaloPesa & Cash</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl space-y-1">
              <span className="text-xs text-slate-400 font-medium">Total Transactions</span>
              <div className="text-2xl font-black text-white font-mono">{payments.length}</div>
              <span className="text-[11px] text-emerald-400">
                {payments.filter(p => p.status === 'successful' || p.status === 'manually_verified').length} successful unlocks
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl space-y-1">
              <span className="text-xs text-slate-400 font-medium">Pending Verifications</span>
              <div className="text-2xl font-black text-amber-400 font-mono">
                {payments.filter(p => p.status === 'pending').length}
              </div>
              <span className="text-[11px] text-amber-400/80">Awaiting SMS or bank confirmation</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl space-y-1">
              <span className="text-xs text-slate-400 font-medium">Channels Supported</span>
              <div className="text-xs font-bold text-slate-300 pt-1 space-y-0.5">
                {Object.values(TANZANIA_PAYMENT_CHANNELS).map(ch => (
                  <div key={ch.id} className="flex justify-between text-[11px]">
                    <span className="text-slate-400">{ch.shortName}:</span>
                    {ch.id === 'azampesa' ? (
                      <span className={`font-mono ${paymentService.isAzamPayConfigured() ? 'text-indigo-400' : 'text-amber-400'}`}>
                        {paymentService.isAzamPayConfigured() ? `Active (${azamConfig.environment})` : 'Awaiting Config'}
                      </span>
                    ) : (
                      <span className="text-emerald-400 font-mono">Manual / WhatsApp</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* AzamPay Merchant Gateway Configuration (Non-Secret Proxy Settings Only) */}
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>AzamPay (Azam Pesa) Merchant Configuration</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Connect your deployed Supabase Edge Function proxy (<code className="text-cyan-300">azampay-checkout</code>). ClientSecret and X-API-KEY stay strictly server-side in environment variables.
                </p>
              </div>
              <span className={`text-[11px] font-bold px-3 py-1 rounded-full border self-start ${
                paymentService.isAzamPayConfigured()
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
              }`}>
                {paymentService.isAzamPayConfigured() ? 'Gateway Ready' : 'Awaiting Merchant Configuration'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-semibold block">Environment</label>
                <select
                  value={azamConfig.environment}
                  onChange={(e) => setAzamConfig({ ...azamConfig, environment: e.target.value as 'sandbox' | 'production' })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                >
                  <option value="sandbox">Sandbox (sandbox.azampay.co.tz)</option>
                  <option value="production">Production (checkout.azampay.co.tz)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold block">Registered Merchant App Name</label>
                <input
                  type="text"
                  value={azamConfig.merchantAppName}
                  onChange={(e) => setAzamConfig({ ...azamConfig, merchantAppName: e.target.value })}
                  placeholder="ElohimAcademyLMS"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold block">Server Checkout Proxy URL</label>
                <input
                  type="url"
                  value={azamConfig.checkoutProxyUrl}
                  onChange={(e) => setAzamConfig({ ...azamConfig, checkoutProxyUrl: e.target.value })}
                  placeholder="https://<project>.supabase.co/functions/v1/azampay-checkout"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={azamConfig.enabled}
                  onChange={(e) => setAzamConfig({ ...azamConfig, enabled: e.target.checked })}
                  className="rounded border-slate-600 bg-slate-900 text-cyan-500"
                />
                <span>Enable AzamPay Checkout in Student Modal (requires valid server proxy URL)</span>
              </label>

              <button
                type="button"
                onClick={() => {
                  paymentService.saveAzamPayConfig(azamConfig);
                  setSaveStatus('AzamPay merchant proxy configuration saved cleanly.');
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition"
              >
                Save AzamPay Config
              </button>
            </div>
          </div>

          {/* Payment List & Filters */}
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={paymentSearch}
                  onChange={(e) => setPaymentSearch(e.target.value)}
                  placeholder="Search by student name, email, reference, or course..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={paymentStatusFilter}
                  onChange={(e) => setPaymentStatusFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="successful">Successful</option>
                  <option value="manually_verified">Manually Verified</option>
                  <option value="failed">Failed</option>
                </select>

                <button
                  onClick={loadData}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 flex items-center gap-1.5 transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/80 text-[11px] text-slate-400 uppercase font-bold tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="p-3">Ref & Date</th>
                    <th className="p-3">Student</th>
                    <th className="p-3">Course</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Channel</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 font-sans">
                  {filteredPayments.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-500">
                        No payment records matching the selected criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredPayments.map(p => (
                      <tr key={p.id} className="hover:bg-slate-900/50 transition">
                        <td className="p-3 font-mono">
                          <div className="text-white font-bold">{p.paymentReference}</div>
                          <div className="text-[10px] text-slate-500">{new Date(p.createdAt).toLocaleDateString()}</div>
                        </td>
                        <td className="p-3">
                          <div className="font-semibold text-white">{p.studentName}</div>
                          <div className="text-[10px] text-slate-400">{p.studentEmail}</div>
                        </td>
                        <td className="p-3 font-medium text-slate-200">{p.courseTitle}</td>
                        <td className="p-3 font-mono font-bold text-cyan-300">
                          TZS {p.amountTzs.toLocaleString()}
                        </td>
                        <td className="p-3 text-[11px] capitalize">{p.paymentMethod.replace('_', ' ')}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            p.status === 'successful' || p.status === 'manually_verified'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : p.status === 'pending'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          }`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="p-3">
                          {p.status === 'pending' && (
                            <button
                              onClick={() => {
                                setSelectedPaymentToVerify(p);
                                setVerifyNotes('');
                                setVerifyTransactionId('');
                              }}
                              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20"
                            >
                              Verify & Unlock
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MANUAL ACCESS CONTROL */}
      {activeTab === 'access' && (
        <div className="space-y-6">
          {/* Grant Access Form */}
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider">
              <UserCheck className="w-4 h-4" />
              <span>Grant Manual Course Access (Complimentary, Scholarship, Special Enrollment)</span>
            </div>

            <form onSubmit={handleGrantManualAccessSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">Student Email:</label>
                <input
                  type="email"
                  required
                  value={grantStudentEmail}
                  onChange={(e) => setGrantStudentEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">Student Full Name:</label>
                <input
                  type="text"
                  value={grantStudentName}
                  onChange={(e) => setGrantStudentName(e.target.value)}
                  placeholder="e.g. Amani Mwangi"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">Target Course:</label>
                <select
                  value={grantCourseId}
                  onChange={(e) => setGrantCourseId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">Grant Type:</label>
                <select
                  value={grantType}
                  onChange={(e) => setGrantType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                >
                  <option value="manual_complimentary">Complimentary Access</option>
                  <option value="scholarship">Full Scholarship</option>
                  <option value="special_enrollment">Special Cohort</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">Internal Notes & Justification:</label>
                <input
                  type="text"
                  value={grantNotes}
                  onChange={(e) => setGrantNotes(e.target.value)}
                  placeholder="e.g. Awarded academic scholarship for top performance in high school"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">Duration (Days):</label>
                <input
                  type="number"
                  min="1"
                  max="1095"
                  value={grantDurationDays}
                  onChange={(e) => setGrantDurationDays(Number(e.target.value) || 365)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2 px-4 rounded-xl font-bold text-xs bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition shadow-md shadow-cyan-500/20"
                >
                  Grant Course Access
                </button>
              </div>
            </form>
          </div>

          {/* Active Grants Table */}
          <div className="bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl space-y-2 p-6">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Active Course Access Grants ({accessGrants.length})</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/80 text-[11px] text-slate-400 uppercase font-bold tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="p-3">Student</th>
                    <th className="p-3">Course</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Granted By</th>
                    <th className="p-3">Expires</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {accessGrants.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-slate-500">
                        No manual access grants recorded yet.
                      </td>
                    </tr>
                  ) : (
                    accessGrants.map(grant => (
                      <tr key={grant.id} className="hover:bg-slate-900/50">
                        <td className="p-3">
                          <div className="font-bold text-white">{grant.studentName}</div>
                          <div className="text-[10px] text-slate-400">{grant.studentEmail}</div>
                        </td>
                        <td className="p-3 font-medium text-slate-200">{grant.courseTitle}</td>
                        <td className="p-3 capitalize">{grant.grantType.replace('_', ' ')}</td>
                        <td className="p-3 text-slate-400">{grant.grantedBy}</td>
                        <td className="p-3 font-mono text-[10px]">
                          {grant.expiresAt ? new Date(grant.expiresAt).toLocaleDateString() : 'Lifetime'}
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            grant.status === 'active'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          }`}>
                            {grant.status}
                          </span>
                        </td>
                        <td className="p-3">
                          {grant.status === 'active' && (
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleExtendAccess(grant)}
                                className="px-2 py-1 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 text-[10px] font-semibold"
                                title="Extend by 90 days"
                              >
                                +90 Days
                              </button>
                              <button
                                onClick={() => handleRevokeAccess(grant)}
                                className="px-2 py-1 rounded bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-[10px] font-semibold border border-rose-500/30"
                                title="Revoke access immediately (progress preserved)"
                              >
                                Revoke
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Audit Logs */}
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              <span>Access & Payment Audit Logs ({auditLogs.length})</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/80 text-[11px] text-slate-400 uppercase font-bold tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="p-3">Timestamp</th>
                    <th className="p-3">Staff Operator</th>
                    <th className="p-3">Action</th>
                    <th className="p-3">Target Details</th>
                    <th className="p-3">Reason / Justification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {auditLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-slate-500">
                        No administrative actions recorded yet.
                      </td>
                    </tr>
                  ) : (
                    auditLogs.map(log => (
                      <tr key={log.id} className="hover:bg-slate-900/50">
                        <td className="p-3 text-[11px] text-slate-500 whitespace-nowrap">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="p-3 font-semibold text-white">{log.adminName}</td>
                        <td className="p-3 font-mono text-[11px] text-cyan-400 uppercase">{log.action}</td>
                        <td className="p-3 text-slate-300">
                          {log.targetCourseTitle && <div>Course: {log.targetCourseTitle}</div>}
                          {log.targetStudentName && <div className="text-[10px] text-slate-400">{log.targetStudentName}</div>}
                        </td>
                        <td className="p-3 text-slate-400 italic text-[11px]">{log.reason || log.details}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: EMAIL DESK & AUTOMATED REPORTS (SECTION 16) */}
      {activeTab === 'emails' && (
        <div className="space-y-6">
          {/* Email Infrastructure Banner */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 border border-blue-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-2xl">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-black shadow-lg shadow-blue-500/30">
                <Mail className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-400">Institutional Email Engine</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30">
                    Resend / SendGrid / SMTP
                  </span>
                </div>
                <h2 className="text-xl font-bold text-white mt-1">Automated Progress Reports & Certificate Delivery</h2>
                <p className="text-xs text-slate-300 mt-1 max-w-xl">
                  Dispatches weekly progress summaries to students, confirms mobile money enrollments, and automatically emails official PDF certificates upon course completion.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto">
              <span className="text-xs px-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-300 font-mono">
                Sender: admissions@elohim.academy
              </span>
            </div>
          </div>

          {/* Test Dispatcher Console */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Send className="w-4 h-4 text-cyan-400" />
                  <span>On-Demand Test Email Dispatcher</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Verify template rendering and delivery queue without waiting for weekly cron cycles.
                </p>
              </div>
              {emailFeedback && (
                <span className="text-xs font-semibold px-3 py-1 rounded-lg bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 animate-in fade-in">
                  {emailFeedback}
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                value={testEmailRecipient}
                onChange={(e) => setTestEmailRecipient(e.target.value)}
                placeholder="Enter test recipient email (e.g. student@example.com)..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-cyan-500"
              />
              <button
                onClick={handleSendTestProgressReport}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Send Progress Digest</span>
              </button>
              <button
                onClick={handleSendTestCertificate}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Award className="w-3.5 h-3.5" />
                <span>Send Test Certificate</span>
              </button>
            </div>
          </div>

          {/* Delivery Logs Table */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-xl space-y-3 p-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Outbound Email Delivery Logs ({emailLogs.length})</h3>
                <p className="text-xs text-slate-400">Audit trail of all system-generated messages, recipient addresses, and provider dispatch receipts.</p>
              </div>
              <button
                onClick={() => setEmailLogs(emailService.getLogs())}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition text-xs flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh Logs</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="p-3">Timestamp</th>
                    <th className="p-3">Recipient</th>
                    <th className="p-3">Template / Type</th>
                    <th className="p-3">Subject</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {emailLogs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500">
                        No outbound emails dispatched yet. Trigger a test above to inspect delivery logging.
                      </td>
                    </tr>
                  ) : (
                    emailLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-800/40 transition">
                        <td className="p-3 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                          {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          <span className="block text-[10px] text-slate-600">{new Date(log.createdAt).toLocaleDateString()}</span>
                        </td>
                        <td className="p-3">
                          <div className="font-semibold text-white">{log.recipientName}</div>
                          <div className="text-[11px] font-mono text-cyan-400">{log.recipientEmail}</div>
                        </td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-800 text-slate-300 border border-slate-700">
                            {log.templateId}
                          </span>
                        </td>
                        <td className="p-3 max-w-xs truncate text-slate-300">
                          {log.subject}
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            log.status === 'sent' || log.status === 'delivered'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : log.status === 'queued'
                              ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          }`}>
                            {log.status}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => handleRetryEmail(log.id)}
                            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold transition"
                          >
                            Resend
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: FACULTY & INSTRUCTORS (SECTION 12) */}
      {activeTab === 'instructors' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Faculty & Course Instructors</h2>
              <p className="text-xs text-slate-400">
                Manage academic staff, assign course teaching responsibilities, and oversee student grading permissions.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-base">
                  DE
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Dr. S. K. Elohim</h3>
                  <p className="text-xs text-slate-400">Lead Academic Director & Network Architect</p>
                  <span className="text-[10px] font-mono text-cyan-400">admin@elohim.academy</span>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-800 text-xs text-slate-300 space-y-1">
                <div><strong>Assigned Courses:</strong> Networking Basics, Cyber Defense</div>
                <div><strong>Permissions:</strong> Full Institutional Administration & Assessment Certification</div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold text-base">
                  DM
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Prof. David K. Mensah</h3>
                  <p className="text-xs text-slate-400">Lead Instructor, CCNA & Cisco Academy Specialist</p>
                  <span className="text-[10px] font-mono text-cyan-400">instructor@elohim.academy</span>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-800 text-xs text-slate-300 space-y-1">
                <div><strong>Assigned Courses:</strong> Networking Basics – From Zero to Practical Networking</div>
                <div><strong>Permissions:</strong> Curriculum Authoring, Lab Configuration, Cohort Performance Review</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: WHATSAPP DESK & AUTOMATION */}
      {activeTab === 'whatsapp' && (
        <div className="space-y-6">
          {/* Official WhatsApp Card */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 border border-emerald-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-2xl">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-emerald-500/30">
                <MessageSquare className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-white">Official Elohim Academy WhatsApp</h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                    Live
                  </span>
                </div>
                <div className="text-sm font-mono text-emerald-400 font-bold">{OFFICIAL_WHATSAPP_PHONE}</div>
                <div className="text-xs text-slate-400 mt-1">
                  Click-to-chat links are pre-configured to generate customized messages with verified student and course enrollment references.
                </div>
              </div>
            </div>

            <a
              href={OFFICIAL_WHATSAPP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg transition"
            >
              <span>Test Chat Link</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          {/* Meta Cloud API Settings (Lowest Cost / Optional) */}
          <div className="p-6 rounded-3xl bg-slate-950 border border-slate-800 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Meta WhatsApp Business Cloud API Settings</h3>
                <p className="text-xs text-slate-400">
                  Optional direct server-to-server messaging via Meta Graph API. If disabled or unconfigured, the LMS automatically operates in 100% FREE wa.me direct chat mode.
                </p>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={waConfig.isApiEnabled}
                  onChange={(e) => setWaConfig({ ...waConfig, isApiEnabled: e.target.checked })}
                  className="rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500"
                />
                <span className="text-xs font-bold text-slate-300">Enable Cloud API</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">Phone Number ID:</label>
                <input
                  type="text"
                  value={waConfig.businessPhoneId || ''}
                  onChange={(e) => setWaConfig({ ...waConfig, businessPhoneId: e.target.value })}
                  placeholder="e.g. 1049283749283"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">WhatsApp Business Account ID (WABA):</label>
                <input
                  type="text"
                  value={waConfig.wabaId || ''}
                  onChange={(e) => setWaConfig({ ...waConfig, wabaId: e.target.value })}
                  placeholder="e.g. 948372648392"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">Permanent System User Access Token:</label>
                <input
                  type="password"
                  value={waConfig.accessToken || ''}
                  onChange={(e) => setWaConfig({ ...waConfig, accessToken: e.target.value })}
                  placeholder="EAAB..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={handleSaveWhatsAppConfig}
                className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition shadow-md shadow-cyan-500/20"
              >
                Save WhatsApp Configuration
              </button>
            </div>
          </div>

          {/* Delivery Logs */}
          <div className="p-6 rounded-3xl bg-slate-950 border border-slate-800 space-y-3 shadow-2xl">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              <span>WhatsApp Notification Dispatch Logs ({waLogs.length})</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/80 text-[11px] text-slate-400 uppercase font-bold tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="p-3">Timestamp</th>
                    <th className="p-3">Recipient</th>
                    <th className="p-3">Event Type</th>
                    <th className="p-3">Channel</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Message Preview</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {waLogs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-slate-500">
                        No WhatsApp notifications dispatched yet.
                      </td>
                    </tr>
                  ) : (
                    waLogs.map(log => (
                      <tr key={log.id} className="hover:bg-slate-900/50">
                        <td className="p-3 text-[11px] text-slate-500 whitespace-nowrap">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </td>
                        <td className="p-3">
                          <div className="font-bold text-white">{log.recipientName}</div>
                          <div className="text-[10px] text-emerald-400 font-mono">{log.recipientPhone}</div>
                        </td>
                        <td className="p-3 capitalize">{log.eventType.replace('_', ' ')}</td>
                        <td className="p-3 font-mono text-[10px]">
                          {log.channel === 'cloud_api' ? 'Meta Cloud API' : 'wa.me Direct Link'}
                        </td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                            {log.status}
                          </span>
                        </td>
                        <td className="p-3 text-[11px] text-slate-400 truncate max-w-xs">{log.messageBody}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: GOOGLE DRIVE IMPORTER */}
      {activeTab === 'drive' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Content Pipeline
            </span>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Google Drive Folder & Video Importer
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Paste any shared Google Drive folder URL to discover video lectures and automatically import them into course modules.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={driveFolderInput}
                onChange={(e) => setDriveFolderInput(e.target.value)}
                placeholder="https://drive.google.com/drive/folders/..."
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
            <button
              onClick={handleScanDrive}
              disabled={scanningDrive}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
            >
              {scanningDrive ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Scanning...
                </>
              ) : (
                <>
                  <FolderDown className="w-3.5 h-3.5" />
                  Scan & Discover Files
                </>
              )}
            </button>
          </div>

          {importStatus && (
            <div className="p-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-lg text-xs text-blue-800 dark:text-blue-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{importStatus}</span>
            </div>
          )}

          {discoveredItems.length > 0 && (
            <div className="space-y-4 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Discovered: {discoveredItems.length} Files
                  </span>
                  <button
                    onClick={() => handleSelectAll(true)}
                    className="text-blue-600 dark:text-blue-400 hover:underline text-[11px]"
                  >
                    Select All
                  </button>
                  <span className="text-slate-400">•</span>
                  <button
                    onClick={() => handleSelectAll(false)}
                    className="text-slate-500 hover:underline text-[11px]"
                  >
                    Deselect All
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Target Course:</span>
                  <select
                    value={targetCourseId}
                    onChange={(e) => setTargetCourseId(e.target.value)}
                    className="px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    {courses.map(c => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                  </select>

                  <button
                    onClick={handleExecuteImport}
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-semibold shadow-xs"
                  >
                    Import Selected ({discoveredItems.filter(i => i.selected).length})
                  </button>
                </div>
              </div>

              <div className="max-h-96 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-lg">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 uppercase font-semibold text-slate-500 sticky top-0">
                    <tr>
                      <th className="p-2.5 w-8">
                        <input
                          type="checkbox"
                          checked={discoveredItems.every(i => i.selected)}
                          onChange={(e) => handleSelectAll(e.target.checked)}
                          aria-label="Select all discovered files"
                        />
                      </th>
                      <th className="p-2.5">File Name</th>
                      <th className="p-2.5">Type</th>
                      <th className="p-2.5">Size</th>
                      <th className="p-2.5">Status</th>
                      <th className="p-2.5">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {discoveredItems.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                        <td className="p-2.5">
                          <input
                            type="checkbox"
                            checked={!!item.selected}
                            onChange={() => handleToggleSelectItem(item.id)}
                            aria-label={`Select ${item.name}`}
                          />
                        </td>
                        <td className="p-2.5 font-medium text-slate-800 dark:text-slate-200 flex items-center gap-2">
                          <Video className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <span className="truncate max-w-md">{item.name}</span>
                        </td>
                        <td className="p-2.5 font-mono text-[10px] text-slate-500">{item.mimeType}</td>
                        <td className="p-2.5 text-slate-500">{item.sizeFormatted}</td>
                        <td className="p-2.5">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                            {item.status}
                          </span>
                        </td>
                        <td className="p-2.5">
                          <a
                            href={item.drivePreviewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-semibold"
                          >
                            Preview
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MEGA Cloud Course Media Uploader */}
          <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">
                  MEGA Repository Integration (129 Extracted Courses)
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  MEGA Lecture Media Uploader & Cloud Sync
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Select any extracted MEGA course &amp; lesson and upload its MP4/PDF directly to Supabase Cloud Storage (`eloheim-course-assets`) for native HTML5 in-browser streaming.
                </p>
              </div>
              {!megaCatalogService.isCatalogLoaded() && (
                <button
                  onClick={() => megaCatalogService.ensureCatalogLoaded().then(() => setMegaLoadedTick(t => t + 1))}
                  className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shrink-0"
                >
                  Load MEGA Lesson Index
                </button>
              )}
            </div>

            {(() => {
              void megaLoadedTick;
              const megaCourses = courses.filter(c => c.id.startsWith('mega-'));
              const activeMegaMods = megaCatalogService.getCourseModulesSync(selectedMegaCourseId);
              const flatMegaLessons = activeMegaMods.flatMap(m => m.lessons.map(l => ({ ...l, moduleTitle: m.title })));

              return (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400">
                        1. Select MEGA Course ({megaCourses.length} independent courses)
                      </label>
                      <select
                        value={selectedMegaCourseId}
                        onChange={(e) => {
                          setSelectedMegaCourseId(e.target.value);
                          setSelectedMegaLessonId('');
                          if (!megaCatalogService.isCatalogLoaded()) {
                            megaCatalogService.ensureCatalogLoaded().then(() => setMegaLoadedTick(t => t + 1));
                          }
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                      >
                        {megaCourses.map(mc => (
                          <option key={mc.id} value={mc.id}>
                            {mc.title} ({mc.videoCount || 0} vids)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-400">
                        2. Select Target Lesson ({flatMegaLessons.length} lessons loaded)
                      </label>
                      <select
                        value={selectedMegaLessonId}
                        onChange={(e) => setSelectedMegaLessonId(e.target.value)}
                        onFocus={() => {
                          if (!megaCatalogService.isCatalogLoaded()) {
                            megaCatalogService.ensureCatalogLoaded().then(() => setMegaLoadedTick(t => t + 1));
                          }
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                      >
                        <option value="">-- Choose a Lesson to Upload Video/PDF --</option>
                        {flatMegaLessons.map(l => (
                          <option key={l.id} value={l.id}>
                            [{l.moduleTitle}] {l.title} {megaCatalogService.getUploadedMediaUrl(l.id) ? '✓ (Uploaded)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {selectedMegaLessonId && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-800">
                      <input
                        type="file"
                        accept="video/*,.mp4,.mkv,.webm,.pdf"
                        disabled={isUploadingMegaMedia}
                        onChange={handleMegaLessonFileUpload}
                        className="flex-1 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 file:mr-3 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-cyan-500 file:text-slate-950 hover:file:bg-cyan-400 cursor-pointer"
                      />
                      <span className="text-[11px] text-slate-400">
                        Target bucket: <code className="text-cyan-400">eloheim-course-assets</code>
                      </span>
                    </div>
                  )}

                  {/* Batch Google Drive Course Stream Binder (Zero-Leak Embedded Playback) */}
                  <div className="pt-3 border-t border-slate-800 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-xs font-bold text-emerald-300">
                          Batch Google Drive Stream Binder (Zero Cross-Course Exposure)
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          After running <code>scripts/mega-to-gdrive-zsecurity.ps1</code> or Colab transfer, paste the course&apos;s JSON manifest (<code>name</code> + <code>id</code>) or Drive video links (one per line) to bind all lessons to embedded <code>/preview</code> playback.
                        </p>
                      </div>
                      <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-cyan-300">
                        {megaCatalogService.getCourseStreamStats(selectedMegaCourseId).streamReadyCount} / {flatMegaLessons.length} Bound
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      value={driveManifestInput}
                      onChange={(e) => setDriveManifestInput(e.target.value)}
                      placeholder='Paste JSON [{"name": "001 Intro.mp4", "id": "1AbC..."}] OR newline-separated https://drive.google.com/file/d/.../view links'
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleBindCourseDriveManifest}
                        disabled={!driveManifestInput.trim()}
                        className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold transition"
                      >
                        Bind Google Drive Streams to Course
                      </button>
                      <label className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold cursor-pointer transition">
                        Import drive-course-streams.json
                        <input
                          type="file"
                          accept=".json,application/json"
                          onChange={handleImportDriveManifestFile}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={handleDownloadMergedStreamsManifest}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition"
                      >
                        Export Global Manifest JSON
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          megaCatalogService.clearCourseDriveStreams(selectedMegaCourseId);
                          setMegaLoadedTick(t => t + 1);
                          setMegaUploadMsg(`Cleared custom Drive bindings for ${selectedMegaCourseId}.`);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
                      >
                        Reset Course Stream Bindings
                      </button>
                    </div>
                  </div>

                  {megaUploadMsg && (
                    <div className="p-3 rounded-lg bg-slate-900 border border-cyan-500/40 text-xs font-mono text-cyan-300 whitespace-pre-wrap">
                      {megaUploadMsg}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* TAB 6: PLATFORM ANALYTICS */}
      {activeTab === 'analytics' && stats && (
        <div className="space-y-6">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">LMS Platform Performance Analytics</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live database metrics on active cohorts, course throughput, and certificate completions.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-xs text-slate-500 font-medium">Total Courses</span>
              <div className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 mt-2 font-mono">
                {stats.totalCourses}
              </div>
              <span className="text-[11px] text-blue-600 dark:text-blue-400 mt-1 block">
                {stats.publishedCourses} Published • {stats.draftCourses} Drafts
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-xs text-slate-500 font-medium">Active Students</span>
              <div className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 mt-2 font-mono">
                {stats.totalStudents}
              </div>
              <span className="text-[11px] text-slate-500 mt-1 block">
                Enrolled across all disciplines
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-xs text-slate-500 font-medium">Total Enrollments</span>
              <div className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 mt-2 font-mono">
                {stats.totalEnrollments}
              </div>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 block">
                {stats.courseCompletionRate}% Overall Completion Rate
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-xs text-slate-500 font-medium">Certificates Issued</span>
              <div className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 mt-2 font-mono">
                {allCerts.length}
              </div>
              <span className="text-[11px] text-amber-500 mt-1 block">
                Verified on Public Registry
              </span>
            </div>
          </div>

          {/* Institutional Data Exports (Section 13) */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Download className="w-4 h-4 text-emerald-400" />
                <span>Institutional Ledger & Cohort CSV Exports</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Download verified tabular records for external academic auditing, accounting, and compliance reporting.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => {
                  const headers = ['StudentID', 'FullName', 'Email', 'Role', 'EnrolledAt', 'Verified'];
                  const rows = users.map(u => [u.studentId, u.fullName, u.email, u.role, u.enrolledAt, u.isEmailVerified ? 'YES' : 'NO']);
                  exportDataToCsv('elohim_student_cohort', headers, rows);
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 border border-slate-700 transition"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" />
                <span>Export Students (.CSV)</span>
              </button>

              <button
                onClick={() => {
                  const headers = ['PaymentRef', 'EnrollmentRef', 'StudentName', 'Email', 'Course', 'AmountTZS', 'Status', 'Date'];
                  const rows = payments.map(p => [p.paymentReference, p.enrollmentReference, p.studentName, p.studentEmail, p.courseTitle, p.amountTzs, p.status, p.createdAt]);
                  exportDataToCsv('elohim_financial_ledger', headers, rows);
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 border border-slate-700 transition"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>Export Revenue Ledger (.CSV)</span>
              </button>

              <button
                onClick={() => {
                  const headers = ['CertificateID', 'StudentName', 'CourseTitle', 'Score', 'IssueDate', 'Status'];
                  const rows = allCerts.map(c => [c.certificateId, c.studentName, c.courseTitle, c.score, c.completionDate, c.status]);
                  exportDataToCsv('elohim_certificate_registry', headers, rows);
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 border border-slate-700 transition"
              >
                <Download className="w-3.5 h-3.5 text-amber-400" />
                <span>Export Credentials (.CSV)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: ENROLLED COHORT ROSTER */}
      {activeTab === 'students' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Registered Student Cohort</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Cohort learners, individual progress isolation, and completion standing.
              </p>
            </div>
            <button
              onClick={loadData}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold"
            >
              Refresh Roster
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">Student ID</th>
                  <th className="py-3 px-4">Full Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Enrolled Date</th>
                  <th className="py-3 px-4">Enrolled Courses</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map(u => {
                  const userEnrs = courseService.getUserEnrollments(u.id);

                  return (
                    <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-mono font-bold text-slate-800 dark:text-slate-200">
                        {u.studentId}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">
                        {u.fullName}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                        {u.email}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          u.role === 'admin'
                            ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300'
                            : u.role === 'instructor'
                            ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300'
                            : 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                        {u.enrolledAt}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-blue-600 dark:text-blue-400">
                          {userEnrs.length} Active Courses
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 8: ISSUED CERTIFICATES */}
      {activeTab === 'certificates' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Institutional Registry of Issued Credentials</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                All credentials verifiable via public verification portal.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAdminCertPreview(true)}
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold inline-flex items-center gap-1.5 self-start sm:self-auto transition"
            >
              <Award className="w-3.5 h-3.5" />
              <span>Preview White Certificate Template</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">Certificate ID</th>
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Student ID</th>
                  <th className="py-3 px-4">Completion Date</th>
                  <th className="py-3 px-4">Score</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {allCerts.map(c => (
                  <tr key={c.certificateId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono font-bold text-blue-600 dark:text-blue-400">
                      {c.certificateId}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">
                      {c.studentName}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-400">
                      {c.studentId}
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                      {c.completionDate}
                    </td>
                    <td className="py-3 px-4 font-bold text-emerald-600 dark:text-emerald-400">
                      {c.score}%
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        c.status === 'valid'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300'
                      }`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <a
                        href={c.verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 font-semibold"
                      >
                        Verify
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 9: BRAND ASSETS & SIGNATURE CONFIGURATION */}
      {activeTab === 'brand' && (
        <form onSubmit={handleSaveBrand} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-xs">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Institution Brand & Certificate Parameters</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Customize institution details, certificate signatory titles, and upload authentic founder signatures without editing code.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                Institution Name
              </label>
              <input
                type="text"
                value={brandConfig.academyName}
                onChange={(e) => setBrandConfig({ ...brandConfig, academyName: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                Tagline / Motto
              </label>
              <input
                type="text"
                value={brandConfig.tagline}
                onChange={(e) => setBrandConfig({ ...brandConfig, tagline: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                Founder / Signatory Name
              </label>
              <input
                type="text"
                value={brandConfig.founderName}
                onChange={(e) => setBrandConfig({ ...brandConfig, founderName: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                Founder Designation Title
              </label>
              <input
                type="text"
                value={brandConfig.founderDesignation}
                onChange={(e) => setBrandConfig({ ...brandConfig, founderDesignation: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          {/* Signature Management Section */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">
              Authorized Certificate Signature
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Upload the authentic founder signature image or use the dignified institutional placeholder.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-6 p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30">
              <div className="w-48 h-24 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-center p-2 overflow-hidden shadow-xs">
                {brandConfig.signatureImageUrl ? (
                  <img
                    src={brandConfig.signatureImageUrl}
                    alt="Authorized Signature Preview"
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <div className="text-center font-serif italic text-xs text-slate-400">
                    [ Institutional Signature Placeholder ]
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-2">
                <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                  brandConfig.isAuthenticSignatureSupplied
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                }`}>
                  {brandConfig.isAuthenticSignatureSupplied ? 'Authentic Signature Uploaded' : 'Using Institutional Signature Placeholder'}
                </span>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <label className="py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold cursor-pointer transition inline-flex items-center gap-1.5 shadow-xs">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Signature (PNG / JPG)
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleSignatureUpload}
                      className="hidden"
                    />
                  </label>

                  {brandConfig.signatureImageUrl && (
                    <button
                      type="button"
                      onClick={handleClearSignature}
                      className="py-2 px-3 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 rounded-lg text-xs font-semibold transition inline-flex items-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Revert to Placeholder
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="submit"
              className="py-2.5 px-6 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg transition flex items-center gap-2 shadow-sm"
            >
              <Save className="w-4 h-4" />
              Save Brand Changes
            </button>
          </div>
        </form>
      )}

      {/* Manual Verify Modal */}
      {selectedPaymentToVerify && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-950 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                <span>Verify Payment & Grant Access</span>
              </h3>
              <button onClick={() => setSelectedPaymentToVerify(null)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 text-xs space-y-1">
              <div>Student: <strong className="text-white">{selectedPaymentToVerify.studentName}</strong></div>
              <div>Reference: <strong className="text-cyan-300 font-mono">{selectedPaymentToVerify.paymentReference}</strong></div>
              <div>Course: <span className="text-slate-300">{selectedPaymentToVerify.courseTitle}</span></div>
              <div>Amount: <strong className="text-white font-mono">TZS {selectedPaymentToVerify.amountTzs.toLocaleString()}</strong></div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                Provider Transaction ID (e.g. M-Pesa SMS Code):
              </label>
              <input
                type="text"
                value={verifyTransactionId}
                onChange={(e) => setVerifyTransactionId(e.target.value)}
                placeholder="e.g. 9KD8201PQ"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-mono uppercase"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">Verification Notes:</label>
              <textarea
                value={verifyNotes}
                onChange={(e) => setVerifyNotes(e.target.value)}
                placeholder="Verified against bank statement / admissions voucher..."
                rows={2}
                className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white resize-none"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setSelectedPaymentToVerify(null)}
                className="flex-1 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmManualVerification}
                className="flex-1 py-2 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950"
              >
                Confirm Verification
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'content' && (
        <AdminContentPanel onStatusMessage={(msg) => setSaveStatus(msg)} />
      )}

      {showAdminCertPreview && (
        <CertificateModal
          isPreview={true}
          result={{
            score: 48,
            percentage: 96,
            passed: true,
            completedAt: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
            studentName: currentUser?.fullName || 'Sample Graduate Student',
            certificateId: 'EA-PREVIEW-2026'
          }}
          studentId={currentUser?.studentId || 'EA-STD-1001'}
          courseId="course-net-01"
          courseTitle="Networking Basics – From Zero to Practical Networking"
          onClose={() => setShowAdminCertPreview(false)}
        />
      )}

      {/* TAB 12: SYSTEM HEALTH, CLOUD STORAGE & TELEMETRY */}
      {activeTab === 'health' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-cyan-400" />
                <span>System Health, Cloud Storage & Diagnostic Telemetry</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Live monitoring across Database, Storage Buckets, Auth, Payments, Drive API, and System Error Logs.
              </p>
            </div>
            <button
              onClick={() => {
                telemetryService.getSubsystemHealth().then(setSubsystems);
                storageService.getStorageMetrics().then(setStorageMetrics);
                setSystemErrors(telemetryService.getRecentErrors());
              }}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 border border-slate-700 shadow-xs transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Diagnostics</span>
            </button>
          </div>

          {/* Subsystems Health Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {subsystems.map((sub) => {
              const statusColors = {
                operational: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
                degraded: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
                offline: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
                unconfigured: 'bg-slate-800 border-slate-700 text-slate-400'
              };
              return (
                <div
                  key={sub.name}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-cyan-400">
                        <Server className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-slate-900 dark:text-white capitalize">{sub.name}</h3>
                        <span className="text-[10px] text-slate-400">
                          {sub.latencyMs !== undefined ? `Latency: ${sub.latencyMs}ms` : sub.provider}
                        </span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${statusColors[sub.status]}`}>
                      {sub.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/80 pt-2.5">
                    {sub.notes}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Supabase Storage Buckets & Live File Uploader */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400">
                  <HardDrive className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Cloud Storage Buckets</h3>
                  <p className="text-xs text-slate-400">
                    Supabase Storage with automatic fallback to high-capacity local resilient storage.
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono text-cyan-400 bg-cyan-950/40 border border-cyan-800/40 px-3 py-1 rounded-lg">
                  {storageMetrics?.cloudConnected ? 'Supabase S3 REST Active' : 'Local Resilient Storage Active'}
                </span>
              </div>
            </div>

            {/* Buckets Directory */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {Object.entries(storageMetrics?.buckets || {
                'eloheim-course-assets': { count: 0, totalBytes: 0 },
                'eloheim-learning-resources': { count: 0, totalBytes: 0 },
                'eloheim-student-submissions': { count: 0, totalBytes: 0 },
                'eloheim-certificates': { count: 0, totalBytes: 0 },
                'eloheim-user-profiles': { count: 0, totalBytes: 0 }
              }).map(([bName, bData]) => (
                <div key={bName} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-mono font-semibold text-slate-800 dark:text-slate-200 truncate">{bName}</span>
                    <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded">Ready</span>
                  </div>
                  <div className="text-[11px] text-slate-400 flex justify-between">
                    <span>Objects: {bData.count}</span>
                    <span>{(bData.totalBytes / (1024 * 1024)).toFixed(2)} MB</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Live File Upload Testing Bench */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <h4 className="text-xs font-bold text-slate-300 flex items-center gap-2">
                <Upload className="w-4 h-4 text-cyan-400" />
                <span>Upload Test File (Asset Storage Verification)</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Target Storage Bucket</label>
                  <select
                    value={selectedUploadBucket}
                    onChange={(e) => setSelectedUploadBucket(e.target.value as StorageBucket)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                  >
                    <option value="eloheim-course-assets">eloheim-course-assets</option>
                    <option value="eloheim-learning-resources">eloheim-learning-resources</option>
                    <option value="eloheim-student-submissions">eloheim-student-submissions</option>
                    <option value="eloheim-certificates">eloheim-certificates</option>
                    <option value="eloheim-user-profiles">eloheim-user-profiles</option>
                  </select>
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Choose File to Upload</label>
                  <input
                    type="file"
                    disabled={isUploadingTestFile}
                    onChange={handleTestFileUpload}
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 file:mr-3 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-cyan-500 file:text-slate-950 hover:file:bg-cyan-400 cursor-pointer"
                  />
                </div>
              </div>

              {testUploadResult && (
                <div className="p-3 rounded-lg bg-slate-900 border border-cyan-500/40 text-xs font-mono text-cyan-300 whitespace-pre-wrap">
                  {testUploadResult}
                </div>
              )}
            </div>
          </div>

          {/* System Telemetry & Error Log Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <span>Telemetry & Exception Logs ({systemErrors.length})</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Real-time client & network exceptions captured with sanitized parameter tracing.
                </p>
              </div>
              <button
                onClick={() => {
                  telemetryService.clearLogs();
                  setSystemErrors([]);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition"
              >
                Clear Error Stream
              </button>
            </div>

            {systemErrors.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">
                No system errors or exceptions detected. Platform running cleanly.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-400 text-[10px] uppercase font-bold">
                    <tr>
                      <th className="py-2.5 px-3">Time</th>
                      <th className="py-2.5 px-3">Severity</th>
                      <th className="py-2.5 px-3">Source</th>
                      <th className="py-2.5 px-3">Message</th>
                      <th className="py-2.5 px-3">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-[11px]">
                    {systemErrors.map((err, i) => (
                      <tr key={i} className="hover:bg-slate-800/30">
                        <td className="py-2.5 px-3 text-slate-400 whitespace-nowrap">
                          {new Date(err.timestamp).toLocaleTimeString()}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                            err.severity === 'error' || err.severity === 'critical'
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          }`}>
                            {err.severity}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-cyan-400 font-semibold">{err.source}</td>
                        <td className="py-2.5 px-3 text-slate-200">{err.message}</td>
                        <td className="py-2.5 px-3 text-slate-400 truncate max-w-xs">
                          {err.details ? JSON.stringify(err.details) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Course Builder Modal */}
      {builderOpen && (
        <CourseBuilderModal
          isOpen={builderOpen}
          initialCourse={courseToEdit}
          onClose={() => setBuilderOpen(false)}
          onSave={handleSaveCourse}
        />
      )}
    </div>
  );
};
