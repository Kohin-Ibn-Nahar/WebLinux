
import { Link } from 'react-router-dom';
import {
  Terminal,
  Folder,
  Cpu,
  History,
  User,
  ArrowUpRight,
  Code2,
  ShieldCheck,
  Command,
  Monitor
} from 'lucide-react';

import { useAuth } from '../context/AuthContext.jsx';

const cards = [
  {
    to: '/app/terminal',
    Icon: Terminal,
    title: 'Terminal',
    description: 'Practice Linux commands and explore your virtual shell environment.',
    tag: 'COMMAND LINE',
    color: 'cyan'
  },
  {
    to: '/app/files',
    Icon: Folder,
    title: 'File Explorer',
    description: 'Browse directories, create files and manage your virtual file system.',
    tag: 'FILE MANAGEMENT',
    color: 'blue'
  },
  {
    to: '/app/processes',
    Icon: Cpu,
    title: 'Processes',
    description: 'Explore running processes and practice process management.',
    tag: 'PROCESS CONTROL',
    color: 'violet'
  },
  {
    to: '/app/history',
    Icon: History,
    title: 'Command History',
    description: 'Review your previous terminal commands and track your practice.',
    tag: 'ACTIVITY',
    color: 'amber'
  },
  {
    to: '/app/profile',
    Icon: User,
    title: 'My Profile',
    description: 'View and update your personal account information.',
    tag: 'ACCOUNT',
    color: 'emerald'
  }
];

const styles = {
  cyan: {
    icon: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
    border: 'hover:border-cyan-500/50',
    line: 'bg-cyan-500'
  },
  blue: {
    icon: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    border: 'hover:border-blue-500/50',
    line: 'bg-blue-500'
  },
  violet: {
    icon: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    border: 'hover:border-violet-500/50',
    line: 'bg-violet-500'
  },
  amber: {
    icon: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    border: 'hover:border-amber-500/50',
    line: 'bg-amber-500'
  },
  emerald: {
    icon: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    border: 'hover:border-emerald-500/50',
    line: 'bg-emerald-500'
  }
};

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="space-y-8">

      {/* Welcome Section */}
      <section className="relative overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-[#071c32] via-[#0b3150] to-[#07546a] p-6 text-white sm:p-8 lg:p-10">

        <div className="pointer-events-none absolute -right-10 -top-10 opacity-[0.08]">
          <Terminal size={250} strokeWidth={1} />
        </div>

        <div className="relative z-10 max-w-2xl">

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-cyan-200">
            <Code2 size={14} />
            WEBLINUX WORKSPACE
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
            Welcome back,{' '}
            <span className="text-cyan-300">
              {user?.username || 'User'}
            </span>
            !
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
            Your personal Linux learning environment is ready.
            Explore commands, manage virtual files and practice
            operating system concepts — all from your browser.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/app/terminal"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-cyan-300"
            >
              <Terminal size={18} />
              Open Terminal
              <ArrowUpRight size={16} />
            </Link>

            <Link
              to="/app/files"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/15"
            >
              <Folder size={18} />
              Explore Files
            </Link>
          </div>
        </div>
      </section>

      {/* Section Heading */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-cyan-600 dark:text-cyan-400">
              YOUR WORKSPACE
            </p>

            <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
              Explore WebLinux
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Choose a section to continue your learning.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Workspace Ready
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

          {cards.map(({ to, Icon, title, description, tag, color }) => {
            const style = styles[color];

            return (
              <Link
                key={to}
                to={to}
                className={`group relative flex min-h-[205px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-[#0c1728] ${style.border}`}
              >
                <div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${style.icon}`}>
                  <Icon size={24} strokeWidth={1.8} />
                </div>

                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                      {description}
                    </p>
                  </div>

                  <ArrowUpRight
                    size={19}
                    className="shrink-0 text-slate-400 group-hover:text-cyan-500"
                  />
                </div>

                <div className="mt-auto pt-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold tracking-[0.14em] text-slate-400">
                      {tag}
                    </span>

                    <span className="text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                      Open section
                    </span>
                  </div>

                  <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/5">
                    <div className={`h-full w-1/3 rounded-full ${style.line}`} />
                  </div>
                </div>
              </Link>
            );
          })}

        </div>
      </section>

      {/* Bottom Information */}
      <section className="grid gap-4 md:grid-cols-2">

        <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#0c1728]">
          <div className="rounded-xl bg-cyan-500/10 p-3 text-cyan-600 dark:text-cyan-400">
            <ShieldCheck size={23} />
          </div>

          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">
              Safe Learning Environment
            </h3>

            <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
              WebLinux uses a simulated operating system.
              Your commands operate inside your virtual environment,
              not on a real computer.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#0c1728]">
          <div className="rounded-xl bg-blue-500/10 p-3 text-blue-600 dark:text-blue-400">
            <Monitor size={23} />
          </div>

          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">
              One Connected Workspace
            </h3>

            <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
              Your Terminal and File Explorer share the same
              virtual files, making it easier to practice
              Linux operations.
            </p>
          </div>
        </div>

      </section>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 dark:border-white/10">
        <span>© {new Date().getFullYear()} WebLinux</span>

        <span className="flex items-center gap-2">
          <Command size={14} />
          Learn Linux, one command at a time.
        </span>
      </div>

    </div>
  );
}
