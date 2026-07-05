/**
 * Auth component — Login / Sign Up screen for Idea Vault.
 *
 * Uses Supabase email auth under the hood, but presents a "Username"
 * field to the user.  Usernames are mapped to synthetic emails
 * (e.g. "adeeb" → "adeeb@ideavault.local") so Supabase stays happy.
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, LogIn, UserPlus, Eye, EyeOff, AlertTriangle, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

/** Convert a plain username into a synthetic email for Supabase auth. */
const toEmail = (username: string) => `${username.toLowerCase().trim()}@ideavault.app`;

interface AuthProps {
  onAuth: () => void;
}

export default function Auth({ onAuth }: AuthProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const resetFields = () => {
    setName('');
    setUsername('');
    setPassword('');
    setConfirmPassword('');
    setError(null);
    setSuccessMsg(null);
  };

  const switchMode = (next: 'login' | 'signup') => {
    resetFields();
    setMode(next);
  };

  /* ------------------------------------------------------------------ */
  /*  Sign Up                                                            */
  /* ------------------------------------------------------------------ */
  const handleSignUp = async () => {
    setError(null);
    setSuccessMsg(null);

    if (!name.trim()) return setError('Please enter your name.');
    if (!username.trim()) return setError('Please choose a username.');
    if (username.trim().length < 3) return setError('Username must be at least 3 characters.');
    if (/\s/.test(username.trim())) return setError('Username cannot contain spaces.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    if (password !== confirmPassword) return setError('Passwords do not match.');

    // Check if Supabase is configured
    if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
       return setError('Missing configuration: Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env.local file.');
    }

    setLoading(true);

    try {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: toEmail(username),
        password,
        options: {
          data: { display_name: name.trim(), username: username.trim().toLowerCase() },
        },
      });

      if (signUpError) {
        setLoading(false);
        if (signUpError.message.toLowerCase().includes('already registered')) {
          return setError('This username is already taken. Try another one.');
        }
        return setError(signUpError.message);
      }

      // If signUp returned a session directly (email confirmation disabled),
      // we're already logged in — no need for a second call.
      if (signUpData?.session) {
        setLoading(false);
        setSuccessMsg('Account created successfully!');
        onAuth();
        return;
      }

      // Supabase may return a user but no session when email confirmation is on.
      // Since we use synthetic emails, try signing in immediately.
      setSuccessMsg('Account created! Logging you in…');

      const { error: loginError } = await supabase.auth.signInWithPassword({
        email: toEmail(username),
        password,
      });

      setLoading(false);

      if (loginError) {
        // This usually means email confirmation is required in the Supabase dashboard.
        return setError(
          'Account created, but login failed. Please go to your Supabase dashboard → Authentication → Providers → Email, and disable "Confirm email". Then try signing up again.'
        );
      }

      onAuth();
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'An unexpected error occurred during sign up.');
    }
  };

  /* ------------------------------------------------------------------ */
  /*  Login                                                              */
  /* ------------------------------------------------------------------ */
  const handleLogin = async () => {
    setError(null);
    setSuccessMsg(null);

    if (!username.trim()) return setError('Please enter your username.');
    if (!password) return setError('Please enter your password.');

    // Check if Supabase is configured
    if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
       return setError('Missing configuration: Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env.local file.');
    }

    setLoading(true);

    try {
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email: toEmail(username),
        password,
      });

      setLoading(false);

      if (loginError) {
        if (loginError.message.toLowerCase().includes('invalid login credentials')) {
          return setError('Invalid username or password.');
        }
        if (loginError.message.toLowerCase().includes('email not confirmed')) {
          return setError('Your account is not confirmed. Please disable "Confirm email" in your Supabase dashboard → Authentication → Providers → Email.');
        }
        return setError(loginError.message);
      }

      onAuth();
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'An unexpected error occurred during login.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'signup') handleSignUp();
    else handleLogin();
  };

  /* ------------------------------------------------------------------ */
  /*  Render                                                             */
  /* ------------------------------------------------------------------ */
  return (
    <div className="min-h-screen premium-bg text-gray-200 font-sans antialiased selection:bg-cyan-500/20 selection:text-cyan-200 relative overflow-hidden flex items-center justify-center px-4">
      {/* Same background orbs as App.tsx for visual consistency */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] h-[45rem] w-[45rem] rounded-full bg-purple-600/12 filter blur-[120px] animate-float-1" />
        <div className="absolute top-[10%] right-[-10%] h-[38rem] w-[38rem] rounded-full bg-cyan-500/12 filter blur-[130px] animate-drift" />
        <div className="absolute bottom-[-10%] right-[-10%] h-[40rem] w-[40rem] rounded-full bg-pink-600/10 filter blur-[120px] animate-float-2" />
        <div className="absolute top-[30%] left-[15%] h-[35rem] w-[35rem] rounded-full bg-fuchsia-600/10 filter blur-[120px] animate-drift" />

        <div className="absolute top-[15%] left-[25%] h-1.5 w-1.5 rounded-full bg-purple-400 opacity-20 filter blur-[1px] animate-float-1" />
        <div className="absolute top-[35%] right-[30%] h-1.5 w-1.5 rounded-full bg-cyan-400 opacity-30 filter blur-[1px] animate-float-2" />
        <div className="absolute top-[50%] right-[20%] h-2 w-2 rounded-full bg-pink-400 opacity-15 filter blur-[2px] animate-float-2" />
        <div className="absolute bottom-[25%] left-[45%] h-1 w-1 rounded-full bg-fuchsia-400 opacity-25 filter blur-[1px] animate-float-1" />
      </div>

      {/* Auth Card */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="glass-panel rounded-3xl p-8 md:p-10 space-y-8">
          {/* Logo / Title */}
          <div className="text-center space-y-3">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.35)] mx-auto"
            >
              <Sparkles className="h-7 w-7 animate-pulse text-cyan-300" />
            </motion.div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Idea Vault
            </h1>
            <p className="text-white/40 text-xs font-light">
              {mode === 'login' ? 'Welcome back. Sign in to continue.' : 'Create your account to get started.'}
            </p>
          </div>

          {/* Neon divider */}
          <div className="neon-divider animate-pulse" style={{ animationDuration: '4s' }} />

          {/* Mode toggle pills */}
          <div className="flex items-center gap-2 p-1 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 cursor-pointer ${
                mode === 'login'
                  ? 'bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                  : 'border border-transparent text-white/40 hover:text-white/60'
              }`}
            >
              <span className="flex items-center justify-center gap-1.5">
                <LogIn className="h-3.5 w-3.5" /> Login
              </span>
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 cursor-pointer ${
                mode === 'signup'
                  ? 'bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                  : 'border border-transparent text-white/40 hover:text-white/60'
              }`}
            >
              <span className="flex items-center justify-center gap-1.5">
                <UserPlus className="h-3.5 w-3.5" /> Sign Up
              </span>
            </button>
          </div>

          {/* Error / Success messages */}
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex items-start gap-2.5 rounded-2xl border border-rose-500/25 bg-rose-500/8 px-4 py-3 text-xs text-rose-200"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                <span>{error}</span>
              </motion.div>
            )}
            {successMsg && (
              <motion.div
                key="success"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex items-start gap-2.5 rounded-2xl border border-emerald-500/25 bg-emerald-500/8 px-4 py-3 text-xs text-emerald-200"
              >
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                <span>{successMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, x: mode === 'signup' ? 20 : -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: mode === 'signup' ? -20 : 20 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                {/* Name — Sign Up only */}
                {mode === 'signup' && (
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-white/50 uppercase tracking-wider ml-1">
                      Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      placeholder="Your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-2xl glass-input px-4 py-3 text-xs text-white placeholder-white/25 focus:outline-none"
                      autoComplete="name"
                    />
                  </div>
                )}

                {/* Username */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-white/50 uppercase tracking-wider ml-1">
                    Username
                  </label>
                  <input
                    id="auth-username"
                    type="text"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full rounded-2xl glass-input px-4 py-3 text-xs text-white placeholder-white/25 focus:outline-none"
                    autoComplete="username"
                  />
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-white/50 uppercase tracking-wider ml-1">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-2xl glass-input px-4 py-3 pr-11 text-xs text-white placeholder-white/25 focus:outline-none"
                      autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-cyan-300 transition-colors cursor-pointer"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password — Sign Up only */}
                {mode === 'signup' && (
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-white/50 uppercase tracking-wider ml-1">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <input
                        id="auth-confirm-password"
                        type={showConfirm ? 'text' : 'password'}
                        placeholder="Re-enter your password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full rounded-2xl glass-input px-4 py-3 pr-11 text-xs text-white placeholder-white/25 focus:outline-none"
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((p) => !p)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-cyan-300 transition-colors cursor-pointer"
                        tabIndex={-1}
                      >
                        {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Submit button */}
            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: loading ? 1 : 1.02 }}
              whileTap={{ scale: loading ? 1 : 0.97 }}
              className={`w-full py-3.5 rounded-2xl text-sm font-bold transition-all duration-300 cursor-pointer border ${
                loading
                  ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-300/60'
                  : 'bg-gradient-to-r from-cyan-500/20 via-purple-500/15 to-pink-500/20 border-cyan-400/40 text-cyan-100 hover:border-cyan-300/60 hover:shadow-[0_0_30px_rgba(6,182,212,0.3)] active:shadow-[0_0_15px_rgba(6,182,212,0.2)]'
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Please wait…
                </span>
              ) : mode === 'login' ? (
                <span className="flex items-center justify-center gap-2">
                  <LogIn className="h-4 w-4" /> Sign In
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <UserPlus className="h-4 w-4" /> Create Account
                </span>
              )}
            </motion.button>
          </form>

          {/* Bottom toggle text */}
          <p className="text-center text-[11px] text-white/35">
            {mode === 'login' ? (
              <>
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="text-cyan-400 hover:text-cyan-200 font-semibold transition-colors cursor-pointer"
                >
                  Sign Up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="text-cyan-400 hover:text-cyan-200 font-semibold transition-colors cursor-pointer"
                >
                  Sign In
                </button>
              </>
            )}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
