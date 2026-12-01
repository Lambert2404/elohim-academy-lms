import React, { useState } from 'react';
import {
  X,
  Layers,
  FileText,
  Video,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Save,
  BookOpen,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Eye,
  Copy
} from 'lucide-react';
import type {
  Course,
  CourseCategory,
  CourseDifficulty,
  CourseModule,
  CourseLesson,
  LessonContentType,
  CourseStatus
} from '../../types/course';
import { googleDriveService } from '../../services/googleDriveService';

interface CourseBuilderModalProps {
  isOpen: boolean;
  initialCourse?: Course | null;
  onClose: () => void;
  onSave: (course: Course) => void;
}

export const CourseBuilderModal: React.FC<CourseBuilderModalProps> = ({
  isOpen,
  initialCourse,
  onClose,
  onSave
}) => {
  const [stage, setStage] = useState<1 | 2 | 3>(1);

  // Stage 1: Basic Info
  const [title, setTitle] = useState(initialCourse?.title || '');
  const [subtitle, setSubtitle] = useState(initialCourse?.subtitle || '');
  const [description, setDescription] = useState(initialCourse?.description || '');
  const [category, setCategory] = useState<CourseCategory>(initialCourse?.category || 'networking');
  const [difficulty, setDifficulty] = useState<CourseDifficulty>(initialCourse?.difficulty || 'beginner');
  const [estimatedDuration, setEstimatedDuration] = useState(initialCourse?.estimatedDuration || '15 Hours');
  const [language, setLanguage] = useState(initialCourse?.language || 'English');
  const [thumbnailUrl, setThumbnailUrl] = useState(initialCourse?.thumbnailUrl || 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80');
  const [coverImageUrl, setCoverImageUrl] = useState(initialCourse?.coverImageUrl || 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1600&q=80');
  const [instructorName, setInstructorName] = useState(initialCourse?.instructor.name || 'Dr. S. K. Elohim');
  const [instructorTitle, setInstructorTitle] = useState(initialCourse?.instructor.title || 'Founder & Academic Director, Elohim Academy');
  const [isFree, setIsFree] = useState(initialCourse?.isFree ?? true);
  const [price, setPrice] = useState(initialCourse?.price || 0);
  const [certificateEligible, setCertificateEligible] = useState(initialCourse?.certificateEligible ?? true);

  // Arrays
  const [outcomes, setOutcomes] = useState<string[]>(initialCourse?.learningOutcomes || [
    'Master foundational theory and practical networking architecture.',
    'Configure virtual and physical devices using standard protocols.',
    'Perform systematic diagnostics and incident troubleshooting.'
  ]);
  const [newOutcome, setNewOutcome] = useState('');

  const [prerequisites, setPrerequisites] = useState<string[]>(initialCourse?.prerequisites || [
    'Basic computer literacy and web browsing knowledge.'
  ]);
  const [newPrereq, setNewPrereq] = useState('');

  // Stage 2: Curriculum
  const [modules, setModules] = useState<CourseModule[]>(initialCourse?.modules || [
    {
      id: 1,
      courseId: initialCourse?.id || 'new-course',
      title: 'Module 1: Introduction & Foundations',
      description: 'Foundational concepts, terminology, and core architectural components.',
      order: 1,
      lessons: [
        {
          id: `les-${Date.now()}-1`,
          moduleId: 1,
          courseId: initialCourse?.id || 'new-course',
          title: 'Course Overview & Learning Objectives',
          contentType: 'reading',
          durationMinutes: 10,
          content: '### Welcome to Elohim Academy\n\nThis introductory lesson details the syllabus and expected competencies.',
          order: 1
        }
      ]
    }
  ]);

  // Active Lesson Editor Modal
  const [editingLesson, setEditingLesson] = useState<{ moduleId: string | number; lesson: CourseLesson } | null>(null);
  const [previewLesson, setPreviewLesson] = useState<CourseLesson | null>(null);

  // Stage 3: Publishing State
  const [status, setStatus] = useState<CourseStatus>(initialCourse?.status || 'draft');

  if (!isOpen) return null;

  // Add/Remove Outcome
  const handleAddOutcome = () => {
    if (newOutcome.trim()) {
      setOutcomes([...outcomes, newOutcome.trim()]);
      setNewOutcome('');
    }
  };

  const handleRemoveOutcome = (idx: number) => {
    setOutcomes(outcomes.filter((_, i) => i !== idx));
  };

  // Add/Remove Prereq
  const handleAddPrereq = () => {
    if (newPrereq.trim()) {
      setPrerequisites([...prerequisites, newPrereq.trim()]);
      setNewPrereq('');
    }
  };

  const handleRemovePrereq = (idx: number) => {
    setPrerequisites(prerequisites.filter((_, i) => i !== idx));
  };

  // Module Management
  const handleAddModule = () => {
    const nextOrder = modules.length + 1;
    const newMod: CourseModule = {
      id: nextOrder,
      courseId: initialCourse?.id || 'new-course',
      title: `Module ${nextOrder}: New Module Title`,
      description: 'Describe the core competency covered in this module.',
      order: nextOrder,
      lessons: []
    };
    setModules([...modules, newMod]);
  };

  const handleDeleteModule = (modId: string | number) => {
    setModules(modules.filter(m => m.id !== modId));
  };

  const handleMoveModule = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === modules.length - 1) return;

    const newMods = [...modules];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const temp = newMods[index];
    newMods[index] = newMods[targetIdx];
    newMods[targetIdx] = temp;

    // renumber orders
    newMods.forEach((m, idx) => { m.order = idx + 1; });
    setModules(newMods);
  };

  // Lesson Management
  const handleAddLesson = (modId: string | number, type: LessonContentType = 'video') => {
    const mod = modules.find(m => m.id === modId);
    if (!mod) return;

    const nextOrder = mod.lessons.length + 1;
    const newLesson: CourseLesson = {
      id: `les-${Date.now()}-${nextOrder}`,
      moduleId: modId,
      courseId: initialCourse?.id || 'new-course',
      title: `Lesson ${nextOrder}: New ${type.charAt(0).toUpperCase() + type.slice(1)} Topic`,
      contentType: type,
      durationMinutes: type === 'video' ? 15 : 10,
      content: '### Topic Overview\n\nEnter lecture description, key takeaways, and references here.',
      order: nextOrder
    };

    setModules(modules.map(m => {
      if (m.id === modId) {
        return { ...m, lessons: [...m.lessons, newLesson] };
      }
      return m;
    }));

    setEditingLesson({ moduleId: modId, lesson: newLesson });
  };

  const handleSaveLesson = (modId: string | number, updatedLesson: CourseLesson) => {
    setModules(modules.map(m => {
      if (m.id === modId) {
        const idx = m.lessons.findIndex(l => l.id === updatedLesson.id);
        if (idx !== -1) {
          const newLessons = [...m.lessons];
          newLessons[idx] = updatedLesson;
          return { ...m, lessons: newLessons };
        } else {
          return { ...m, lessons: [...m.lessons, updatedLesson] };
        }
      }
      return m;
    }));
    setEditingLesson(null);
  };

  const handleDeleteLesson = (modId: string | number, lessonId: string) => {
    setModules(modules.map(m => {
      if (m.id === modId) {
        return { ...m, lessons: m.lessons.filter(l => l.id !== lessonId) };
      }
      return m;
    }));
  };

  const handleDuplicateLesson = (modId: string | number, lesson: CourseLesson) => {
    const copy: CourseLesson = {
      ...lesson,
      id: `les-${Date.now()}-copy`,
      title: `${lesson.title} (Copy)`,
      order: lesson.order + 1
    };

    setModules(modules.map(m => {
      if (m.id === modId) {
        return { ...m, lessons: [...m.lessons, copy] };
      }
      return m;
    }));
  };

  // Readiness Checklist Calculation
  const checklist = {
    hasTitle: title.trim().length >= 5,
    hasDescription: description.trim().length >= 20,
    hasOutcomes: outcomes.length >= 3,
    hasModules: modules.length >= 1,
    hasLessons: modules.length >= 1 && modules.every(m => m.lessons.length >= 1),
    hasDuration: estimatedDuration.trim().length > 0
  };

  const isReadyToPublish = Object.values(checklist).every(Boolean);

  const handleFinalSave = () => {
    const slug = (title || 'course')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const courseToSave: Course = {
      id: initialCourse?.id || `course-${Date.now()}`,
      slug: initialCourse?.slug || slug,
      title: title.trim(),
      subtitle: subtitle.trim(),
      description: description.trim(),
      category,
      thumbnailUrl,
      coverImageUrl,
      instructor: {
        id: initialCourse?.instructor.id || 'inst-current',
        name: instructorName,
        title: instructorTitle
      },
      difficulty,
      estimatedDuration,
      language,
      prerequisites,
      learningOutcomes: outcomes,
      targetAudience: ['University students', 'IT technicians', 'Self-paced learners'],
      isFree,
      accessType: initialCourse?.accessType && !isFree ? initialCourse.accessType : (isFree ? 'free' : 'paid'),
      price: isFree ? 0 : price,
      priceTzs: isFree ? 0 : price,
      certificateEligible,
      status,
      createdAt: initialCourse?.createdAt || new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      modules,
      enrollmentCount: initialCourse?.enrollmentCount || 0,
      rating: initialCourse?.rating || 5.0
    };

    onSave(courseToSave);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-in fade-in overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-5xl w-full border border-slate-200 dark:border-slate-800 flex flex-col my-6 max-h-[92vh] overflow-hidden">
        {/* Header Bar */}
        <div className="p-5 bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white flex items-center justify-between border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-400/30">
                Visual Course Studio
              </span>
              <span className="text-xs text-slate-300 font-mono">
                Stage {stage} of 3
              </span>
            </div>
            <h2 className="text-xl font-bold tracking-tight mt-1">
              {initialCourse ? `Edit: ${initialCourse.title}` : 'Scaffold New Curriculum Course'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Guided Stage Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-xs font-semibold">
          <button
            onClick={() => setStage(1)}
            className={`flex-1 py-3 text-center border-b-2 flex items-center justify-center gap-2 transition ${
              stage === 1
                ? 'border-blue-600 text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>1. Course Information</span>
          </button>
          <button
            onClick={() => setStage(2)}
            className={`flex-1 py-3 text-center border-b-2 flex items-center justify-center gap-2 transition ${
              stage === 2
                ? 'border-blue-600 text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>2. Visual Curriculum Builder ({modules.length} Modules)</span>
          </button>
          <button
            onClick={() => setStage(3)}
            className={`flex-1 py-3 text-center border-b-2 flex items-center justify-center gap-2 transition ${
              stage === 3
                ? 'border-blue-600 text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>3. Review & Publishing Readiness</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-6 text-xs text-slate-700 dark:text-slate-200">
          {/* STAGE 1: COURSE INFORMATION */}
          {stage === 1 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Course Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Introduction to Networking for Cybersecurity"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Subtitle / Catchphrase
                  </label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="e.g. Master foundational protocols, packet mechanics, and threat mitigation."
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Course Description *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Detailed educational overview of what students will master..."
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Discipline / Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as CourseCategory)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    <option value="networking">Computer Networking</option>
                    <option value="cybersecurity">Cybersecurity & Ethical Hacking</option>
                    <option value="programming">Programming & Software Dev</option>
                    <option value="database">Database Management & SQL</option>
                    <option value="it">Information Technology</option>
                    <option value="cloud">Cloud Computing</option>
                    <option value="digital-skills">Digital Skills</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Difficulty Level
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as CourseDifficulty)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Estimated Duration
                  </label>
                  <input
                    type="text"
                    value={estimatedDuration}
                    onChange={(e) => setEstimatedDuration(e.target.value)}
                    placeholder="e.g. 18 Hours"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Language
                  </label>
                  <input
                    type="text"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    placeholder="English"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Instructor Name
                  </label>
                  <input
                    type="text"
                    value={instructorName}
                    onChange={(e) => setInstructorName(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Instructor Title
                  </label>
                  <input
                    type="text"
                    value={instructorTitle}
                    onChange={(e) => setInstructorTitle(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Thumbnail Image URL
                  </label>
                  <input
                    type="url"
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Cover Banner URL
                  </label>
                  <input
                    type="url"
                    value={coverImageUrl}
                    onChange={(e) => setCoverImageUrl(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              {/* Outcomes List */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  Learning Outcomes ({outcomes.length})
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newOutcome}
                    onChange={(e) => setNewOutcome(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddOutcome())}
                    placeholder="Add an actionable competency student will master..."
                    className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                  <button
                    type="button"
                    onClick={handleAddOutcome}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium"
                  >
                    Add
                  </button>
                </div>
                <div className="space-y-1 mt-2">
                  {outcomes.map((outc, i) => (
                    <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <span>• {outc}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveOutcome(i)}
                        className="text-rose-500 hover:text-rose-700 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Prerequisites List */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  Course Prerequisites ({prerequisites.length})
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newPrereq}
                    onChange={(e) => setNewPrereq(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddPrereq())}
                    placeholder="Add prerequisite requirement..."
                    className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                  <button
                    type="button"
                    onClick={handleAddPrereq}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium"
                  >
                    Add
                  </button>
                </div>
                <div className="space-y-1 mt-2">
                  {prerequisites.map((p, i) => (
                    <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <span>• {p}</span>
                      <button
                        type="button"
                        onClick={() => handleRemovePrereq(i)}
                        className="text-rose-500 hover:text-rose-700 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pricing & Cert Eligibility */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFree}
                    onChange={(e) => setIsFree(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="font-semibold">Free Enrollment</span>
                </label>

                {!isFree && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-500 font-medium">$</span>
                    <input
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(Number(e.target.value))}
                      className="w-24 px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                    />
                  </div>
                )}

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={certificateEligible}
                    onChange={(e) => setCertificateEligible(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="font-semibold">Issues Digital Completion Certificate</span>
                </label>
              </div>
            </div>
          )}

          {/* STAGE 2: VISUAL CURRICULUM BUILDER */}
          {stage === 2 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Curriculum Structure & Lesson Organizer
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Organize modules, add video lectures, readings, interactive knowledge checks, or attach Google Drive resources.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddModule}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Module
                </button>
              </div>

              {/* Modules List */}
              <div className="space-y-4">
                {modules.map((mod, modIdx) => (
                  <div
                    key={mod.id}
                    className="bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden"
                  >
                    {/* Module Header Bar */}
                    <div className="p-3 bg-slate-100 dark:bg-slate-800 flex items-center justify-between border-b border-slate-200 dark:border-slate-700">
                      <div className="flex-1 min-w-0 pr-3">
                        <input
                          type="text"
                          value={mod.title}
                          onChange={(e) => {
                            const val = e.target.value;
                            setModules(modules.map(m => m.id === mod.id ? { ...m, title: val } : m));
                          }}
                          className="font-bold text-xs bg-transparent border-0 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-blue-500 rounded px-1 w-full"
                        />
                        <input
                          type="text"
                          value={mod.description}
                          onChange={(e) => {
                            const val = e.target.value;
                            setModules(modules.map(m => m.id === mod.id ? { ...m, description: val } : m));
                          }}
                          placeholder="Module summary..."
                          className="text-[11px] text-slate-500 dark:text-slate-400 bg-transparent border-0 focus:outline-hidden focus:ring-1 focus:ring-blue-500 rounded px-1 w-full"
                        />
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleMoveModule(modIdx, 'up')}
                          disabled={modIdx === 0}
                          className="p-1 rounded text-slate-400 hover:text-slate-600 disabled:opacity-30"
                          title="Move module up"
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveModule(modIdx, 'down')}
                          disabled={modIdx === modules.length - 1}
                          className="p-1 rounded text-slate-400 hover:text-slate-600 disabled:opacity-30"
                          title="Move module down"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteModule(mod.id)}
                          className="p-1 rounded text-rose-500 hover:text-rose-700"
                          title="Delete module"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Lessons under this module */}
                    <div className="p-3 space-y-2">
                      {mod.lessons.map((les) => (
                        <div
                          key={les.id}
                          className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between hover:border-blue-400 transition group"
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <span className="w-5 h-5 rounded-md bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 flex items-center justify-center text-[10px] font-bold">
                              {les.order}
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 truncate">
                                  {les.title}
                                </span>
                                <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                                  {les.contentType}
                                </span>
                                {les.drivePreviewUrl && (
                                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                                    Drive Video
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-slate-400 font-mono">
                                ~{les.durationMinutes} mins
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setPreviewLesson(les)}
                              className="p-1 text-slate-400 hover:text-blue-600 transition"
                              title="Preview Lesson"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDuplicateLesson(mod.id, les)}
                              className="p-1 text-slate-400 hover:text-blue-600 transition"
                              title="Duplicate Lesson"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingLesson({ moduleId: mod.id, lesson: les })}
                              className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 text-[11px] font-medium text-slate-700 dark:text-slate-300"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteLesson(mod.id, les.id)}
                              className="p-1 text-slate-400 hover:text-rose-600 transition"
                              title="Delete Lesson"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}

                      {/* Add Lesson Actions */}
                      <div className="pt-2 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddLesson(mod.id, 'video')}
                          className="px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 font-medium text-[11px] flex items-center gap-1"
                        >
                          <Video className="w-3 h-3" />
                          + Video Lesson
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddLesson(mod.id, 'reading')}
                          className="px-2.5 py-1 rounded-md bg-slate-200 dark:bg-slate-700/60 text-slate-700 dark:text-slate-300 hover:bg-slate-300 font-medium text-[11px] flex items-center gap-1"
                        >
                          <BookOpen className="w-3 h-3" />
                          + Reading Material
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddLesson(mod.id, 'lab')}
                          className="px-2.5 py-1 rounded-md bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 hover:bg-purple-100 font-medium text-[11px] flex items-center gap-1"
                        >
                          <Sparkles className="w-3 h-3" />
                          + Hands-On Lab
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STAGE 3: REVIEW & PUBLISHING READINESS */}
          {stage === 3 && (
            <div className="space-y-6">
              {/* Readiness Checklist Banner */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    Course Publishing Readiness Checklist
                  </h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                    isReadyToPublish
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                  }`}>
                    {isReadyToPublish ? 'Ready to Publish' : 'Draft Incomplete'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    {checklist.hasTitle ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-amber-500" />
                    )}
                    <span>Course Title & Subtitle Configured</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {checklist.hasDescription ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-amber-500" />
                    )}
                    <span>Detailed Course Overview & Syllabus</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {checklist.hasOutcomes ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-amber-500" />
                    )}
                    <span>At least 3 Learning Outcomes Defined</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {checklist.hasModules ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-amber-500" />
                    )}
                    <span>Curriculum Modules Configured ({modules.length})</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {checklist.hasLessons ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-amber-500" />
                    )}
                    <span>All Modules Contain Valid Lessons</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {checklist.hasDuration ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-amber-500" />
                    )}
                    <span>Estimated Duration & Language Set</span>
                  </div>
                </div>
              </div>

              {/* Publication Status Selector */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  Target Publication State
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {(['draft', 'pending_review', 'approved', 'published', 'archived'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatus(st)}
                      className={`p-3 rounded-xl border text-center transition font-semibold capitalize text-xs ${
                        status === st
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {st.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Course Summary Review Card */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
                <div className="flex items-center gap-3">
                  <img
                    src={thumbnailUrl}
                    alt={title}
                    className="w-16 h-12 rounded object-cover border border-slate-200 dark:border-slate-700"
                  />
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100">{title || 'Untitled Course'}</h4>
                    <span className="text-[11px] text-slate-500 capitalize">{category} • {difficulty} • {estimatedDuration}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                  {description}
                </p>
                <div className="text-[11px] text-slate-500 font-mono pt-1">
                  Total Modules: {modules.length} | Total Lessons: {modules.reduce((sum, m) => sum + m.lessons.length, 0)}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation Bar */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            {stage > 1 ? (
              <button
                type="button"
                onClick={() => setStage((stage - 1) as 1 | 2)}
                className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-300"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Previous Stage
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-slate-500 hover:text-slate-800 text-xs font-semibold"
              >
                Cancel
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {stage < 3 ? (
              <button
                type="button"
                onClick={() => setStage((stage + 1) as 2 | 3)}
                className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
              >
                Next Stage
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinalSave}
                className="px-6 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <Save className="w-4 h-4" />
                Save & Apply to Catalog
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Embedded Lesson Editor Sub-Modal */}
      {editingLesson && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                Edit Lesson Details
              </h3>
              <button
                type="button"
                onClick={() => setEditingLesson(null)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Lesson Title
              </label>
              <input
                type="text"
                value={editingLesson.lesson.title}
                onChange={(e) => setEditingLesson({
                  ...editingLesson,
                  lesson: { ...editingLesson.lesson, title: e.target.value }
                })}
                className="w-full px-3 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Lesson Type
                </label>
                <select
                  value={editingLesson.lesson.contentType}
                  onChange={(e) => setEditingLesson({
                    ...editingLesson,
                    lesson: { ...editingLesson.lesson, contentType: e.target.value as LessonContentType }
                  })}
                  className="w-full px-2 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option value="video">Video Lecture</option>
                  <option value="reading">Reading Material</option>
                  <option value="lab">Hands-On Lab</option>
                  <option value="quiz">Knowledge Check Quiz</option>
                  <option value="interactive">Interactive Simulation</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Duration (Minutes)
                </label>
                <input
                  type="number"
                  value={editingLesson.lesson.durationMinutes}
                  onChange={(e) => setEditingLesson({
                    ...editingLesson,
                    lesson: { ...editingLesson.lesson, durationMinutes: Number(e.target.value) }
                  })}
                  className="w-full px-2 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Google Drive Video Link or Stream URL
              </label>
              <input
                type="text"
                value={editingLesson.lesson.videoUrl || ''}
                onChange={(e) => {
                  const url = e.target.value;
                  const fileId = googleDriveService.extractFileId(url);
                  const preview = fileId ? googleDriveService.getPreviewUrl(fileId) : url;
                  const download = fileId ? googleDriveService.getDownloadUrl(fileId) : undefined;

                  setEditingLesson({
                    ...editingLesson,
                    lesson: {
                      ...editingLesson.lesson,
                      videoUrl: preview,
                      driveFileId: fileId || undefined,
                      drivePreviewUrl: preview,
                      driveDownloadUrl: download
                    }
                  });
                }}
                placeholder="https://drive.google.com/file/d/..."
                className="w-full px-3 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Paste any Google Drive view or preview link. The file ID will be extracted automatically.
              </span>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Lesson Content / Markdown Notes
              </label>
              <textarea
                rows={4}
                value={editingLesson.lesson.content}
                onChange={(e) => setEditingLesson({
                  ...editingLesson,
                  lesson: { ...editingLesson.lesson, content: e.target.value }
                })}
                className="w-full px-3 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setEditingLesson(null)}
                className="px-3 py-1.5 rounded text-xs text-slate-500 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveLesson(editingLesson.moduleId, editingLesson.lesson)}
                className="px-4 py-1.5 rounded bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
              >
                Save Lesson
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lesson Preview Modal */}
      {previewLesson && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-xl w-full border border-slate-200 dark:border-slate-800 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
              <span className="text-xs uppercase font-mono px-2 py-0.5 rounded bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 font-bold">
                Student Preview: {previewLesson.contentType}
              </span>
              <button
                type="button"
                onClick={() => setPreviewLesson(null)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {previewLesson.title}
            </h3>

            {previewLesson.videoUrl && (
              <div className="aspect-video bg-black rounded-lg overflow-hidden border border-slate-800">
                <iframe
                  src={previewLesson.videoUrl}
                  className="w-full h-full border-0"
                  allow="autoplay; fullscreen"
                  title={previewLesson.title}
                />
              </div>
            )}

            <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap font-sans bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              {previewLesson.content}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setPreviewLesson(null)}
                className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
