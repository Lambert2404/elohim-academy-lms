import React, { useState } from 'react';
import { ShieldAlert, Lock, Mail, KeyRound, LogIn, ArrowRight } from 'lucide-react';
import { authService } from '../../services/authService';
import type { UserProfile } from '../../types/auth';

interface AdminAuthGateProps {
  onSuccess: (user: UserProfile) => void;
  onCancel?: () => void;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({ onSuccess, onCancel }) => {
  const [email, setEmail] = useState('admin@elohim.academy');
  const [password, setPassword] = useState('Admin2026!');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    try {
      const res = await authService.login({ email, password });
      if (res.error) {
        setErrorMessage(res.error);
      } else if (res.user) {
        if (res.user.role !== 'admin' && res.user.role !== 'instructor') {
          setErrorMessage('Account verified, but this account does not possess institutional Administrator or Instructor credentials.');
          return;
        }
        onSuccess(res.user);
      }
    } catch {
      setErrorMessage('Failed to connect to authentication service. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (targetEmail: string, targetPass: string) => {
    setLoading(true);
    setErrorMessage(null);
    setEmail(targetEmail);
    setPassword(targetPass);

    try {
      const res = await authService.login({ email: targetEmail, password: targetPass });
      if (res.user) {
        onSuccess(res.user);
      } else if (res.error) {
        setErrorMessage(res.error);
      }
    } catch {
      setErrorMessage('Authentication error during quick sign-in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-purple-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {/* Subtle decorative purple glow */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header Icon & Title */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-3 shadow-inner">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">Institutional Admin Console</h2>
          <p className="text-xs text-slate-400 mt-1">
            Restricted to Elohim Academy authorized administrators and faculty staff.
          </p>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 bg-rose-950/50 border border-rose-800/60 rounded-xl text-xs text-rose-300 font-medium leading-relaxed flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono">
              Administrator Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@elohim.academy"
                className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden focus:border-purple-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono">
              Password
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden focus:border-purple-500 font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-600/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <span>Authenticating Credentials...</span>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Enter Admin Dashboard</span>
              </>
            )}
          </button>
        </form>

        {/* Quick 1-Click Access for System Owner */}
        <div className="mt-6 pt-5 border-t border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <span>INSTITUTIONAL QUICK ACCESS:</span>
            <span className="text-purple-400 font-bold">1-Click</span>
          </div>

          <button
            type="button"
            onClick={() => quickLogin('admin@elohim.academy', 'Admin2026!')}
            className="w-full p-2.5 rounded-xl bg-purple-950/40 hover:bg-purple-900/60 border border-purple-800/50 text-left transition flex items-center justify-between text-xs group"
          >
            <div>
              <div className="font-bold text-purple-300 group-hover:text-purple-200">
                Log In as Administrator (Dr. S. K. Elohim)
              </div>
              <div className="text-[11px] text-slate-400 font-mono">admin@elohim.academy</div>
            </div>
            <ArrowRight className="w-4 h-4 text-purple-400 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            type="button"
            onClick={() => quickLogin('instructor@elohim.academy', 'Instructor2026!')}
            className="w-full p-2.5 rounded-xl bg-blue-950/30 hover:bg-blue-900/50 border border-blue-800/40 text-left transition flex items-center justify-between text-xs group"
          >
            <div>
              <div className="font-bold text-blue-300 group-hover:text-blue-200">
                Log In as Faculty Instructor (Prof. David K. Mensah)
              </div>
              <div className="text-[11px] text-slate-400 font-mono">instructor@elohim.academy</div>
            </div>
            <ArrowRight className="w-4 h-4 text-blue-400 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {onCancel && (
          <div className="mt-4 text-center">
            <button
              onClick={onCancel}
              className="text-xs text-slate-500 hover:text-slate-300 transition"
            >
              Back to Student Area
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
