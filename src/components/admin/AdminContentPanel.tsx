import React, { useState } from 'react';
import {
  getCustomFlashcards,
  saveCustomFlashcards,
  type FlashcardItem
} from '../../data/flashcardsData';
import {
  getAllToolsResources,
  saveCustomToolResource,
  deleteCustomToolResource,
  type ToolCategory,
  type ToolResourceItem
} from '../../data/toolsResourcesData';
import {
  PLAYGROUND_LANGUAGES,
  getAllPlaygroundExercises,
  saveCustomPlaygroundExercise,
  deleteCustomPlaygroundExercise,
  getSandboxBackendConfig,
  saveSandboxBackendConfig,
  type PlaygroundExercise,
  type PlaygroundLanguage,
  type SandboxBackendConfig
} from '../../data/playgroundData';
import { Layers, Wrench, Code2, Server, Trash2, PlusCircle, CheckCircle2 } from 'lucide-react';

interface AdminContentPanelProps {
  onStatusMessage: (msg: string) => void;
}

export const AdminContentPanel: React.FC<AdminContentPanelProps> = ({ onStatusMessage }) => {
  // 1. Custom Flashcards
  const [customFlashcards, setCustomFlashcards] = useState<FlashcardItem[]>(() => getCustomFlashcards());
  const [fcDomain, setFcDomain] = useState<'networking' | 'cybersecurity' | 'programming'>('networking');
  const [fcFront, setFcFront] = useState('');
  const [fcBack, setFcBack] = useState('');
  const fcTag = 'Custom Concept';

  // 2. Tools & Resources
  const [toolsList, setToolsList] = useState<ToolResourceItem[]>(() => getAllToolsResources());
  const [toolCategory, setToolCategory] = useState<ToolCategory>('networking');
  const [toolName, setToolName] = useState('');
  const [toolVendor, setToolVendor] = useState('');
  const [toolUrl, setToolUrl] = useState('');
  const [toolSummary, setToolSummary] = useState('');

  // 3. Playground Exercises & Sandbox Config
  const [exercises, setExercises] = useState<PlaygroundExercise[]>(() => getAllPlaygroundExercises());
  const [exLang, setExLang] = useState<PlaygroundLanguage>('python');
  const [exTitle, setExTitle] = useState('');
  const [exDifficulty, setExDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [exStarter, setExStarter] = useState('');
  const [sandboxConfig, setSandboxConfig] = useState<SandboxBackendConfig>(() => getSandboxBackendConfig());

  const handleAddFlashcard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fcFront.trim() || !fcBack.trim()) return;
    const item: FlashcardItem = {
      id: `fc-custom-${Date.now()}`,
      domain: fcDomain,
      front: fcFront.trim(),
      back: fcBack.trim(),
      visualTag: fcTag.trim() || 'Study Card'
    };
    const next = [item, ...customFlashcards];
    saveCustomFlashcards(next);
    setCustomFlashcards(next);
    setFcFront('');
    setFcBack('');
    onStatusMessage(`Added custom flashcard "${item.front}" to ${fcDomain} deck.`);
  };

  const handleDeleteFlashcard = (id: string) => {
    const next = customFlashcards.filter((c) => c.id !== id);
    saveCustomFlashcards(next);
    setCustomFlashcards(next);
    onStatusMessage('Removed custom flashcard.');
  };

  const handleAddTool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!toolName.trim() || !toolUrl.trim()) return;
    const item: ToolResourceItem = {
      id: `tool-custom-${Date.now()}`,
      name: toolName.trim(),
      category: toolCategory,
      vendor: toolVendor.trim() || 'Official Vendor',
      summary: toolSummary.trim() || 'Verified external technical documentation and tooling resource.',
      officialUrl: toolUrl.trim(),
      licenseType: 'Official Docs',
      platforms: ['Web'],
      isCustom: true
    };
    saveCustomToolResource(item);
    setToolsList(getAllToolsResources());
    setToolName('');
    setToolVendor('');
    setToolUrl('');
    setToolSummary('');
    onStatusMessage(`Added tool resource "${item.name}" to Tools & Resources directory.`);
  };

  const handleDeleteTool = (id: string) => {
    deleteCustomToolResource(id);
    setToolsList(getAllToolsResources());
    onStatusMessage('Deleted custom tool resource.');
  };

  const handleAddExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exTitle.trim()) return;
    const item: PlaygroundExercise = {
      id: `ex-custom-${Date.now()}`,
      language: exLang,
      title: exTitle.trim(),
      difficulty: exDifficulty,
      description: 'Instructor-created programming exercise.',
      starterCode: exStarter.trim() || `// ${exTitle.trim()}\n`,
      testCases: [],
      isCustom: true
    };
    saveCustomPlaygroundExercise(item);
    setExercises(getAllPlaygroundExercises());
    setExTitle('');
    setExStarter('');
    onStatusMessage(`Added ${exLang.toUpperCase()} exercise "${item.title}" to Code Playground.`);
  };

  const handleDeleteExercise = (id: string) => {
    deleteCustomPlaygroundExercise(id);
    setExercises(getAllPlaygroundExercises());
    onStatusMessage('Removed custom playground exercise.');
  };

  const handleSaveSandbox = (e: React.FormEvent) => {
    e.preventDefault();
    saveSandboxBackendConfig(sandboxConfig);
    onStatusMessage(
      sandboxConfig.endpointUrl.trim()
        ? 'Execution Sandbox Backend configuration saved.'
        : 'Execution Sandbox cleared (Playground will safely remain in Awaiting Backend state).'
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. Sandbox Execution Backend Config */}
      <form
        onSubmit={handleSaveSandbox}
        className="bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Server className="w-4 h-4 text-indigo-400" />
              <span>Programming Playground Execution Sandbox Backend</span>
            </h3>
            <p className="text-xs text-slate-400">
              Configure your isolated Edge Function / Piston / Judge0 runner endpoint. Leaving empty keeps the Code Playground in honest "Awaiting Execution Sandbox Backend" mode.
            </p>
          </div>
          <span
            className={`text-[11px] font-bold px-3 py-1 rounded-full border self-start ${
              sandboxConfig.endpointUrl.trim()
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
            }`}
          >
            {sandboxConfig.endpointUrl.trim() ? 'Sandbox Connected' : 'Awaiting Execution Sandbox Backend'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1">
            <label className="text-slate-400 font-semibold block">Provider Label</label>
            <input
              type="text"
              value={sandboxConfig.providerName}
              onChange={(e) => setSandboxConfig({ ...sandboxConfig, providerName: e.target.value })}
              placeholder="Supabase Code Sandbox Edge Function"
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
          </div>
          <div className="space-y-1">
            <label className="text-slate-400 font-semibold block">Sandbox Execute Endpoint URL</label>
            <input
              type="url"
              value={sandboxConfig.endpointUrl}
              onChange={(e) => setSandboxConfig({ ...sandboxConfig, endpointUrl: e.target.value })}
              placeholder="https://<project>.supabase.co/functions/v1/code-sandbox"
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Save Sandbox Settings</span>
          </button>
        </div>
      </form>

      {/* 2. Custom Flashcards Manager */}
      <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Layers className="w-4 h-4 text-cyan-400" />
          <span>Course Flashcard Deck Manager ({customFlashcards.length} Custom Cards)</span>
        </h3>

        <form onSubmit={handleAddFlashcard} className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <select
            value={fcDomain}
            onChange={(e) => setFcDomain(e.target.value as any)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
          >
            <option value="networking">Networking</option>
            <option value="cybersecurity">Cybersecurity</option>
            <option value="programming">Programming</option>
          </select>
          <input
            type="text"
            value={fcFront}
            onChange={(e) => setFcFront(e.target.value)}
            placeholder="Term / Question..."
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
          />
          <input
            type="text"
            value={fcBack}
            onChange={(e) => setFcBack(e.target.value)}
            placeholder="Definition / Answer..."
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Add Flashcard</span>
          </button>
        </form>

        {customFlashcards.length > 0 && (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {customFlashcards.map((fc) => (
              <div
                key={fc.id}
                className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase text-cyan-400 mr-2">[{fc.domain}]</span>
                  <span className="font-semibold text-white">{fc.front}</span>
                  <span className="text-slate-400 ml-2">— {fc.back}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteFlashcard(fc.id)}
                  className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg shrink-0"
                  title="Delete flashcard"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Tools & Resources Directory Manager */}
      <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Wrench className="w-4 h-4 text-amber-400" />
          <span>Tools &amp; Resources Directory ({toolsList.length} Entries)</span>
        </h3>

        <form onSubmit={handleAddTool} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <select
              value={toolCategory}
              onChange={(e) => setToolCategory(e.target.value as ToolCategory)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            >
              <option value="networking">Networking</option>
              <option value="cybersecurity">Cybersecurity</option>
              <option value="programming">Programming</option>
            </select>
            <input
              type="text"
              value={toolName}
              onChange={(e) => setToolName(e.target.value)}
              placeholder="Tool Name (e.g. tcpdump)"
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
            <input
              type="text"
              value={toolVendor}
              onChange={(e) => setToolVendor(e.target.value)}
              placeholder="Vendor / Maintainer"
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
            <input
              type="url"
              value={toolUrl}
              onChange={(e) => setToolUrl(e.target.value)}
              placeholder="https://official-docs-url"
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold transition"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Add Tool</span>
            </button>
          </div>
          <input
            type="text"
            value={toolSummary}
            onChange={(e) => setToolSummary(e.target.value)}
            placeholder="Brief description of what learners use this tool for..."
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
          />
        </form>

        <div className="space-y-2 max-h-48 overflow-y-auto">
          {toolsList.filter((t) => t.isCustom).map((t) => (
            <div
              key={t.id}
              className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3 text-xs"
            >
              <div className="min-w-0 truncate">
                <span className="text-[10px] font-bold uppercase text-amber-400 mr-2">[{t.category}]</span>
                <span className="font-semibold text-white">{t.name}</span>
                <span className="text-slate-400 ml-2 font-mono">{t.officialUrl}</span>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteTool(t.id)}
                className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Programming Playground Exercises Manager */}
      <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Code2 className="w-4 h-4 text-indigo-400" />
          <span>Programming Playground Exercises ({exercises.length} Total)</span>
        </h3>

        <form onSubmit={handleAddExercise} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <select
              value={exLang}
              onChange={(e) => setExLang(e.target.value as PlaygroundLanguage)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            >
              {PLAYGROUND_LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>{l.label}</option>
              ))}
            </select>
            <input
              type="text"
              value={exTitle}
              onChange={(e) => setExTitle(e.target.value)}
              placeholder="Exercise Title..."
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
            <select
              value={exDifficulty}
              onChange={(e) => setExDifficulty(e.target.value as any)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Add Exercise</span>
            </button>
          </div>
          <textarea
            rows={2}
            value={exStarter}
            onChange={(e) => setExStarter(e.target.value)}
            placeholder="Starter code snippet..."
            className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-xs"
          />
        </form>

        {exercises.some((ex) => ex.isCustom) && (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {exercises.filter((ex) => ex.isCustom).map((ex) => (
              <div
                key={ex.id}
                className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase text-indigo-400 mr-2">[{ex.language}]</span>
                  <span className="font-semibold text-white">{ex.title}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteExercise(ex.id)}
                  className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
