import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Users,
  Settings,
  Award,
  Upload,
  CheckCircle2,
  Save,
  Trash2,
  Lock,
  ExternalLink,
  BookOpen,
  Plus,
  Copy,
  BarChart3,
  Video,
  FolderDown,
  RefreshCw
} from 'lucide-react';
import type { UserProfile } from '../../types/auth';
import type { BrandConfig } from '../../types/brand';
import type { Course, DriveImportedItem, PlatformStats } from '../../types/course';
import { getBrandConfig, saveBrandConfig } from '../../config/brandConfig';
import { authService } from '../../services/authService';
import { certificateService } from '../../services/certificateService';
import { courseService } from '../../services/courseService';
import { googleDriveService } from '../../services/googleDriveService';
import { CourseBuilderModal } from './CourseBuilderModal';

interface AdminDashboardProps {
  currentUser: UserProfile | null;
  onOpenCourse?: (courseId: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ currentUser, onOpenCourse }) => {
  const [activeTab, setActiveTab] = useState<'courses' | 'drive' | 'analytics' | 'students' | 'brand' | 'certificates'>('courses');
  const [courses, setCourses] = useState<Course[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [brandConfig, setBrandConfig] = useState<BrandConfig>(getBrandConfig());
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  // Course Builder Modal State
  const [builderOpen, setBuilderOpen] = useState(false);
  const [courseToEdit, setCourseToEdit] = useState<Course | null>(null);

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
    setTimeout(() => setSaveStatus(null), 3500);
  };

  const handleDuplicateCourse = (courseId: string) => {
    const dup = courseService.duplicateCourse(courseId);
    setSaveStatus(`Created draft copy: "${dup.title}"`);
    loadData();
    setTimeout(() => setSaveStatus(null), 3500);
  };

  const handleTogglePublish = (course: Course) => {
    if (course.status === 'published') {
      courseService.updateCourse(course.id, { status: 'draft' });
      setSaveStatus(`"${course.title}" moved to Draft status.`);
    } else {
      courseService.publishCourse(course.id);
      setSaveStatus(`"${course.title}" is now Published live to the student catalog.`);
    }
    loadData();
    setTimeout(() => setSaveStatus(null), 3500);
  };

  const handleDeleteCourse = (courseId: string, title: string) => {
    if (window.confirm(`Are you sure you want to delete course "${title}"? This action cannot be undone.`)) {
      courseService.deleteCourse(courseId);
      setSaveStatus(`Course "${title}" has been deleted.`);
      loadData();
      setTimeout(() => setSaveStatus(null), 3500);
    }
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

    // Append to existing or create new module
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
    setImportStatus(`Successfully imported ${selected.length} lessons into "${course.title}".`);
    loadData();
    setTimeout(() => setImportStatus(null), 4000);
  };

  // Brand Settings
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
      signatureImageUrl: '',
      isAuthenticSignatureSupplied: false
    }));
  };

  if (!isAuthorized) {
    return (
      <div className="max-w-2xl mx-auto my-16 p-8 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-rose-200 dark:border-rose-900/50 text-center animate-in fade-in">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-rose-100 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 flex items-center justify-center text-rose-600 dark:text-rose-400">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Restricted Administration Portal</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-md mx-auto">
          Access to this area requires an institutional <code className="font-semibold text-blue-600">admin</code> or <code className="font-semibold text-indigo-600">instructor</code> account.
        </p>
        <p className="text-xs text-slate-400 mt-4">
          Current account role: <span className="font-mono font-semibold uppercase">{currentUser?.role || 'Guest'}</span>
        </p>
      </div>
    );
  }

  const allCerts = certificateService.getAllCertificates();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 animate-in fade-in font-sans">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-8 text-white relative overflow-hidden shadow-lg border border-slate-800">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                <Lock className="w-3.5 h-3.5" />
                Multi-Course LMS Master Control
              </span>
              <span className="text-xs text-slate-400 font-mono">
                v2.0 Enterprise
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">Elohim Academy Administration</h1>
            <p className="text-sm text-slate-300 mt-1">
              Create and manage unlimited courses, Google Drive integrations, curriculum modules, cohorts, and institutional credentials.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleOpenNewCourse}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg transition"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Course</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 bg-slate-800/80 px-3.5 py-2 rounded-xl border border-slate-700 text-xs">
              <span className="text-slate-400">User:</span>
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
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="font-medium">{saveStatus}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-4 text-xs font-semibold overflow-x-auto">
        <button
          onClick={() => setActiveTab('courses')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
            activeTab === 'courses'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          Course Catalog ({courses.length})
        </button>

        <button
          onClick={() => setActiveTab('drive')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
            activeTab === 'drive'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
          }`}
        >
          <FolderDown className="w-4 h-4" />
          Google Drive Importer
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
            activeTab === 'analytics'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          Platform Analytics
        </button>

        <button
          onClick={() => setActiveTab('students')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
            activeTab === 'students'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
          }`}
        >
          <Users className="w-4 h-4" />
          Enrolled Cohort ({users.length})
        </button>

        <button
          onClick={() => setActiveTab('certificates')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
            activeTab === 'certificates'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
          }`}
        >
          <Award className="w-4 h-4" />
          Issued Credentials ({allCerts.length})
        </button>

        <button
          onClick={() => setActiveTab('brand')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
            activeTab === 'brand'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
          }`}
        >
          <Settings className="w-4 h-4" />
          Brand & Signatures
        </button>
      </div>

      {/* TAB 1: COURSE MANAGEMENT */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Institutional Course Catalog</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manage, publish, duplicate, or visually edit curriculum structures across all subjects.
              </p>
            </div>
            <button
              onClick={handleOpenNewCourse}
              className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Scaffold New Course
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => {
              const totalLessons = course.modules.reduce((sum, m) => sum + m.lessons.length, 0);

              return (
                <div
                  key={course.id}
                  className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs hover:border-blue-500/40 transition flex flex-col justify-between"
                >
                  <div>
                    {/* Course Card Header Image */}
                    <div className="relative aspect-video bg-slate-950 overflow-hidden">
                      <img
                        src={course.thumbnailUrl}
                        alt={course.title}
                        className="w-full h-full object-cover opacity-90"
                      />
                      <div className="absolute top-2 left-2 flex gap-1.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-600 text-white shadow-xs">
                          {course.category}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          course.status === 'published'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-amber-600 text-white'
                        }`}>
                          {course.status}
                        </span>
                      </div>
                      <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/80 text-white text-[10px] font-mono rounded">
                        {course.estimatedDuration}
                      </div>
                    </div>

                    {/* Content Details */}
                    <div className="p-5 space-y-2">
                      <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 line-clamp-1">
                        {course.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                        {course.description}
                      </p>
                      <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400 font-mono border-t border-slate-100 dark:border-slate-800">
                        <span>{course.modules.length} Modules • {totalLessons} Lessons</span>
                        <span>{course.enrollmentCount || 0} Students</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1 text-xs">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleEditCourse(course)}
                        className="px-2.5 py-1 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 font-semibold text-[11px]"
                      >
                        Edit Builder
                      </button>
                      <button
                        onClick={() => handleDuplicateCourse(course.id)}
                        className="p-1 rounded text-slate-400 hover:text-slate-600"
                        title="Duplicate Course"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleTogglePublish(course)}
                        className={`px-2 py-1 rounded text-[11px] font-medium ${
                          course.status === 'published'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                        }`}
                      >
                        {course.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      {onOpenCourse && (
                        <button
                          onClick={() => onOpenCourse(course.id)}
                          className="p-1 text-slate-400 hover:text-blue-600"
                          title="View Course as Student"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteCourse(course.id, course.title)}
                        className="p-1 text-slate-400 hover:text-rose-600"
                        title="Delete Course"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: GOOGLE DRIVE IMPORTER */}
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

          {/* Input Box */}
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

          {/* Discovered Items Table */}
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
        </div>
      )}

      {/* TAB 3: PLATFORM ANALYTICS */}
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
        </div>
      )}

      {/* TAB 4: ENROLLED COHORT ROSTER */}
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

      {/* TAB 5: ISSUED CERTIFICATES */}
      {activeTab === 'certificates' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Institutional Registry of Issued Credentials</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              All credentials verifiable via public verification portal.
            </p>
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

      {/* TAB 6: BRAND ASSETS & SIGNATURE CONFIGURATION */}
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

      {/* Visual Course Builder Modal */}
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
