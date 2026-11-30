
import { Link } from 'react-router-dom';
import {
  Terminal,
  Folder,
  ShieldCheck,
  Cpu,
  ArrowRight,
  Sparkles,
  Code2,
  LockKeyhole,
  CheckCircle2,
  Command,
  Zap
} from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle.jsx';

const features = [
  {
    icon: Terminal,
    title: 'Interactive Linux Terminal',
    description:
      'Practice essential Linux commands like ls, cd, mkdir, cat, echo and more in an interactive terminal.',
    number: '01'
  },
  {
    icon: Folder,
    title: 'Personal File System',
    description:
      'Create folders, manage files and organize your virtual workspace. Your terminal and File Explorer stay connected.',
    number: '02'
  },
  {
    icon: ShieldCheck,
    title: 'Linux Permissions',
    description:
      'Learn file permissions with chmod. Understand read, write and execute permissions through practice.',
    number: '03'
  },
  {
    icon: Cpu,
    title: 'Process Management',
    description:
      'Start and stop simulated programs and explore how processes work in a Linux-like environment.',
    number: '04'
  }
];

const steps = [
  {
    icon: Command,
    title: 'Enter a command',
    description: 'Type a Linux command in your virtual terminal.'
  },
  {
    icon: Code2,
    title: 'Our simulator processes it',
    description: 'The server checks the command against its allowed command list.'
  },
  {
    icon: CheckCircle2,
    title: 'See the result',
    description: 'Your virtual files update and the result appears on screen.'
  }
];

export default function Landing() {
  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-white">

      {/* Animated background */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div
          className="absolute inset-0 opacity-70 dark:opacity-40"
          style={{
            backgroundImage:
              'linear-gradient(rgba(14,165,233,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(14,165,233,0.045) 1px, transparent 1px)',
            backgroundSize: '42px 42px'
          }}
        />

        <div className="absolute -left-40 top-20 h-96 w-96 animate-pulse rounded-full bg-cyan-300/20 blur-3xl dark:bg-cyan-500/10" />
        <div className="absolute -right-40 top-40 h-[30rem] w-[30rem] animate-pulse rounded-full bg-blue-300/20 blur-3xl [animation-delay:1000ms] dark:bg-blue-600/10" />
        <div className="absolute bottom-20 left-1/3 h-80 w-80 animate-pulse rounded-full bg-teal-300/20 blur-3xl [animation-delay:2000ms] dark:bg-teal-500/10" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-slate-200/70 bg-white/70 backdrop-blur-xl dark:border-slate-800/70 dark:bg-slate-950/70">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">

          <Link to="/" className="flex items-center gap-3">
            <img
              src="/weblinux-logo.png"
              alt="WebLinux Logo"
              className="h-12 w-12 rounded-full object-contain"
            />
            <div>
              <span className="text-xl font-extrabold tracking-tight">
                Web<span className="text-cyan-600 dark:text-cyan-400">Linux</span>
              </span>
              <p className="text-[10px] font-medium tracking-[0.2em] text-slate-500 dark:text-slate-400">
                LEARN · PRACTICE · EXPLORE
              </p>
            </div>
          </Link>

          <nav className="flex flex-wrap items-center gap-2">
            <ThemeToggle />
            <Link
              to="/login"
              className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="rounded-xl bg-cyan-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-cyan-600/20 transition hover:-translate-y-0.5 hover:bg-cyan-700 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
            >
              Get Started <ArrowRight className="ml-1 inline" size={15} />
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 sm:px-8">

        {/* Hero Section */}
        <section className="grid items-center gap-14 py-20 lg:grid-cols-2 lg:gap-16 lg:py-28">

          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-4 py-2 text-xs font-bold tracking-wide text-cyan-800 dark:border-cyan-500/30 dark:bg-cyan-500/10 dark:text-cyan-300">
              <Sparkles size={15} />
              YOUR VIRTUAL LINUX LEARNING SPACE
            </div>

            <h1 className="max-w-3xl text-5xl font-black leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
              Master Linux.
              <br />
              <span className="bg-gradient-to-r from-cyan-600 via-blue-600 to-teal-500 bg-clip-text text-transparent dark:from-cyan-300 dark:via-blue-400 dark:to-teal-300">
                Right in your browser.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              Discover the world of Linux commands with WebLinux. Practice,
              explore files, learn permissions and understand processes in
              your own private virtual environment.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="group inline-flex items-center rounded-xl bg-cyan-600 px-7 py-4 font-bold text-white shadow-xl shadow-cyan-600/20 transition hover:-translate-y-1 hover:bg-cyan-700 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
              >
                Start Learning Free
                <ArrowRight className="ml-2 transition-transform group-hover:translate-x-1" size={19} />
              </Link>

              <Link
                to="/login"
                className="inline-flex items-center rounded-xl border border-slate-300 bg-white/70 px-7 py-4 font-bold text-slate-700 transition hover:border-cyan-500 hover:text-cyan-700 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-cyan-400 dark:hover:text-cyan-300"
              >
                Explore WebLinux
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-teal-600 dark:text-teal-400" />
                No installation
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-teal-600 dark:text-teal-400" />
                Safe simulation
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-teal-600 dark:text-teal-400" />
                Beginner friendly
              </span>
            </div>
          </div>

          {/* Terminal Preview */}
          <div className="relative">
            <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-cyan-400/20 to-blue-500/20 blur-2xl" />

            <div className="relative overflow-hidden rounded-2xl border border-slate-300/70 bg-white/90 shadow-2xl shadow-slate-900/10 backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/95 dark:shadow-black/40">

              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100/80 px-5 py-4 dark:border-slate-700 dark:bg-slate-800/80">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-red-400" />
                  <span className="h-3 w-3 rounded-full bg-yellow-400" />
                  <span className="h-3 w-3 rounded-full bg-green-400" />
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <Terminal size={14} />
                  WebLinux Terminal
                </div>
                <div className="h-2 w-2 rounded-full bg-green-500 shadow-[0_0_10px_#22c55e]" />
              </div>

              <div className="min-h-[340px] bg-[#050b18] p-6 font-mono text-sm leading-8 text-slate-200 sm:p-8">
                <div className="mb-5 flex items-center gap-2 text-cyan-300">
                  <Terminal size={16} />
                  <span>Welcome to WebLinux!</span>
                </div>

                <p className="text-slate-400"># Explore your virtual Linux environment</p>

                <p className="mt-3">
                  <span className="text-green-400">user@weblinux</span>
                  <span className="text-slate-400">:</span>
                  <span className="text-blue-300">~</span>
                  <span className="text-white">$ </span>
                  <span className="text-yellow-300">pwd</span>
                </p>
                <p className="text-slate-300">/home/user</p>

                <p className="mt-3">
                  <span className="text-green-400">user@weblinux</span>
                  <span className="text-slate-400">:</span>
                  <span className="text-blue-300">~</span>
                  <span className="text-white">$ </span>
                  <span className="text-yellow-300">ls</span>
                </p>
                <div className="flex flex-wrap gap-x-5 text-cyan-300">
                  <span>Desktop</span>
                  <span>Documents</span>
                  <span>Downloads</span>
                  <span className="text-green-300">welcome.txt</span>
                </div>

                <p className="mt-3">
                  <span className="text-green-400">user@weblinux</span>
                  <span className="text-slate-400">:</span>
                  <span className="text-blue-300">~</span>
                  <span className="text-white">$ </span>
                  <span className="text-yellow-300">echo "Hello Linux!"</span>
                </p>
                <p className="text-green-300">Hello Linux!</p>

                <p className="mt-4 flex items-center gap-1">
                  <span className="text-green-400">user@weblinux</span>
                  <span className="text-slate-400">:</span>
                  <span className="text-blue-300">~</span>
                  <span className="text-white">$</span>
                  <span className="ml-1 inline-block h-5 w-2 animate-pulse bg-cyan-400" />
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 text-xs dark:border-slate-700 dark:bg-slate-800/70">
                <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                  <LockKeyhole size={14} className="text-teal-500" />
                  Safe virtual environment
                </span>
                <span className="font-semibold text-teal-700 dark:text-teal-400">
                  Simulation Mode
                </span>
              </div>
            </div>

            <div className="absolute -bottom-6 -left-5 hidden items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-800 sm:flex">
              <div className="rounded-lg bg-teal-100 p-2 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
                <Zap size={20} />
              </div>
              <div>
                <p className="text-sm font-bold">Learn by doing</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Practice without risk</p>
              </div>
            </div>
          </div>
        </section>

        {/* Safety Notice */}
        <section className="mb-20 rounded-2xl border border-amber-300/70 bg-amber-50/80 p-6 dark:border-amber-500/20 dark:bg-amber-500/5 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="w-fit rounded-xl bg-amber-100 p-3 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
              <ShieldCheck size={25} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-amber-950 dark:text-amber-200">
                A safe place to learn Linux
              </h2>
              <p className="mt-2 max-w-5xl text-sm leading-7 text-amber-900/80 dark:text-amber-100/70">
                WebLinux is a simulator, not a real Linux shell. Commands are
                processed by our own program and only affect the virtual
                practice files in your account. Nothing runs on a real
                operating system, so you can learn and experiment safely.
              </p>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="pb-24">
          <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-400">
                Everything you need
              </p>
              <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
                Explore WebLinux Features
              </h2>
              <p className="mt-4 max-w-2xl leading-7 text-slate-600 dark:text-slate-400">
                Learn essential Linux concepts through practical exercises
                in one simple browser-based platform.
              </p>
            </div>
            <div className="hidden text-sm font-semibold text-slate-400 sm:block">
              BUILT FOR LEARNING
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, description, number }) => (
              <div
                key={title}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-cyan-400 hover:shadow-xl hover:shadow-cyan-900/5 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-cyan-500/50"
              >
                <span className="absolute right-5 top-5 text-4xl font-black text-slate-100 dark:text-slate-800">
                  {number}
                </span>
                <div className="relative mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-100 to-blue-100 text-cyan-700 transition group-hover:scale-110 dark:from-cyan-500/15 dark:to-blue-500/15 dark:text-cyan-300">
                  <Icon size={24} />
                </div>
                <h3 className="relative text-lg font-bold">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="mb-24 rounded-3xl border border-slate-200 bg-white/70 p-7 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/50 sm:p-12">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-400">
              Simple learning process
            </p>
            <h2 className="text-3xl font-black sm:text-4xl">
              How WebLinux Works
            </h2>
            <p className="mt-4 leading-7 text-slate-600 dark:text-slate-400">
              From typing your first command to seeing the result, learning
              Linux is simple with WebLinux.
            </p>
          </div>

          <div className="grid gap-10 md:grid-cols-3 md:gap-6">
            {steps.map(({ icon: Icon, title, description }, index) => (
              <div key={title} className="relative text-center">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300">
                  <Icon size={28} />
                </div>
                <span className="mb-2 block text-xs font-bold tracking-widest text-cyan-700 dark:text-cyan-400">
                  STEP 0{index + 1}
                </span>
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-slate-600 dark:text-slate-400">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Call to action */}
        <section className="relative mb-20 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-cyan-950 px-7 py-14 text-center text-white shadow-2xl shadow-cyan-900/10 sm:px-12 sm:py-20">
          <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full bg-cyan-400/20 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl" />

          <div className="relative">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-300/30 bg-cyan-400/10 text-cyan-300">
              <Terminal size={32} />
            </div>
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-cyan-300">
              Your Linux journey starts here
            </p>
            <h2 className="mx-auto max-w-3xl text-3xl font-black sm:text-5xl">
              Ready to explore the Linux world?
            </h2>
            <p className="mx-auto mt-5 max-w-2xl leading-7 text-slate-300">
              Create your free account and start practicing Linux commands
              in your own safe virtual environment.
            </p>
            <Link
              to="/register"
              className="mt-9 inline-flex items-center rounded-xl bg-cyan-400 px-8 py-4 font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:-translate-y-1 hover:bg-cyan-300"
            >
              Create Your Free Account
              <ArrowRight className="ml-2" size={19} />
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white/60 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-8 text-center sm:flex-row sm:px-8 sm:text-left">
          <div className="flex items-center gap-3">
            <img
              src="/weblinux-logo.png"
              alt="WebLinux"
              className="h-9 w-9 rounded-full object-contain"
            />
            <span className="font-bold">
              Web<span className="text-cyan-600 dark:text-cyan-400">Linux</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            A browser-based Linux command simulator. Learn, practice and explore safely.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            © {new Date().getFullYear()} WebLinux
          </p>
        </div>
      </footer>
    </div>
  );
}
