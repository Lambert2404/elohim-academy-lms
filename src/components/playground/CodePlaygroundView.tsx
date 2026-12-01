import React, { useMemo, useRef, useState } from 'react';
import {
  PLAYGROUND_LANGUAGES,
  getAllPlaygroundExercises,
  getSandboxBackendConfig,
  type PlaygroundExercise,
  type PlaygroundLanguage
} from '../../data/playgroundData';
import {
  Code2,
  Play,
  RotateCcw,
  Copy,
  Check,
  Download,
  AlertTriangle,
  Terminal,
  CheckCircle2,
  Server
} from 'lucide-react';

interface SandboxExecutionResult {
  status: 'success' | 'error';
  stdout: string;
  stderr: string;
  exitCode: number | null;
  executionMs?: number;
}

const KEYWORD_SETS: Record<PlaygroundLanguage, Set<string>> = {
  python: new Set(['def', 'import', 'from', 'if', 'else', 'elif', 'for', 'while', 'return', 'class', 'try', 'except', 'with', 'as', 'in', 'and', 'or', 'not', 'True', 'False', 'None', 'print']),
  java: new Set(['public', 'private', 'protected', 'class', 'static', 'void', 'final', 'new', 'return', 'if', 'else', 'for', 'while', 'import', 'package', 'boolean', 'int', 'String', 'true', 'false', 'null']),
  c: new Set(['#include', 'int', 'unsigned', 'char', 'void', 'return', 'if', 'else', 'for', 'while', 'struct', 'typedef', 'sizeof', 'const', 'printf']),
  cpp: new Set(['#include', 'int', 'void', 'return', 'if', 'else', 'for', 'while', 'const', 'auto', 'class', 'struct', 'std', 'using', 'namespace', 'true', 'false']),
  javascript: new Set(['const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'import', 'export', 'async', 'await', 'try', 'catch', 'true', 'false', 'null', 'undefined', 'console']),
  php: new Set(['<?php', 'function', 'return', 'if', 'else', 'foreach', 'for', 'while', 'echo', 'true', 'false', 'null', 'require', 'include', 'array', 'class', 'public', 'private'])
};

function renderHighlightedLine(line: string, language: PlaygroundLanguage): React.ReactNode {
  if (!line) return ' ';
  const trimmed = line.trimStart();
  if (
    (language === 'python' && trimmed.startsWith('#')) ||
    (language === 'php' && (trimmed.startsWith('//') || trimmed.startsWith('#'))) ||
    (language !== 'python' && trimmed.startsWith('//'))
  ) {
    return <span className="text-slate-500 italic">{line}</span>;
  }

  const keywords = KEYWORD_SETS[language];
  const tokens = line.split(/("[^"]*"|'[^']*'|`[^`]*`|\b[A-Za-z_#<?][A-Za-z0-9_]*\b|\b\d+\b)/g);

  return tokens.map((tok, idx) => {
    if (!tok) return null;
    if (
      (tok.startsWith('"') && tok.endsWith('"')) ||
      (tok.startsWith("'") && tok.endsWith("'")) ||
      (tok.startsWith('`') && tok.endsWith('`'))
    ) {
      return (
        <span key={idx} className="text-emerald-300">
          {tok}
        </span>
      );
    }
    if (/^\d+$/.test(tok)) {
      return (
        <span key={idx} className="text-amber-300">
          {tok}
        </span>
      );
    }
    if (keywords.has(tok)) {
      return (
        <span key={idx} className="text-cyan-300 font-semibold">
          {tok}
        </span>
      );
    }
    return <React.Fragment key={idx}>{tok}</React.Fragment>;
  });
}

export const CodePlaygroundView: React.FC = () => {
  const allExercises = useMemo(() => getAllPlaygroundExercises(), []);
  const sandboxConfig = useMemo(() => getSandboxBackendConfig(), []);
  const isSandboxConfigured = Boolean(sandboxConfig.endpointUrl && sandboxConfig.endpointUrl.trim().length > 0);

  const [language, setLanguage] = useState<PlaygroundLanguage>('python');
  const languageExercises = useMemo(
    () => allExercises.filter((ex) => ex.language === language),
    [allExercises, language]
  );

  const [selectedExerciseId, setSelectedExerciseId] = useState<string>(languageExercises[0]?.id || 'ex-py-subnet');
  const activeExercise: PlaygroundExercise = useMemo(() => {
    return (
      languageExercises.find((ex) => ex.id === selectedExerciseId) ||
      languageExercises[0] || {
        id: `custom-${language}`,
        language,
        title: `${language.toUpperCase()} Scratchpad`,
        difficulty: 'Beginner',
        description: 'Write and inspect code for this language.',
        starterCode: '',
        testCases: []
      }
    );
  }, [languageExercises, selectedExerciseId, language]);

  const [codeByExercise, setCodeByExercise] = useState<Record<string, string>>({});
  const currentCode = codeByExercise[activeExercise.id] ?? activeExercise.starterCode;

  const [stdinText, setStdinText] = useState('');
  const [copied, setCopied] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [execResult, setExecResult] = useState<SandboxExecutionResult | null>(null);

  const preRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const activeLangMeta = useMemo(
    () => PLAYGROUND_LANGUAGES.find((l) => l.id === language) || PLAYGROUND_LANGUAGES[0],
    [language]
  );

  const lines = useMemo(() => currentCode.split('\n'), [currentCode]);

  const handleLanguageChange = (nextLang: PlaygroundLanguage) => {
    setLanguage(nextLang);
    const firstMatch = allExercises.find((ex) => ex.language === nextLang);
    if (firstMatch) {
      setSelectedExerciseId(firstMatch.id);
    }
    setExecResult(null);
  };

  const handleExerciseChange = (nextId: string) => {
    setSelectedExerciseId(nextId);
    setExecResult(null);
  };

  const handleCodeChange = (nextValue: string) => {
    setCodeByExercise((prev) => ({
      ...prev,
      [activeExercise.id]: nextValue
    }));
  };

  const handleResetCode = () => {
    setCodeByExercise((prev) => ({
      ...prev,
      [activeExercise.id]: activeExercise.starterCode
    }));
    setExecResult(null);
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(currentCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadCode = () => {
    const blob = new Blob([currentCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeLangMeta.extension;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleEditorScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    const { scrollTop, scrollLeft } = e.currentTarget;
    if (preRef.current) {
      preRef.current.scrollTop = scrollTop;
      preRef.current.scrollLeft = scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = scrollTop;
    }
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = currentCode.slice(0, start) + '    ' + currentCode.slice(end);
      handleCodeChange(updated);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  };

  const handleExecuteCode = async () => {
    if (!isSandboxConfigured || isRunning) return;
    setIsRunning(true);
    setExecResult(null);
    const startedAt = performance.now();
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), sandboxConfig.timeoutMs || 8000);
      const response = await fetch(sandboxConfig.endpointUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          sourceCode: currentCode,
          stdin: stdinText,
          testCases: activeExercise.testCases
        }),
        signal: controller.signal
      });
      clearTimeout(timer);

      const data = await response.json().catch(() => ({}));
      const elapsed = Math.round(performance.now() - startedAt);

      if (!response.ok) {
        setExecResult({
          status: 'error',
          stdout: String(data.stdout || ''),
          stderr: String(data.error || data.stderr || `Sandbox backend returned HTTP ${response.status}`),
          exitCode: typeof data.exitCode === 'number' ? data.exitCode : 1,
          executionMs: elapsed
        });
      } else {
        setExecResult({
          status: data.exitCode && data.exitCode !== 0 ? 'error' : 'success',
          stdout: String(data.stdout ?? ''),
          stderr: String(data.stderr ?? ''),
          exitCode: typeof data.exitCode === 'number' ? data.exitCode : 0,
          executionMs: elapsed
        });
      }
    } catch (err: any) {
      setExecResult({
        status: 'error',
        stdout: '',
        stderr: err?.name === 'AbortError'
          ? 'Sandbox execution timed out before returning output.'
          : (err?.message || 'Unable to reach configured execution sandbox endpoint.'),
        exitCode: null
      });
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-6 sm:p-8 space-y-6 text-slate-900 dark:text-slate-100">
      {/* Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950/60 border border-slate-800 p-6 sm:p-8 text-white shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-400/30 text-indigo-300 text-xs font-semibold uppercase tracking-wider">
              <Code2 className="w-3.5 h-3.5" />
              <span>Multi-Language Programming Playground</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Code Editor &amp; Structured Programming Exercises
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Practice Python, Java, C, C++, JavaScript, and PHP with syntax highlighting, starter exercises, and documented test cases. Remote compilation/execution requires an isolated server-side container sandbox.
            </p>
          </div>

          <div
            className={`px-4 py-3 rounded-2xl border text-xs shrink-0 space-y-1 ${
              isSandboxConfigured
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
            }`}
          >
            <div className="font-bold flex items-center gap-1.5">
              {isSandboxConfigured ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-400" />
              )}
              <span>
                {isSandboxConfigured ? `Connected: ${sandboxConfig.providerName}` : 'Awaiting Execution Sandbox Backend'}
              </span>
            </div>
            <div className="text-[11px] opacity-85">
              {isSandboxConfigured
                ? `Target Runtime: ${activeLangMeta.runtimeLabel}`
                : 'Editor, starter code & test specifications active. Output is never simulated.'}
            </div>
          </div>
        </div>
      </div>

      {/* Language Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {PLAYGROUND_LANGUAGES.map((lang) => (
            <button
              key={lang.id}
              type="button"
              onClick={() => handleLanguageChange(lang.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                language === lang.id
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-500/40'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="exercise-select" className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Exercise:
          </label>
          <select
            id="exercise-select"
            value={activeExercise.id}
            onChange={(e) => handleExerciseChange(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold focus:outline-none focus:border-indigo-500"
          >
            {languageExercises.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.title} ({ex.difficulty})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Split Editor + Exercise Spec */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Code Editor Card */}
        <div className="lg:col-span-8 rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden shadow-lg flex flex-col">
          {/* Toolbar */}
          <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
              <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-semibold">
                {activeLangMeta.extension}
              </span>
              <span className="text-[11px] text-slate-400">{activeLangMeta.runtimeLabel}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={handleResetCode}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadCode}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save</span>
              </button>
              <button
                type="button"
                onClick={handleExecuteCode}
                disabled={!isSandboxConfigured || isRunning}
                title={
                  isSandboxConfigured
                    ? 'Run code in configured execution sandbox'
                    : 'Awaiting Execution Sandbox Backend configuration'
                }
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                  isSandboxConfigured
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <Play className="w-3.5 h-3.5" />
                <span>{isRunning ? 'Executing...' : isSandboxConfigured ? 'Run Code' : 'Run (Requires Sandbox)'}</span>
              </button>
            </div>
          </div>

          {/* Synchronized Line Numbers + Syntax Highlight Overlay + Textarea */}
          <div className="relative flex h-96 bg-slate-950 font-mono text-xs leading-6">
            <div
              ref={gutterRef}
              aria-hidden="true"
              className="w-12 py-4 pr-3 text-right text-slate-600 bg-slate-950 border-r border-slate-900 select-none overflow-hidden shrink-0"
            >
              {lines.map((_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>

            <div className="relative flex-1 overflow-hidden">
              <pre
                ref={preRef}
                aria-hidden="true"
                className="absolute inset-0 m-0 p-4 font-mono text-xs leading-6 text-slate-200 whitespace-pre overflow-hidden pointer-events-none"
              >
                {lines.map((ln, idx) => (
                  <div key={idx}>{renderHighlightedLine(ln, language)}</div>
                ))}
              </pre>
              <textarea
                aria-label={`${activeLangMeta.label} source code editor`}
                value={currentCode}
                onChange={(e) => handleCodeChange(e.target.value)}
                onScroll={handleEditorScroll}
                onKeyDown={handleEditorKeyDown}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                className="relative z-10 w-full h-full p-4 bg-transparent text-transparent caret-cyan-400 font-mono text-xs leading-6 whitespace-pre overflow-auto resize-none focus:outline-none selection:bg-cyan-500/30"
              />
            </div>
          </div>

          {/* Honest Execution Output Console */}
          <div className="border-t border-slate-800 bg-slate-900/80 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                <span>Sandbox Execution Console</span>
              </span>
              {execResult?.executionMs !== undefined && (
                <span className="text-[11px] font-mono text-slate-400">
                  Exit: {execResult.exitCode ?? 'N/A'} • {execResult.executionMs}ms
                </span>
              )}
            </div>

            {!isSandboxConfigured ? (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2.5">
                <Server className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold">Awaiting Execution Sandbox Backend</div>
                  <p className="text-[11px] text-amber-100/80 leading-relaxed">
                    Elohim Academy enforces strict honest execution: compiler and runtime outputs are never fabricated client-side. Configure <code className="px-1 py-0.5 rounded bg-slate-900 text-amber-300">VITE_SANDBOX_API_URL</code> or set a sandbox endpoint in Admin Console (`POST` JSON accepting <code className="px-1 py-0.5 rounded bg-slate-900 text-amber-300">language, sourceCode, stdin, testCases</code>) to run code remotely.
                  </p>
                </div>
              </div>
            ) : execResult ? (
              <div className="space-y-2 font-mono text-xs">
                {execResult.stdout && (
                  <pre className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-emerald-300 whitespace-pre-wrap">
                    {execResult.stdout}
                  </pre>
                )}
                {execResult.stderr && (
                  <pre className="p-3 rounded-xl bg-rose-950/30 border border-rose-500/30 text-rose-300 whitespace-pre-wrap">
                    {execResult.stderr}
                  </pre>
                )}
              </div>
            ) : (
              <div className="text-xs text-slate-400 font-mono">
                Sandbox endpoint ready ({sandboxConfig.endpointUrl}). Click Run Code to execute.
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Prompt, Stdin & Test Cases */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
                {activeExercise.difficulty}
              </span>
              <span className="text-[11px] font-mono text-slate-400">{activeLangMeta.label}</span>
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{activeExercise.title}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeExercise.description}
            </p>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2.5 shadow-xs">
            <label htmlFor="playground-stdin" className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
              Standard Input (`stdin`)
            </label>
            <textarea
              id="playground-stdin"
              rows={3}
              value={stdinText}
              onChange={(e) => setStdinText(e.target.value)}
              placeholder="Optional input passed to the sandbox runner..."
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Expected Test Cases ({activeExercise.testCases.length})
            </h3>
            {activeExercise.testCases.length === 0 ? (
              <div className="text-xs text-slate-400">No predefined test cases for this exercise.</div>
            ) : (
              <div className="space-y-2.5">
                {activeExercise.testCases.map((tc) => (
                  <div
                    key={tc.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs font-mono"
                  >
                    <div className="font-sans font-semibold text-slate-800 dark:text-slate-200">{tc.label}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Input: {tc.input}</div>
                    <pre className="p-2 rounded bg-slate-900 text-emerald-300 text-[11px] whitespace-pre-wrap">
                      {tc.expectedOutput}
                    </pre>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
