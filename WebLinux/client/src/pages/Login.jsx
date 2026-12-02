
import { memo, useState } from 'react';
import {
  Link,
  Navigate,
  useLocation,
  useNavigate
} from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Terminal,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Code2
} from 'lucide-react';

import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../services/api';
import ThemeToggle from '../components/ThemeToggle.jsx';

// Isolated input components prevent the whole page from re-rendering while typing.
const EmailInput = memo(function EmailInput({ value, onChange }) {
  return (
    <input
      id="login-email"
      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/10 dark:border-white/10 dark:bg-[#07111f] dark:text-white dark:placeholder:text-slate-500"
      type="email"
      placeholder="Enter your email"
      autoComplete="email"
      value={value}
      onChange={onChange}
    />
  );
});

const PasswordInput = memo(function PasswordInput({
  value,
  onChange,
  showPassword,
  onToggle
}) {
  return (
    <div className="relative">
      <input
        id="login-password"
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-12 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/10 dark:border-white/10 dark:bg-[#07111f] dark:text-white dark:placeholder:text-slate-500"
        type={showPassword ? 'text' : 'password'}
        placeholder="Enter your password"
        autoComplete="current-password"
        value={value}
        onChange={onChange}
      />

      <button
        type="button"
        onClick={onToggle}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-500"
        aria-label={showPassword ? 'Hide password' : 'Show password'}
      >
        {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
      </button>
    </div>
  );
});

export default function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (user) return <Navigate to="/app" replace />;

  const submit = async e => {
    e.preventDefault();
    setErr('');

    if (!email || !password) {
      setErr('Enter your email and password');
      return;
    }

    setBusy(true);

    try {
      await login(email, password);
      nav(loc.state?.from || '/app', { replace: true });
    } catch (x) {
      setErr(errMsg(x));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-[#050b16] dark:text-white">

      {/* Lightweight Background */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-cyan-400/10" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-blue-500/10" />

      <div className="absolute right-5 top-5 z-20">
        <ThemeToggle />
      </div>

      <div className="relative mx-auto grid min-h-screen max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:px-12">

        {/* Left Section */}
        <div className="mx-auto w-full max-w-xl">

          <Link to="/" className="mb-12 inline-flex items-center gap-3">
            <img
              src="/weblinux-logo.png"
              alt="WebLinux Logo"
              className="h-12 w-12 rounded-xl object-contain"
            />
            <span className="text-2xl font-bold tracking-tight">
              Web<span className="text-cyan-500">Linux</span>
            </span>
          </Link>

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-700 dark:text-cyan-300">
            <Sparkles size={16} />
            Your Linux learning journey starts here
          </div>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Welcome back to
            <span className="block bg-gradient-to-r from-cyan-500 via-blue-500 to-teal-400 bg-clip-text text-transparent">
              WebLinux.
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-8 text-slate-600 dark:text-slate-400 sm:text-lg">
            Explore Linux commands, practice terminal operations,
            manage virtual files and learn the fundamentals of
            operating systems — all inside your browser.
          </p>

          {/* Terminal Preview */}
          <div className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-cyan-900/5 dark:border-white/10 dark:bg-[#0c1728] dark:shadow-black/20">

            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-white/10">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-red-400" />
                <span className="h-3 w-3 rounded-full bg-yellow-400" />
                <span className="h-3 w-3 rounded-full bg-green-400" />
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Terminal size={14} />
                WebLinux Terminal
              </div>
            </div>

            <div className="space-y-4 p-6 font-mono text-sm sm:text-base">
              <p className="text-slate-500 dark:text-slate-400">
                Welcome to WebLinux Terminal
              </p>

              <p>
                <span className="text-cyan-600 dark:text-cyan-400">
                  kohin@weblinux
                </span>
                <span className="text-slate-500">:~$ </span>
                <span className="text-slate-800 dark:text-white">whoami</span>
              </p>

              <p className="text-emerald-600 dark:text-emerald-400">
                kohin
              </p>

              <p>
                <span className="text-cyan-600 dark:text-cyan-400">
                  kohin@weblinux
                </span>
                <span className="text-slate-500">:~$ </span>
                <span className="text-slate-800 dark:text-white">pwd</span>
              </p>

              <p className="text-emerald-600 dark:text-emerald-400">
                /home/kohin
              </p>

              <p className="flex items-center gap-2">
                <span className="text-cyan-600 dark:text-cyan-400">
                  kohin@weblinux
                </span>
                <span className="text-slate-500">:~$</span>
                <span className="inline-block h-5 w-2 animate-pulse bg-cyan-500" />
              </p>
            </div>
          </div>

          {/* Feature Highlights */}
          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-cyan-500/10 p-3 text-cyan-600 dark:text-cyan-400">
                <ShieldCheck size={21} />
              </div>
              <div>
                <p className="text-sm font-semibold">Safe Simulation</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Practice safely
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-500/10 p-3 text-blue-600 dark:text-blue-400">
                <Code2 size={21} />
              </div>
              <div>
                <p className="text-sm font-semibold">Learn by Doing</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Explore Linux
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section - Login Card */}
        <div className="mx-auto w-full max-w-md">

          <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-2xl shadow-blue-900/10 dark:border-white/10 dark:bg-[#0d192b] dark:shadow-black/20 sm:p-9">

            <div className="mb-8">
              <div className="mb-5 inline-flex rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 p-3 text-white shadow-lg shadow-cyan-500/20">
                <Terminal size={27} />
              </div>

              <h2 className="text-3xl font-bold tracking-tight">
                Sign in
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                Enter your credentials to access your WebLinux workspace.
              </p>
            </div>

            {loc.state?.registered && (
              <div className="mb-6 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400">
                Account created successfully. Please log in.
              </div>
            )}

            <form onSubmit={submit} className="space-y-5">

              {/* Email */}
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-2 block text-sm font-semibold"
                >
                  Email Address
                </label>

                <EmailInput
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>

              {/* Password */}
              <div>
                <div className="mb-2">
                  <label
                    htmlFor="login-password"
                    className="text-sm font-semibold"
                  >
                    Password
                  </label>
                </div>

                <PasswordInput
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  showPassword={showPassword}
                  onToggle={() => setShowPassword(v => !v)}
                />
              </div>

              {/* Error */}
              {err && (
                <div
                  className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400"
                  role="alert"
                >
                  {err}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={busy}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-blue-700 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 hover:shadow-xl hover:shadow-blue-600/25 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy ? 'Logging in...' : 'Log in to WebLinux'}

                {!busy && (
                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>

            </form>

            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
              <span className="text-xs text-slate-400">NEW TO WEBLINUX?</span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
            </div>

            <p className="text-center text-sm text-slate-600 dark:text-slate-400">
              Don't have an account?{' '}
              <Link
                className="font-bold text-cyan-600 hover:text-blue-600 dark:text-cyan-400 dark:hover:text-blue-400"
                to="/register"
              >
                Create an account
              </Link>
            </p>

          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} WebLinux. Learn Linux, one command at a time.
          </p>
        </div>
      </div>
    </div>
  );
}
