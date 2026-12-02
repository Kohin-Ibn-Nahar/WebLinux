
import { useCallback, useEffect, useState } from 'react';
import {
  Users,
  ShieldCheck,
  UserCheck,
  RefreshCw,
  Shield,
  Mail,
  CalendarDays,
  Lock,
  Unlock,
  Trash2,
  UserCog,
  LayoutDashboard
} from 'lucide-react';

import api, { errMsg } from '../services/api';
import ThemeToggle from '../components/ThemeToggle.jsx';

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState('');

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const [statsResponse, usersResponse] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users')
      ]);

      setStats(statsResponse.data.data);
      setUsers(usersResponse.data.data);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const formatDate = (date) => {
    return new Date(date).toLocaleString();
  };

  const handleBlockToggle = async (user) => {
    const nextBlockedStatus = !user.isBlocked;

    try {
      setActionLoading(user._id);
      setError('');

      await api.patch(`/admin/users/${user._id}/block`, {
        isBlocked: nextBlockedStatus
      });

      await loadData();
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setActionLoading('');
    }
  };

  const handleDelete = async (user) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete the account "${user.username}"?\n\nThis will permanently remove:\n• User account\n• All virtual files and folders\n• Simulated processes\n• Command history\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setActionLoading(user._id);
      setError('');

      await api.delete(`/admin/users/${user._id}`);

      await loadData();
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setActionLoading('');
    }
  };

  const statCards = [
    {
      title: 'Total Users',
      value: stats?.totalUsers ?? 0,
      icon: Users,
      color: 'text-blue-600 dark:text-blue-400',
      iconBg: 'bg-blue-500/10',
      accent: 'from-blue-500 to-cyan-500'
    },
    {
      title: 'Total Admins',
      value: stats?.totalAdmins ?? 0,
      icon: ShieldCheck,
      color: 'text-emerald-600 dark:text-emerald-400',
      iconBg: 'bg-emerald-500/10',
      accent: 'from-emerald-500 to-teal-500'
    },
    {
      title: 'Regular Users',
      value: stats?.totalRegularUsers ?? 0,
      icon: UserCheck,
      color: 'text-violet-600 dark:text-violet-400',
      iconBg: 'bg-violet-500/10',
      accent: 'from-violet-500 to-purple-500'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 text-slate-800 dark:bg-[#070d18] dark:text-slate-100 sm:p-6 lg:p-8">

      <div className="mx-auto max-w-7xl space-y-7">

        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-3">

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg shadow-blue-500/20">
              <LayoutDashboard size={24} />
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Admin Dashboard
              </h1>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Manage and monitor your WebLinux platform.
              </p>
            </div>

          </div>

          <div className="flex items-center gap-2">

            <ThemeToggle />

            <button
              onClick={loadData}
              disabled={loading || !!actionLoading}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-500/20 transition-colors hover:from-cyan-600 hover:to-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>

          </div>

        </header>

        {/* Welcome Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0f2747] via-[#123b65] to-[#075985] p-6 text-white shadow-xl shadow-blue-950/10 sm:p-8">

          <div className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-4 -top-8 h-48 w-48 rounded-full border border-white/10" />

          <div className="relative flex flex-wrap items-center justify-between gap-6">

            <div className="max-w-2xl">

              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-xs font-semibold text-cyan-200">
                <ShieldCheck size={14} />
                ADMIN CONTROL CENTER
              </div>

              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Welcome to WebLinux Admin
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100/80 sm:text-base">
                Monitor your users, manage accounts and keep your WebLinux environment organized.
              </p>

            </div>

            <div className="hidden h-24 w-24 items-center justify-center rounded-3xl border border-white/10 bg-white/10 sm:flex">
              <UserCog size={48} className="text-cyan-200" />
            </div>

          </div>

        </section>

        {/* Error */}
        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">

            <span>{error}</span>

            <button
              onClick={loadData}
              disabled={loading}
              className="font-bold underline underline-offset-4 disabled:opacity-50"
            >
              Try again
            </button>

          </div>
        )}

        {/* Loading */}
        {loading && !stats && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#101a2b]">

            <RefreshCw size={28} className="mx-auto animate-spin text-cyan-500" />

            <p className="mt-4 text-sm font-medium text-slate-500 dark:text-slate-400">
              Loading Admin Dashboard...
            </p>

          </div>
        )}

        {/* Dashboard Content */}
        {!loading && stats && (
          <>

            {/* Statistics */}
            <section>

              <div className="mb-4 flex items-center justify-between gap-3">

                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Overview
                  </h2>

                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Your platform statistics at a glance.
                  </p>
                </div>

                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-400">
                  Live Data
                </span>

              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                {statCards.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.title}
                      className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#101a2b] sm:p-6"
                    >

                      <div className={`absolute left-0 top-0 h-1 w-full bg-gradient-to-r ${item.accent}`} />

                      <div className="flex items-center justify-between gap-4">

                        <div>

                          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                            {item.title}
                          </p>

                          <h3 className={`mt-3 text-3xl font-extrabold tracking-tight ${item.color}`}>
                            {item.value}
                          </h3>

                        </div>

                        <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${item.iconBg}`}>
                          <Icon size={27} className={item.color} />
                        </div>

                      </div>

                    </div>
                  );
                })}

              </div>

            </section>

            {/* Registered Users */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#101a2b]">

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5 dark:border-slate-800 sm:p-6">

                <div>

                  <div className="flex items-center gap-2">

                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                      <Users size={19} />
                    </div>

                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      Registered Users
                    </h2>

                  </div>

                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    View and manage all WebLinux accounts.
                  </p>

                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                  {users.length} {users.length === 1 ? 'Account' : 'Accounts'}
                </div>

              </div>

              {users.length === 0 ? (

                <div className="p-10 text-center">

                  <Users size={32} className="mx-auto text-slate-300 dark:text-slate-600" />

                  <p className="mt-3 text-sm font-medium text-slate-500 dark:text-slate-400">
                    No registered users found.
                  </p>

                </div>

              ) : (

                <div className="overflow-x-auto">

                  <table className="w-full min-w-[900px] text-left text-sm">

                    <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-900/70 dark:text-slate-400">

                      <tr>
                        <th className="px-5 py-4 font-semibold">User</th>
                        <th className="px-5 py-4 font-semibold">Email Address</th>
                        <th className="px-5 py-4 font-semibold">Role</th>
                        <th className="px-5 py-4 font-semibold">Status</th>
                        <th className="px-5 py-4 font-semibold">Registered At</th>
                        <th className="px-5 py-4 font-semibold">Actions</th>
                      </tr>

                    </thead>

                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">

                      {users.map((user) => (

                        <tr
                          key={user._id}
                          className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                        >

                          {/* Username */}
                          <td className="px-5 py-4">

                            <div className="flex items-center gap-3">

                              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold ${
                                user.role === 'admin'
                                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                  : 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                              }`}>
                                {user.username?.charAt(0)?.toUpperCase()}
                              </div>

                              <span className="font-semibold text-slate-900 dark:text-white">
                                {user.username}
                              </span>

                            </div>

                          </td>

                          {/* Email */}
                          <td className="px-5 py-4 text-slate-600 dark:text-slate-300">

                            <div className="flex items-center gap-2">
                              <Mail size={15} className="shrink-0 text-slate-400" />
                              {user.email}
                            </div>

                          </td>

                          {/* Role */}
                          <td className="px-5 py-4">

                            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                              user.role === 'admin'
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                            }`}>

                              {user.role === 'admin' && <Shield size={13} />}

                              {user.role || 'user'}

                            </span>

                          </td>

                          {/* Status */}
                          <td className="px-5 py-4">

                            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                              user.isBlocked
                                ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                                : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            }`}>

                              <span className={`h-1.5 w-1.5 rounded-full ${
                                user.isBlocked ? 'bg-red-500' : 'bg-emerald-500'
                              }`} />

                              {user.isBlocked ? 'Blocked' : 'Active'}

                            </span>

                          </td>

                          {/* Registration Date */}
                          <td className="whitespace-nowrap px-5 py-4 text-slate-500 dark:text-slate-400">

                            <div className="flex items-center gap-2">
                              <CalendarDays size={15} className="shrink-0 text-slate-400" />
                              {formatDate(user.createdAt)}
                            </div>

                          </td>

                          {/* Actions */}
                          <td className="px-5 py-4">

                            {user.role === 'admin' ? (

                              <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                <ShieldCheck size={14} />
                                Protected
                              </span>

                            ) : (

                              <div className="flex items-center gap-2">

                                <button
                                  onClick={() => handleBlockToggle(user)}
                                  disabled={!!actionLoading}
                                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                                    user.isBlocked
                                      ? 'bg-emerald-600 hover:bg-emerald-700'
                                      : 'bg-amber-500 hover:bg-amber-600'
                                  }`}
                                >

                                  {user.isBlocked ? (
                                    <Unlock size={14} />
                                  ) : (
                                    <Lock size={14} />
                                  )}

                                  {actionLoading === user._id
                                    ? 'Please wait...'
                                    : user.isBlocked
                                      ? 'Unblock'
                                      : 'Block'}

                                </button>

                                <button
                                  onClick={() => handleDelete(user)}
                                  disabled={!!actionLoading}
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  <Trash2 size={14} />
                                  Delete
                                </button>

                              </div>

                            )}

                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>

              )}

              <div className="border-t border-slate-200 bg-slate-50/70 px-5 py-3 dark:border-slate-800 dark:bg-slate-900/40">

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <ShieldCheck size={13} className="mr-1 inline-block text-emerald-500" />
                  Admin accounts are protected from user management actions.
                </p>

              </div>

            </section>

          </>
        )}

      </div>

    </div>
  );
}
