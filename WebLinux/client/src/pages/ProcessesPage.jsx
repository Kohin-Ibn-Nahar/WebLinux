
import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Cpu,
  MemoryStick,
  Play,
  Calculator,
  Clock,
  FileText,
  XCircle,
  RefreshCw,
  ShieldCheck,
  Terminal
} from 'lucide-react';
import api, { errMsg } from '../services/api';

const PROGRAMS = [
  { name: 'calculator', label: 'Calculator', icon: Calculator, description: 'Perform basic calculations' },
  { name: 'clock', label: 'Clock', icon: Clock, description: 'View a simulated clock' },
  { name: 'notes', label: 'Notes', icon: FileText, description: 'Open a simple notes program' }
];

export default function ProcessesPage() {
  const [list, setList] = useState([]);
  const [msg, setMsg] = useState('');
  const [starting, setStarting] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);

    try {
      const r = await api.get('/processes');
      setList(r.data.data);
      setMsg('');
    } catch (e) {
      setMsg(errMsg(e));
    } finally {
      setRefreshing(false);
    }
  }, []);

  // Load processes once when the page opens.
  // No automatic 2-second refresh.
  useEffect(() => {
    load();
  }, [load]);

  const act = fn => async () => {
    try {
      await fn();
      setMsg('');
      load();
    } catch (e) {
      setMsg(errMsg(e));
    }
  };

  const runProgram = async name => {
    setStarting(name);

    try {
      await api.post('/processes', { name });
      setMsg('');
      load();
    } catch (e) {
      setMsg(errMsg(e));
    } finally {
      setStarting('');
    }
  };

  const active = list.filter(p => p.state !== 'TERMINATED');
  const terminated = list.length - active.length;

  const totalCpu = active.reduce(
    (sum, p) => sum + Number(p.cpuUsage || 0), 0
  );

  const totalMemory = active.reduce(
    (sum, p) => sum + Number(p.memoryUsage || 0), 0
  );

  return (
    <div className="space-y-5">

      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-cyan-700 via-blue-700 to-indigo-800 p-5 text-white shadow-lg sm:p-7">
        <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-cyan-100">
              <Activity size={16} />
              System Monitor
              <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-xs">
                Manual Refresh
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Process Manager
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">
              Monitor and manage your simulated processes in one place.
              Start programs, track resource usage and terminate processes.
            </p>
          </div>

          <div className="hidden h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 sm:flex">
            <Cpu size={42} strokeWidth={1.5} />
          </div>
        </div>

        <div className="pointer-events-none absolute -bottom-16 -right-10 h-48 w-48 rounded-full bg-white/5" />
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Processes
            </span>
            <Activity size={19} className="text-blue-600 dark:text-blue-400" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
            {list.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">All processes</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Running
            </span>
            <Play size={19} className="text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-3 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {active.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">Active processes</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              CPU Usage
            </span>
            <Cpu size={19} className="text-violet-600 dark:text-violet-400" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
            {totalCpu.toFixed(1)}%
          </p>
          <p className="mt-1 text-xs text-slate-400">Simulated usage</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Memory Usage
            </span>
            <MemoryStick size={19} className="text-amber-600 dark:text-amber-400" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
            {totalMemory} MB
          </p>
          <p className="mt-1 text-xs text-slate-400">Simulated usage</p>
        </div>

      </section>

      {/* Launch Programs */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-5">
        <div className="mb-4">
          <h2 className="font-semibold text-slate-900 dark:text-white">
            Launch a Program
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Start a new simulated process.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {PROGRAMS.map(program => {
            const Icon = program.icon;
            const isStarting = starting === program.name;

            return (
              <button
                key={program.name}
                disabled={!!starting}
                onClick={() => runProgram(program.name)}
                className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-left transition-colors hover:border-cyan-400 hover:bg-cyan-50 disabled:cursor-wait disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-cyan-700 dark:hover:bg-slate-700"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300">
                  <Icon size={22} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-slate-800 dark:text-white">
                    {isStarting ? 'Starting...' : program.label}
                  </span>
                  <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                    {program.description}
                  </span>
                </span>

                <Play
                  size={17}
                  className="shrink-0 text-cyan-600 transition-colors group-hover:text-cyan-800 dark:text-cyan-400"
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Process Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4 dark:border-slate-700 sm:p-5">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Running Processes
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Click Refresh to update the process list
            </p>
          </div>

          <button
            onClick={load}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-wait disabled:opacity-60 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <RefreshCw
              size={14}
              className={refreshing ? 'animate-spin' : ''}
            />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-sm">

            <thead>
              <tr className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                <th className="px-4 py-3">PID</th>
                <th className="px-4 py-3">Process Name</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3">CPU %</th>
                <th className="px-4 py-3">Memory</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-700 dark:text-slate-200">

              {list.map(p => (
                <tr
                  key={p._id}
                  className={
                    'transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/40 ' +
                    (p.state === 'TERMINATED'
                      ? 'text-slate-400 dark:text-slate-500'
                      : '')
                  }
                >
                  <td className="px-4 py-3 font-mono text-xs">
                    {p.pid}
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Terminal
                        size={16}
                        className="shrink-0 text-cyan-600 dark:text-cyan-400"
                      />
                      <span className="font-medium">{p.name}</span>
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={
                        'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ' +
                        (p.state === 'TERMINATED'
                          ? 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400')
                      }
                    >
                      {p.state}
                    </span>
                  </td>

                  <td className="px-4 py-3 tabular-nums">
                    {p.cpuUsage}%
                  </td>

                  <td className="px-4 py-3 tabular-nums">
                    {p.memoryUsage} MB
                  </td>

                  <td className="px-4 py-3 text-right">
                    {p.state !== 'TERMINATED' && (
                      <button
                        onClick={act(() => api.delete('/processes/' + p.pid))}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
                      >
                        <XCircle size={14} />
                        Kill
                      </button>
                    )}
                  </td>
                </tr>
              ))}

              {!list.length && (
                <tr>
                  <td colSpan="6" className="px-4 py-12 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-700">
                      <Activity size={24} />
                    </div>
                    <p className="mt-3 font-medium text-slate-700 dark:text-slate-200">
                      No processes yet
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Launch a program above to see it here.
                    </p>
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
          <span>{active.length} active · {terminated} terminated</span>
          <span>Simulation Mode</span>
        </div>
      </section>

      {/* Status Message */}
      {msg && (
        <p
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400"
          role="status"
        >
          {msg}
        </p>
      )}

      {/* Safety Information */}
      <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
        <ShieldCheck size={20} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <div>
          <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
            Safe Process Simulation
          </p>
          <p className="mt-1 text-xs leading-5 text-emerald-700 dark:text-emerald-400">
            CPU and memory values are simulated for educational purposes.
            No real programs or operating system processes are executed.
          </p>
        </div>
      </div>

    </div>
  );
}
