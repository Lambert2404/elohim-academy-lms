import React, { useState, useMemo } from 'react';
import { Search, BookOpen, Download, ExternalLink, FileText, Bookmark, Layers, Terminal, Sparkles, Filter } from 'lucide-react';
import { allResources } from '../../data/resourcesData';
import type { ResourceCategory, LearningResource } from '../../types/resource';
import type { Course } from '../../types/course';

interface ResourceLibraryViewProps {
  course?: Course;
}

export const ResourceLibraryView: React.FC<ResourceLibraryViewProps> = ({ course }) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory | 'all'>('all');
  const [selectedModule, setSelectedModule] = useState<number | 'all'>('all');

  // Strictly isolate resources to the active course
  const courseResources: LearningResource[] = useMemo(() => {
    if (!course || course.id === 'course-net-01') {
      return allResources;
    }

    const extracted: LearningResource[] = [];
    (course.modules || []).forEach((m, mIdx) => {
      const modNum = typeof m.id === 'number' ? m.id : mIdx + 1;
      (m.lessons || []).forEach((l) => {
        if (l.resources && l.resources.length > 0) {
          l.resources.forEach((r) => {
            extracted.push({
              id: r.id,
              title: r.title,
              description: `Attachment for "${l.title}" (${m.title})`,
              category: r.type === 'packet-tracer' ? 'packet-tracer' : r.type === 'pdf' ? 'study-guide' : 'diagram',
              source: course.instructor?.name || 'Elohim Academy Faculty',
              moduleId: modNum,
              accessUrl: r.url,
              downloadUrl: r.isDownloadable ? r.url : undefined,
              fileSize: r.fileSize,
              language: course.language || 'English',
              isFree: course.isFree
            });
          });
        }
        if (l.driveDownloadUrl) {
          extracted.push({
            id: `drv-res-${l.id}`,
            title: `${l.title} (Lecture Media)`,
            description: `Direct Google Drive reference for ${m.title}.`,
            category: 'study-guide',
            source: course.instructor?.name || 'Elohim Academy Cloud Repository',
            moduleId: modNum,
            accessUrl: l.drivePreviewUrl || l.driveDownloadUrl,
            downloadUrl: l.driveDownloadUrl,
            language: course.language || 'English',
            isFree: course.isFree
          });
        }
      });
    });

    return extracted;
  }, [course]);

  const moduleCount = !course || course.id === 'course-net-01' ? 17 : Math.max(1, course.modules?.length || 1);

  const categories: { id: ResourceCategory | 'all'; label: string; icon: React.ReactNode }[] = [
    { id: 'all', label: 'All Resources', icon: <Layers className="w-4 h-4" /> },
    { id: 'study-guide', label: 'Study Guides', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'diagram', label: 'Diagrams & Cheatsheets', icon: <FileText className="w-4 h-4" /> },
    { id: 'cisco-docs', label: 'Official Docs', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'command-reference', label: 'CLI References', icon: <Terminal className="w-4 h-4" /> },
    { id: 'packet-tracer', label: 'Lab Files', icon: <Bookmark className="w-4 h-4" /> }
  ];

  const filteredResources = courseResources.filter(res => {
    const matchesSearch =
      res.title.toLowerCase().includes(search.toLowerCase()) ||
      res.description.toLowerCase().includes(search.toLowerCase()) ||
      res.source.toLowerCase().includes(search.toLowerCase());

    const matchesCategory = selectedCategory === 'all' || res.category === selectedCategory;
    const matchesModule = selectedModule === 'all' || res.moduleId === selectedModule;

    return matchesSearch && matchesCategory && matchesModule;
  });

  const getCategoryBadge = (category: ResourceCategory) => {
    switch (category) {
      case 'study-guide':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300';
      case 'diagram':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300';
      case 'cisco-docs':
        return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300';
      case 'command-reference':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300';
      case 'packet-tracer':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300';
      default:
        return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 animate-in fade-in">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 rounded-2xl p-8 text-white relative overflow-hidden shadow-lg border border-slate-800">
        <div className="max-w-2xl relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-400/30 mb-3">
            <BookOpen className="w-3.5 h-3.5" />
            Curated Academic Library
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {course ? `${course.title.split('–')[0].trim()} — Resource Center` : 'Learning Resource Center'}
          </h1>
          <p className="text-sm text-slate-300 mt-2 leading-relaxed">
            {!course || course.id === 'course-net-01'
              ? 'Free, legitimate study materials, downloadable architecture diagrams, Cisco Skills for All documentation, and Packet Tracer practice files aligned with the 17 course modules.'
              : `Dedicated study guides, downloadable attachments, and lecture media specifically curated for ${course.title}.`}
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search resources, cheat sheets, RFCs, Cisco guides..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={selectedModule}
              onChange={(e) => setSelectedModule(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              aria-label="Filter resources by module"
              className="px-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Modules (1 – {moduleCount})</option>
              {Array.from({ length: moduleCount }, (_, i) => i + 1).map(num => (
                <option key={num} value={num}>Module {num}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 pt-1">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
                selectedCategory === cat.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/60 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {cat.icon}
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredResources.map((res: LearningResource) => (
          <div
            key={res.id}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between hover:border-blue-500/40 dark:hover:border-blue-500/40 transition-all hover:shadow-md group"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider ${getCategoryBadge(res.category)}`}>
                  {res.category.replace('-', ' ')}
                </span>
                {res.moduleId && (
                  <span className="text-[11px] font-mono text-slate-400">
                    Module {res.moduleId}
                  </span>
                )}
              </div>

              <h3 className="font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-snug">
                {res.title}
              </h3>

              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                {res.description}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-3">
                <span className="truncate max-w-[180px]">By {res.source}</span>
                {res.fileSize && <span>{res.fileSize}</span>}
              </div>

              <div className="flex gap-2">
                {res.accessUrl && (
                  <a
                    href={res.accessUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2 px-3 rounded-lg text-xs font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Access Online
                  </a>
                )}
                {res.downloadUrl && (
                  <a
                    href={res.downloadUrl}
                    download
                    className="py-2 px-3 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredResources.length === 0 && (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
          <BookOpen className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">No resources found</h3>
          <p className="text-xs text-slate-400 mt-1">Try broadening your search or resetting the category filter.</p>
        </div>
      )}
    </div>
  );
};
