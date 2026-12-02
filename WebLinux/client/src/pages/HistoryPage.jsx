
import { useEffect, useMemo, useState } from 'react';
import {
  History,
  Terminal,
  CheckCircle2,
  XCircle,
  Search,
  RefreshCw,
  Clock,
  Command
} from 'lucide-react';
import api, { errMsg } from '../services/api';

export default function HistoryPage() {
  const [items, setItems] = useState(null);
  const [err, setErr] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const load = async (manual = false) => {
    if (manual) setRefreshing(true);

    try {
      const r = await api.get('/terminal/history');
      setItems(r.data.data);
      setErr('');
    } catch (e) {
      setErr(errMsg(e));
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const successful = items
    ? items.filter(h => h.status !== 'error').length
    : 0;

  const failed = items
    ? items.filter(h => h.status === 'error').length
    : 0;

  const filteredItems = useMemo(() => {
    if (!items) return [];

    return items.filter(h => {
      const matchesSearch = h.command
        .toLowerCase()
        .includes(search.toLowerCase().trim());

      const matchesFilter =
        filter === 'all' ||
        (filter === 'success' && h.status !== 'error') ||
        (filter === 'error' && h.status === 'error');

      return matchesSearch && matchesFilter;
    });
  }, [items, search, filter]);

  return (
    <div className="space-y-5">

      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-cyan-700 via-blue-700 to-indigo-800 p-5 text-white shadow-lg sm:p-7">
        <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-cyan-100">
              <History size={16} />
              Terminal Activity
              <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-xs">
                History
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Command History
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">
              Review your previous terminal commands, check execution
              results and quickly find commands from your activity.
            </p>
          </div>

          <div className="hidden h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 sm:flex">
            <Terminal size={42} strokeWidth={1.5} />
          </div>
        </div>

        <div className="pointer-events-none absolute -bottom-16 -right-10 h-48 w-48 rounded-full bg-white/5" />
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Commands
            </span>
            <Command size={19} className="text-blue-600 dark:text-blue-400" />
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
            {items ? items.length : '—'}
          </p>

          <p className="mt-1 text-xs text-slate-400">Recorded commands</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Successful
            </span>
            <CheckCircle2 size={19} className="text-emerald-600 dark:text-emerald-400" />
          </div>

          <p className="mt-3 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {items ? successful : '—'}
          </p>

          <p className="mt-1 text-xs text-slate-400">Completed commands</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Failed
            </span>
            <XCircle size={19} className="text-red-600 dark:text-red-400" />
          </div>

          <p className="mt-3 text-2xl font-bold text-red-600 dark:text-red-400">
            {items ? failed : '—'}
          </p>

          <p className="mt-1 text-xs text-slate-400">Commands with errors</p>
        </div>

      </section>

      {/* History Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">

        <div className="border-b border-slate-200 p-4 dark:border-slate-700 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white">
                Activity Log
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Your recorded terminal activity
              </p>
            </div>

            <button
              onClick={() => load(true)}
              disabled={refreshing}
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <RefreshCw
                size={14}
                className={refreshing ? 'animate-spin' : ''}
              />
              Refresh
            </button>
          </div>

          {/* Search and Filter */}
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search commands..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm text-slate-800 outline-none transition-colors focus:border-cyan-500 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-600 dark:bg-slate-900">
              {[
                { value: 'all', label: 'All' },
                { value: 'success', label: 'Success' },
                { value: 'error', label: 'Error' }
              ].map(option => (
                <button
                  key={option.value}
                  onClick={() => setFilter(option.value)}
                  className={
                    'rounded-md px-3 py-1.5 text-xs font-medium transition-colors ' +
                    (filter === option.value
                      ? 'bg-white text-cyan-700 shadow-sm dark:bg-slate-700 dark:text-cyan-300'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white')
                  }
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-sm">

            <thead>
              <tr className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Command</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-700 dark:text-slate-200">

              {filteredItems.map(h => (
                <tr
                  key={h._id}
                  className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/40"
                >
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <Clock size={14} />
                      {new Date(h.createdAt).toLocaleString()}
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Terminal
                        size={15}
                        className="shrink-0 text-cyan-600 dark:text-cyan-400"
                      />
                      <code className="break-all font-mono text-xs text-slate-800 dark:text-slate-200">
                        {h.command}
                      </code>
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={
                        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ' +
                        (h.status === 'error'
                          ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400')
                      }
                    >
                      {h.status === 'error'
                        ? <XCircle size={13} />
                        : <CheckCircle2 size={13} />
                      }
                      {h.status === 'error' ? 'Error' : 'Success'}
                    </span>
                  </td>
                </tr>
              ))}

              {items && !filteredItems.length && (
                <tr>
                  <td colSpan="3" className="px-4 py-12 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-700">
                      {search || filter !== 'all'
                        ? <Search size={23} />
                        : <History size={23} />
                      }
                    </div>

                    <p className="mt-3 font-medium text-slate-700 dark:text-slate-200">
                      {search || filter !== 'all'
                        ? 'No matching commands'
                        : 'No commands yet'
                      }
                    </p>

                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {search || filter !== 'all'
                        ? 'Try changing your search or filter.'
                        : 'Open the terminal and try a command to get started.'
                      }
                    </p>
                  </td>
                </tr>
              )}

              {!items && !err && (
                <tr>
                  <td colSpan="3" className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                    Loading command history...
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
          <span>
            Showing {filteredItems.length} of {items ? items.length : 0} commands
          </span>
          <span>Personal Activity Log</span>
        </div>

      </section>

      {/* Error Message */}
      {err && (
        <p
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400"
          role="status"
        >
          {err}
        </p>
      )}

      {/* Information */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
        <History size={20} className="mt-0.5 shrink-0 text-blue-600 dark:text-blue-400" />
        <div>
          <p className="text-sm font-semibold text-blue-800 dark:text-blue-300">
            Command History Information
          </p>
          <p className="mt-1 text-xs leading-5 text-blue-700 dark:text-blue-400">
            Your terminal commands and their execution status are recorded here.
            Use the search box and filters to find previous commands quickly.
          </p>
        </div>
      </div>

    </div>
  );
}
