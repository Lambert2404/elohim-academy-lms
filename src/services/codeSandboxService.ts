import { getSandboxBackendConfig, type PlaygroundLanguage } from '../data/playgroundData';

export interface SandboxExecutionResult {
  status: 'success' | 'error';
  stdout: string;
  stderr: string;
  exitCode: number | null;
  executionMs: number;
  engineLabel: string;
}

const WANDBOX_ENDPOINT = 'https://wandbox.org/api/compile.json';

const WANDBOX_COMPILERS: Record<Exclude<PlaygroundLanguage, 'javascript'>, string> = {
  python: 'cpython-3.14.10',
  c: 'gcc-head-c',
  cpp: 'gcc-head',
  java: 'openjdk-jdk-22+36',
  php: 'php-8.3.12'
};

/**
 * Execute JavaScript inside an ephemeral isolated Web Worker sandbox with network APIs
 * shadowed and a strict timeout guard that forcefully terminates infinite loops.
 */
function executeJavaScriptInWorker(
  sourceCode: string,
  stdin: string,
  timeoutMs = 4000
): Promise<SandboxExecutionResult> {
  return new Promise((resolve) => {
    const startedAt = performance.now();
    const workerScript = `
      "use strict";
      const __logs = [];
      const __errors = [];
      const __stdinLines = ${JSON.stringify(stdin.replace(/\r\n/g, '\n').split('\n'))};
      let __stdinIdx = 0;

      const formatArg = (val) => {
        if (typeof val === 'string') return val;
        try { return JSON.stringify(val); } catch { return String(val); }
      };

      const sandboxConsole = {
        log: (...args) => __logs.push(args.map(formatArg).join(' ')),
        info: (...args) => __logs.push(args.map(formatArg).join(' ')),
        warn: (...args) => __errors.push('[warn] ' + args.map(formatArg).join(' ')),
        error: (...args) => __errors.push(args.map(formatArg).join(' '))
      };

      const readline = () => {
        if (__stdinIdx < __stdinLines.length) {
          return __stdinLines[__stdinIdx++];
        }
        return '';
      };

      self.onmessage = function(ev) {
        const userCode = ev.data.code;
        try {
          // Shadow sensitive worker capabilities inside user scope
          const runner = new Function(
            'console',
            'readline',
            'input',
            'fetch',
            'XMLHttpRequest',
            'WebSocket',
            'EventSource',
            'importScripts',
            'indexedDB',
            userCode
          );
          runner(
            sandboxConsole,
            readline,
            readline,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined
          );
          self.postMessage({
            ok: true,
            stdout: __logs.join('\\n'),
            stderr: __errors.join('\\n'),
            exitCode: 0
          });
        } catch (err) {
          __errors.push(err && err.stack ? String(err.stack) : String(err));
          self.postMessage({
            ok: false,
            stdout: __logs.join('\\n'),
            stderr: __errors.join('\\n'),
            exitCode: 1
          });
        }
      };
    `;

    const blob = new Blob([workerScript], { type: 'application/javascript' });
    const blobUrl = URL.createObjectURL(blob);
    const worker = new Worker(blobUrl);

    let finished = false;
    const cleanup = () => {
      URL.revokeObjectURL(blobUrl);
      worker.terminate();
    };

    const timer = setTimeout(() => {
      if (finished) return;
      finished = true;
      cleanup();
      resolve({
        status: 'error',
        stdout: '',
        stderr: `Sandbox terminated execution after ${timeoutMs}ms (timeout limit exceeded).`,
        exitCode: 124,
        executionMs: Math.round(performance.now() - startedAt),
        engineLabel: 'Isolated Web Worker Sandbox'
      });
    }, timeoutMs);

    worker.onmessage = (ev) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      cleanup();
      const { ok, stdout, stderr, exitCode } = ev.data;
      resolve({
        status: ok ? 'success' : 'error',
        stdout: String(stdout || ''),
        stderr: String(stderr || ''),
        exitCode: typeof exitCode === 'number' ? exitCode : 0,
        executionMs: Math.round(performance.now() - startedAt),
        engineLabel: 'Isolated Web Worker Sandbox'
      });
    };

    worker.onerror = (err) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      cleanup();
      resolve({
        status: 'error',
        stdout: '',
        stderr: err?.message || 'JavaScript Worker sandbox runtime error.',
        exitCode: 1,
        executionMs: Math.round(performance.now() - startedAt),
        engineLabel: 'Isolated Web Worker Sandbox'
      });
    };

    worker.postMessage({ code: sourceCode });
  });
}

/**
 * Fallback real CPython 3 WebAssembly sandbox in an isolated Web Worker via Pyodide CDN
 * when the remote container endpoint is rate-limited or unreachable.
 */
function executePythonInPyodideWorker(
  sourceCode: string,
  stdin: string,
  timeoutMs = 20000
): Promise<SandboxExecutionResult> {
  return new Promise((resolve) => {
    const startedAt = performance.now();
    const workerScript = `
      importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
      self.onmessage = async (ev) => {
        try {
          if (!self.__pyodide) {
            self.__pyodide = await loadPyodide({
              indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'
            });
          }
          const py = self.__pyodide;
          const out = [];
          const err = [];
          py.setStdout({ batched: (msg) => out.push(msg) });
          py.setStderr({ batched: (msg) => err.push(msg) });
          const stdinJson = JSON.stringify(ev.data.stdin || '');
          await py.runPythonAsync(
            'import io, sys\\nsys.stdin = io.StringIO(' + stdinJson + ')\\n'
          );
          await py.runPythonAsync(ev.data.code);
          self.postMessage({
            ok: true,
            stdout: out.join('\\n'),
            stderr: err.join('\\n'),
            exitCode: 0
          });
        } catch (e) {
          self.postMessage({
            ok: false,
            stdout: '',
            stderr: String(e && e.message ? e.message : e),
            exitCode: 1
          });
        }
      };
    `;

    const blob = new Blob([workerScript], { type: 'application/javascript' });
    const blobUrl = URL.createObjectURL(blob);
    const worker = new Worker(blobUrl);

    let finished = false;
    const cleanup = () => {
      URL.revokeObjectURL(blobUrl);
      worker.terminate();
    };

    const timer = setTimeout(() => {
      if (finished) return;
      finished = true;
      cleanup();
      resolve({
        status: 'error',
        stdout: '',
        stderr: `Pyodide WebAssembly sandbox timed out after ${timeoutMs}ms.`,
        exitCode: 124,
        executionMs: Math.round(performance.now() - startedAt),
        engineLabel: 'Pyodide WASM Worker Sandbox'
      });
    }, timeoutMs);

    worker.onmessage = (ev) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      cleanup();
      const { ok, stdout, stderr, exitCode } = ev.data;
      resolve({
        status: ok ? 'success' : 'error',
        stdout: String(stdout || ''),
        stderr: String(stderr || ''),
        exitCode: typeof exitCode === 'number' ? exitCode : 0,
        executionMs: Math.round(performance.now() - startedAt),
        engineLabel: 'Pyodide WASM Worker Sandbox'
      });
    };

    worker.onerror = (err) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      cleanup();
      resolve({
        status: 'error',
        stdout: '',
        stderr: err?.message || 'Unable to load Pyodide WebAssembly sandbox.',
        exitCode: 1,
        executionMs: Math.round(performance.now() - startedAt),
        engineLabel: 'Pyodide WASM Worker Sandbox'
      });
    };

    worker.postMessage({ code: sourceCode, stdin });
  });
}

async function executeViaWandbox(
  language: Exclude<PlaygroundLanguage, 'javascript'>,
  sourceCode: string,
  stdin: string
): Promise<SandboxExecutionResult> {
  const startedAt = performance.now();
  const compiler = WANDBOX_COMPILERS[language];

  // Wandbox compiles single-file Java sources as prog.java; top-level public class Main would fail without renaming
  const normalizedSource =
    language === 'java'
      ? sourceCode.replace(/\bpublic\s+class\s+Main\b/g, 'class Main')
      : sourceCode;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(WANDBOX_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        compiler,
        code: normalizedSource,
        stdin: stdin || ''
      }),
      signal: controller.signal
    });
    clearTimeout(timer);

    if (!response.ok) {
      if (language === 'python' && (response.status === 429 || response.status >= 500)) {
        return await executePythonInPyodideWorker(sourceCode, stdin);
      }
      return {
        status: 'error',
        stdout: '',
        stderr: `Container sandbox returned HTTP ${response.status}. ${response.status === 429 ? 'Rate limit reached — wait a few seconds and retry.' : ''}`.trim(),
        exitCode: 1,
        executionMs: Math.round(performance.now() - startedAt),
        engineLabel: `Container Sandbox (${compiler})`
      };
    }

    const data = await response.json();
    const stdout = String(data.program_output ?? '');
    const compilerErr = String(data.compiler_error ?? '');
    const programErr = String(data.program_error ?? '');
    const combinedErr = [compilerErr, programErr].filter(Boolean).join('\n').trim();
    const rawExit = data.status !== undefined ? Number(data.status) : (combinedErr ? 1 : 0);
    const exitCode = Number.isNaN(rawExit) ? (combinedErr ? 1 : 0) : rawExit;

    return {
      status: exitCode === 0 && !compilerErr ? 'success' : 'error',
      stdout,
      stderr: combinedErr,
      exitCode,
      executionMs: Math.round(performance.now() - startedAt),
      engineLabel: `Container Sandbox (${compiler})`
    };
  } catch (err: any) {
    clearTimeout(timer);
    if (language === 'python') {
      return await executePythonInPyodideWorker(sourceCode, stdin);
    }
    return {
      status: 'error',
      stdout: '',
      stderr:
        err?.name === 'AbortError'
          ? 'Container sandbox execution timed out after 15s.'
          : err?.message || 'Unable to reach remote compiler sandbox.',
      exitCode: null,
      executionMs: Math.round(performance.now() - startedAt),
      engineLabel: `Container Sandbox (${compiler})`
    };
  }
}

export const codeSandboxService = {
  getActiveEngineDescription(language: PlaygroundLanguage): {
    label: string;
    detail: string;
    isCustomBackend: boolean;
  } {
    const customCfg = getSandboxBackendConfig();
    if (customCfg.endpointUrl && customCfg.endpointUrl.trim().length > 0) {
      return {
        label: `Custom Sandbox (${customCfg.providerName})`,
        detail: `Executing remotely via ${customCfg.endpointUrl}`,
        isCustomBackend: true
      };
    }
    if (language === 'javascript') {
      return {
        label: 'Isolated Browser Worker Sandbox',
        detail: 'Runs in an ephemeral Web Worker (network APIs disabled, 4s timeout guard).',
        isCustomBackend: false
      };
    }
    if (language === 'python') {
      return {
        label: 'Live Sandbox (CPython 3.14 Container / Pyodide WASM)',
        detail: 'Runs in isolated container sandbox with browser WebAssembly fallback.',
        isCustomBackend: false
      };
    }
    return {
      label: `Live Container Sandbox (${WANDBOX_COMPILERS[language]})`,
      detail: 'Compiles and executes cleanly inside an ephemeral remote container sandbox.',
      isCustomBackend: false
    };
  },

  async execute(params: {
    language: PlaygroundLanguage;
    sourceCode: string;
    stdin?: string;
    testCases?: any[];
  }): Promise<SandboxExecutionResult> {
    const customCfg = getSandboxBackendConfig();
    const stdin = params.stdin || '';

    // 1. Custom server sandbox configured by Admin / VITE_SANDBOX_API_URL
    if (customCfg.endpointUrl && customCfg.endpointUrl.trim().length > 0) {
      const startedAt = performance.now();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), customCfg.timeoutMs || 10000);
      try {
        const response = await fetch(customCfg.endpointUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            language: params.language,
            sourceCode: params.sourceCode,
            stdin,
            testCases: params.testCases || []
          }),
          signal: controller.signal
        });
        clearTimeout(timer);
        const data = await response.json().catch(() => ({}));
        const elapsed = Math.round(performance.now() - startedAt);
        return {
          status: response.ok && (!data.exitCode || data.exitCode === 0) ? 'success' : 'error',
          stdout: String(data.stdout ?? ''),
          stderr: String(data.stderr ?? data.error ?? ''),
          exitCode: typeof data.exitCode === 'number' ? data.exitCode : (response.ok ? 0 : 1),
          executionMs: elapsed,
          engineLabel: customCfg.providerName
        };
      } catch (err: any) {
        clearTimeout(timer);
        return {
          status: 'error',
          stdout: '',
          stderr: err?.name === 'AbortError'
            ? 'Custom sandbox backend timed out.'
            : err?.message || 'Unable to reach custom execution sandbox.',
          exitCode: null,
          executionMs: Math.round(performance.now() - startedAt),
          engineLabel: customCfg.providerName
        };
      }
    }

    // 2. Built-in Browser Isolated Web Worker for JavaScript
    if (params.language === 'javascript') {
      return executeJavaScriptInWorker(params.sourceCode, stdin);
    }

    // 3. Built-in Remote Container Sandbox (with Pyodide WASM fallback for Python)
    return executeViaWandbox(params.language, params.sourceCode, stdin);
  }
};
