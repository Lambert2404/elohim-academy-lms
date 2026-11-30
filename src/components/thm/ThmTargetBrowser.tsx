import React, { useState } from 'react';
import type { ThmRoom } from '../../types/thm';
import {
  Globe,
  RotateCcw,
  ArrowLeft,
  Code2,
  Lock,
  ShieldCheck
} from 'lucide-react';

interface ThmTargetBrowserProps {
  room: ThmRoom;
}

export const ThmTargetBrowser: React.FC<ThmTargetBrowserProps> = ({ room }) => {
  const [currentPath, setCurrentPath] = useState('/');
  const [urlInput, setUrlInput] = useState(`http://${room.target.ip}/`);
  const [showSource, setShowSource] = useState(false);

  // Vulnerable Login Form State
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [loginError, setLoginError] = useState('');

  const navigateTo = (path: string) => {
    let normalized = path;
    if (normalized.startsWith(`http://${room.target.ip}`)) {
      normalized = normalized.replace(`http://${room.target.ip}`, '') || '/';
    }
    if (!normalized.startsWith('/')) {
      normalized = '/' + normalized;
    }

    setCurrentPath(normalized);
    setUrlInput(`http://${room.target.ip}${normalized}`);
    setLoginError('');
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateTo(urlInput);
  };

  const handleSqliLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanU = loginUser.trim();
    // SQL Injection bypass check: ' or 1=1-- or admin' -- or ' or '1'='1
    const isSqli = cleanU.includes("' or 1=1") || cleanU.includes("' OR 1=1") || cleanU.includes("' or '1'='1") || cleanU.includes("admin' --");

    if (isSqli) {
      setLoginSuccess(true);
      setLoginError('');
    } else {
      setLoginError('Invalid credentials. SQL query failed: SELECT * FROM users WHERE username = \'' + cleanU + '\'');
    }
  };

  const currentPage = room.target.webPages?.[currentPath] || {
    title: '404 Not Found',
    body: `<div class="p-6 bg-slate-900 border border-slate-800 rounded-xl text-center"><h2 class="text-xl font-bold text-rose-400">404 Not Found</h2><p class="text-xs text-slate-400 mt-2">The requested URL ${currentPath} was not found on this server.</p></div>`
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 overflow-hidden text-slate-200">
      {/* Browser Chrome / Header Bar */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-2.5 flex items-center gap-3">
        {/* Navigation Buttons */}
        <div className="flex items-center gap-1.5 text-slate-400">
          <button 
            onClick={() => navigateTo('/')}
            className="p-1 hover:bg-slate-800 rounded hover:text-white transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <button 
            onClick={() => navigateTo(currentPath)}
            className="p-1 hover:bg-slate-800 rounded hover:text-white transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Address Bar */}
        <form onSubmit={handleUrlSubmit} className="flex-1 max-w-2xl">
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 focus-within:border-cyan-500">
            <Globe className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="flex-1 bg-transparent text-xs font-mono text-white outline-none border-none p-0 focus:ring-0"
            />
          </div>
        </form>

        {/* Source Code Toggle Button */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSource(!showSource)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-mono transition border ${
              showSource
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>{showSource ? 'Render View' : 'View Source'}</span>
          </button>
        </div>
      </div>

      {/* Main Browser Viewport */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-950">
        <div className="max-w-3xl mx-auto">
          {showSource ? (
            /* HTML Source Code Inspector */
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs text-slate-300 space-y-2 overflow-x-auto shadow-xl">
              <div className="text-slate-500 pb-2 border-b border-slate-800 flex items-center justify-between">
                <span>view-source:http://{room.target.ip}{currentPath}</span>
                <span className="text-cyan-400">Developer Comments Visible</span>
              </div>
              <pre className="text-slate-300 leading-relaxed font-mono">
                {`<!DOCTYPE html>
<html>
  <head>
    <title>${currentPage.title}</title>
  </head>
  <body>
    ${currentPage.sourceCodeComment || '<!-- Note: Debug logging enabled for maintenance -->'}
    ${currentPage.body.trim()}
  </body>
</html>`}
              </pre>
            </div>
          ) : (
            /* Rendered HTML Web Application */
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
              {/* Site Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold text-sm">
                    EA
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white tracking-tight">{currentPage.title}</h2>
                    <p className="text-[11px] text-slate-400 font-mono">http://{room.target.ip}{currentPath}</p>
                  </div>
                </div>

                {/* Quick Subpage Navigation Pills */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigateTo('/')}
                    className="px-2.5 py-1 text-xs rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                  >
                    Home
                  </button>
                  <button
                    onClick={() => navigateTo('/robots.txt')}
                    className="px-2.5 py-1 text-xs rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                  >
                    robots.txt
                  </button>
                  <button
                    onClick={() => navigateTo('/internal_admin/')}
                    className="px-2.5 py-1 text-xs rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                  >
                    Admin Area
                  </button>
                </div>
              </div>

              {/* Rendered Body HTML */}
              <div
                dangerouslySetInnerHTML={{ __html: currentPage.body }}
                className="text-slate-200 text-xs sm:text-sm leading-relaxed"
              />

              {/* Interactive Vulnerable SQLi Portal Demo */}
              {currentPath === '/internal_admin/' && !loginSuccess && (
                <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 mt-4 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase font-mono">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Administrative Login Bypass Challenge</span>
                  </div>

                  <form onSubmit={handleSqliLogin} className="space-y-3">
                    <div>
                      <label className="block text-xs font-mono text-slate-400 mb-1">Username / Identifier</label>
                      <input
                        type="text"
                        value={loginUser}
                        onChange={(e) => setLoginUser(e.target.value)}
                        placeholder="e.g. admin' OR 1=1--"
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono text-white focus:outline-hidden focus:border-cyan-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-slate-400 mb-1">Password</label>
                      <input
                        type="password"
                        value={loginPass}
                        onChange={(e) => setLoginPass(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono text-white focus:outline-hidden focus:border-cyan-500"
                      />
                    </div>

                    {loginError && (
                      <div className="p-2.5 rounded bg-rose-950/40 border border-rose-800 text-[11px] text-rose-300 font-mono">
                        {loginError}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-lg transition"
                    >
                      Authenticate to Admin Console
                    </button>
                  </form>
                </div>
              )}

              {loginSuccess && currentPath === '/internal_admin/' && (
                <div className="p-5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 space-y-2 animate-in fade-in">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>SQL INJECTION AUTHENTICATION BYPASS SUCCESSFUL!</span>
                  </div>
                  <p className="text-xs">You successfully bypassed authentication using SQL injection payload.</p>
                  <div className="p-3 bg-black/60 rounded font-mono text-xs text-cyan-300">
                    ADMIN VAULT FLAG: {'ELOHIM{0w4sp_sqli_byp4ss_succ3ss_2026}'}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
