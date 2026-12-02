
import { useNavigate } from 'react-router-dom';
import {
  Terminal as TerminalIcon,
  Command,
  Lightbulb,
  ShieldCheck,
  Keyboard,
  Folder,
  CalendarDays,
  Search,
  ArrowRight
} from 'lucide-react';

import Terminal from '../components/Terminal.jsx';

const quickCommands = [
  { command: 'help', description: 'Show available commands', Icon: Command },
  { command: 'pwd', description: 'Show current directory', Icon: Folder },
  { command: 'ls', description: 'List files and folders', Icon: Search },
  { command: 'date', description: 'Display current date', Icon: CalendarDays }
];

export default function TerminalPage() {
  const nav = useNavigate();

  return (
    <div className="space-y-6">

      {/* Header */}
      <section className="relative overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-[#071c32] via-[#0b3150] to-[#07546a] p-6 text-white sm:p-8">

        <div className="pointer-events-none absolute -right-8 -top-8 opacity-[0.08]">
          <TerminalIcon size={220} strokeWidth={1} />
        </div>

        <div className="relative z-10">

          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-cyan-200">
            <TerminalIcon size={14} />
            WEBLINUX COMMAND LINE
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Linux Terminal
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                Explore Linux commands, manage your virtual files
                and practice shell operations in your own safe environment.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-emerald-300/20 bg-emerald-300/10 px-4 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="text-sm font-semibold text-emerald-200">
                Simulator Ready
              </span>
            </div>

          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200">
              <ShieldCheck size={15} className="text-cyan-300" />
              Safe Simulation
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200">
              <Keyboard size={15} className="text-cyan-300" />
              Keyboard Shortcuts
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200">
              <Folder size={15} className="text-cyan-300" />
              Virtual File System
            </div>
          </div>

        </div>
      </section>

      {/* Quick Command Reference */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#0c1728]">

        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white">
              Quick Command Reference
            </h2>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Useful commands to get started with Linux.
            </p>
          </div>

          <span className="rounded-lg bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-700 dark:text-cyan-400">
            GET STARTED
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {quickCommands.map(({ command, description, Icon }) => (
            <div
              key={command}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-[#07111f]"
            >
              <div className="rounded-lg bg-cyan-500/10 p-2 text-cyan-600 dark:text-cyan-400">
                <Icon size={19} />
              </div>

              <div className="min-w-0">
                <code className="font-bold text-cyan-700 dark:text-cyan-400">
                  {command}
                </code>

                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Terminal */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#0c1728]">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-white/10 sm:px-5">

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-red-400" />
              <span className="h-3 w-3 rounded-full bg-yellow-400" />
              <span className="h-3 w-3 rounded-full bg-green-400" />
            </div>

            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                WebLinux Shell
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                Interactive Terminal Session
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Connected
          </div>

        </div>

        <div className="p-2 sm:p-3">
          <Terminal
            onOpenFile={p => nav('/app/files?open=' + encodeURIComponent(p))}
          />
        </div>

      </section>

      {/* Learning Tip */}
      <section className="flex items-start gap-4 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5">

        <div className="shrink-0 rounded-xl bg-amber-500/10 p-3 text-amber-600 dark:text-amber-400">
          <Lightbulb size={22} />
        </div>

        <div className="min-w-0">
          <h3 className="font-bold text-slate-900 dark:text-white">
            Linux Learning Tip
          </h3>

          <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
            Start with <code className="rounded bg-slate-200 px-1 py-0.5 text-slate-800 dark:bg-slate-800 dark:text-cyan-300">help</code> to
            explore available commands. Use <code className="rounded bg-slate-200 px-1 py-0.5 text-slate-800 dark:bg-slate-800 dark:text-cyan-300">pwd</code> to
            understand your current location and <code className="rounded bg-slate-200 px-1 py-0.5 text-slate-800 dark:bg-slate-800 dark:text-cyan-300">ls</code> to
            explore its contents.
          </p>

          <button
            onClick={() => nav('/app/files')}
            className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-cyan-700 hover:text-blue-600 dark:text-cyan-400 dark:hover:text-blue-300"
          >
            Explore File Explorer
            <ArrowRight size={16} />
          </button>
        </div>

      </section>

      {/* Footer Note */}
      <p className="text-center text-xs text-slate-400">
        WebLinux Terminal · A safe, browser-based Linux learning simulator.
      </p>

    </div>
  );
}
