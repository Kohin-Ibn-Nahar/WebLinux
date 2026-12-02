
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Terminal,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Code2,
  UserPlus
} from 'lucide-react';

import api, { errMsg } from '../services/api';
import ThemeToggle from '../components/ThemeToggle.jsx';

export default function Register() {
  const nav = useNavigate();

  const [f, setF] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const set = k => e => setF({ ...f, [k]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    setErr('');

    if (!/^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(f.username)) {
      return setErr('Username: 3-20 letters, digits or underscore, starting with a letter');
    }

    if (f.password.length < 8) {
      return setErr('Password must be at least 8 characters');
    }

    if (f.password !== f.confirmPassword) {
      return setErr('Passwords do not match');
    }

    setBusy(true);

    try {
      await api.post('/auth/register', f);
      nav('/login', { state: { registered: true } });
    } catch (x) {
      setErr(errMsg(x));
    }

    setBusy(false);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-[#050b16] dark:text-white">

      {/* Background Effects */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-cyan-400/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-blue-500/20 blur-[120px]" />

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
            Start your Linux learning journey
          </div>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Create your
            <span className="block bg-gradient-to-r from-cyan-500 via-blue-500 to-teal-400 bg-clip-text text-transparent">
              WebLinux account.
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-8 text-slate-600 dark:text-slate-400 sm:text-lg">
            Join WebLinux and explore the world of Linux.
            Practice commands, manage virtual files and
            understand operating system concepts through
            an interactive browser-based experience.
          </p>

          {/* Terminal Preview */}
          <div className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white/80 shadow-2xl shadow-cyan-900/10 backdrop-blur-xl dark:border-white/10 dark:bg-[#0c1728]/90 dark:shadow-black/30">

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
                Creating your learning environment...
              </p>

              <p>
                <span className="text-cyan-600 dark:text-cyan-400">
                  guest@weblinux
                </span>
                <span className="text-slate-500">:~$ </span>
                <span className="text-slate-800 dark:text-white">mkdir my-linux-world</span>
              </p>

              <p className="text-emerald-600 dark:text-emerald-400">
                Directory created successfully.
              </p>

              <p>
                <span className="text-cyan-600 dark:text-cyan-400">
                  guest@weblinux
                </span>
                <span className="text-slate-500">:~$ </span>
                <span className="text-slate-800 dark:text-white">cd my-linux-world</span>
              </p>

              <p>
                <span className="text-cyan-600 dark:text-cyan-400">
                  guest@weblinux
                </span>
                <span className="text-slate-500">:~/my-linux-world$ </span>
                <span className="inline-block h-5 w-2 animate-pulse bg-cyan-500" />
              </p>
            </div>
          </div>

          {/* Features */}
          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-cyan-500/10 p-3 text-cyan-600 dark:text-cyan-400">
                <ShieldCheck size={21} />
              </div>

              <div>
                <p className="text-sm font-semibold">Safe Simulation</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Learn without risk
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-500/10 p-3 text-blue-600 dark:text-blue-400">
                <Code2 size={21} />
              </div>

              <div>
                <p className="text-sm font-semibold">Hands-on Learning</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Practice Linux commands
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section - Registration Card */}
        <div className="mx-auto w-full max-w-md">

          <div className="rounded-3xl border border-slate-200 bg-white/90 p-7 shadow-2xl shadow-blue-900/10 backdrop-blur-2xl dark:border-white/10 dark:bg-[#0d192b]/90 dark:shadow-black/30 sm:p-9">

            <div className="mb-7">
              <div className="mb-5 inline-flex rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 p-3 text-white shadow-lg shadow-cyan-500/20">
                <UserPlus size={27} />
              </div>

              <h2 className="text-3xl font-bold tracking-tight">
                Create account
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                Fill in your details to get started with WebLinux.
              </p>
            </div>

            <form onSubmit={submit} className="space-y-4">

              {/* Username */}
              <div>
                <label
                  htmlFor="register-username"
                  className="mb-2 block text-sm font-semibold"
                >
                  Username
                </label>

                <input
                  id="register-username"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 dark:border-white/10 dark:bg-[#07111f] dark:text-white dark:placeholder:text-slate-500"
                  placeholder="Choose a username"
                  autoComplete="username"
                  value={f.username}
                  onChange={set('username')}
                />

                <p className="mt-1.5 text-xs text-slate-400">
                  3-20 characters. Letters, numbers and underscores.
                </p>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="register-email"
                  className="mb-2 block text-sm font-semibold"
                >
                  Email Address
                </label>

                <input
                  id="register-email"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 dark:border-white/10 dark:bg-[#07111f] dark:text-white dark:placeholder:text-slate-500"
                  type="email"
                  placeholder="Enter your email"
                  autoComplete="email"
                  value={f.email}
                  onChange={set('email')}
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="register-password"
                  className="mb-2 block text-sm font-semibold"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="register-password"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 dark:border-white/10 dark:bg-[#07111f] dark:text-white dark:placeholder:text-slate-500"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    value={f.password}
                    onChange={set('password')}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-cyan-500"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>

                <p className="mt-1.5 text-xs text-slate-400">
                  Minimum 8 characters.
                </p>
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="register-confirm-password"
                  className="mb-2 block text-sm font-semibold"
                >
                  Confirm Password
                </label>

                <div className="relative">
                  <input
                    id="register-confirm-password"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 dark:border-white/10 dark:bg-[#07111f] dark:text-white dark:placeholder:text-slate-500"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    value={f.confirmPassword}
                    onChange={set('confirmPassword')}
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-cyan-500"
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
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
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-blue-700 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/30 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {busy ? 'Creating account...' : 'Create WebLinux Account'}

                {!busy && (
                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>

            </form>

            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
              <span className="text-xs text-slate-400">ALREADY A MEMBER?</span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
            </div>

            <p className="text-center text-sm text-slate-600 dark:text-slate-400">
              Already have an account?{' '}
              <Link
                className="font-bold text-cyan-600 transition hover:text-blue-600 dark:text-cyan-400 dark:hover:text-blue-400"
                to="/login"
              >
                Log in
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
