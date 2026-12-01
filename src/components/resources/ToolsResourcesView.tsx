import React, { useMemo, useState } from 'react';
import { getAllToolsResources, type ToolCategory } from '../../data/toolsResourcesData';
import {
  Wrench,
  Search,
  ExternalLink,
  Network,
  Shield,
  Code2,
  CheckCircle2,
  Info
} from 'lucide-react';

export const ToolsResourcesView: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | ToolCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const allTools = useMemo(() => getAllToolsResources(), []);

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allTools.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.vendor.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.platforms.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [allTools, selectedCategory, searchQuery]);

  const categoryMeta: Record<ToolCategory, { label: string; icon: React.FC<{ className?: string }>; badge: string }> = {
    networking: {
      label: 'Networking Tools',
      icon: Network,
      badge: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/30'
    },
    cybersecurity: {
      label: 'Cybersecurity Tools',
      icon: Shield,
      badge: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
    },
    programming: {
      label: 'Programming Resources',
      icon: Code2,
      badge: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/30'
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-6 sm:p-8 space-y-6 text-slate-900 dark:text-slate-100">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-slate-800 p-6 sm:p-8 text-white shadow-xl">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-semibold uppercase tracking-wider">
            <Wrench className="w-3.5 h-3.5" />
            <span>Tools &amp; Official Documentation Directory</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Tools &amp; Technical Resources
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Curated links to official networking simulators, protocol analyzers, defensive security tools, and authoritative language documentation. Every resource links directly to its vendor or maintainer documentation.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all' as const, label: 'All Resources', count: allTools.length },
            { id: 'networking' as const, label: 'Networking Tools', count: allTools.filter((t) => t.category === 'networking').length },
            { id: 'cybersecurity' as const, label: 'Cybersecurity Tools', count: allTools.filter((t) => t.category === 'cybersecurity').length },
            { id: 'programming' as const, label: 'Programming Resources', count: allTools.filter((t) => t.category === 'programming').length }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedCategory(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                selectedCategory === tab.id
                  ? 'bg-cyan-600 text-white border-cyan-500 shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-cyan-500/40'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tools, vendors, platforms..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Resource Cards */}
      {filteredTools.length === 0 ? (
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
          No matching tools or documentation entries found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredTools.map((tool) => {
            const meta = categoryMeta[tool.category];
            const Icon = meta.icon;
            return (
              <div
                key={tool.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between space-y-4 hover:border-cyan-500/40 transition shadow-xs"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold ${meta.badge}`}>
                      <Icon className="w-3 h-3" />
                      <span>{meta.label}</span>
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {tool.licenseType}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {tool.name}
                    </h2>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {tool.vendor}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {tool.summary}
                  </p>

                  {tool.usageTip && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                      <Info className="w-3.5 h-3.5 text-cyan-500 shrink-0 mt-0.5" />
                      <span>{tool.usageTip}</span>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1">
                    {tool.platforms.slice(0, 3).map((plat) => (
                      <span
                        key={plat}
                        className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                      >
                        <CheckCircle2 className="w-2.5 h-2.5 text-emerald-500" />
                        <span>{plat}</span>
                      </span>
                    ))}
                  </div>

                  <a
                    href={tool.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shrink-0 transition"
                  >
                    <span>Official Site</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
