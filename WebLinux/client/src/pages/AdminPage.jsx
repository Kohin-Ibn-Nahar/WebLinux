
import { useCallback, useEffect, useState } from 'react';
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

  // Block or unblock a user
  const handleBlockToggle = async (user) => {
    const nextBlockedStatus = !user.isBlocked;

    const action = nextBlockedStatus ? 'block' : 'unblock';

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

  // Permanently delete a user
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

  return (
    <div className="min-h-screen bg-slate-100 p-4 text-slate-800 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100 sm:p-6">

      <div className="space-y-6">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">

          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Admin Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Manage and monitor WebLinux users.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">

            <ThemeToggle />

            <button
              onClick={loadData}
              disabled={loading || !!actionLoading}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              Refresh
            </button>

          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="card p-6 text-slate-500 dark:text-slate-400">
            Loading Admin Dashboard...
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">

            {error}

            <button
              onClick={loadData}
              className="ml-3 font-semibold underline"
            >
              Try again
            </button>

          </div>
        )}

        {/* Dashboard Statistics and Users */}
        {!loading && stats && (
          <>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Total Users
                </p>

                <h2 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                  {stats.totalUsers}
                </h2>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Total Admins
                </p>

                <h2 className="mt-2 text-3xl font-bold text-green-600 dark:text-green-400">
                  {stats.totalAdmins}
                </h2>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Regular Users
                </p>

                <h2 className="mt-2 text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {stats.totalRegularUsers}
                </h2>
              </div>

            </div>

            {/* Registered Users */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">

              <div className="border-b border-slate-200 p-5 dark:border-slate-700">

                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Registered Users
                </h2>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  All WebLinux registered accounts.
                </p>

              </div>

              {users.length === 0 ? (
                <p className="p-5 text-sm text-slate-500 dark:text-slate-400">
                  No users found.
                </p>
              ) : (
                <div className="overflow-x-auto">

                  <table className="w-full text-left text-sm">

                    <thead className="bg-slate-50 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                      <tr>
                        <th className="px-5 py-3">Username</th>
                        <th className="px-5 py-3">Email</th>
                        <th className="px-5 py-3">Role</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3">Registered At</th>
                        <th className="px-5 py-3">Actions</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-200 text-slate-700 dark:divide-slate-700 dark:text-slate-200">

                      {users.map((user) => (
                        <tr key={user._id}>

                          <td className="px-5 py-4 font-medium text-slate-900 dark:text-white">
                            {user.username}
                          </td>

                          <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                            {user.email}
                          </td>

                          <td className="px-5 py-4">

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                user.role === 'admin'
                                  ? 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300'
                                  : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                              }`}
                            >
                              {user.role || 'user'}
                            </span>

                          </td>

                          <td className="px-5 py-4">

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                user.isBlocked
                                  ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                                  : 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300'
                              }`}
                            >
                              {user.isBlocked ? 'Blocked' : 'Active'}
                            </span>

                          </td>

                          <td className="whitespace-nowrap px-5 py-4 text-slate-600 dark:text-slate-300">
                            {formatDate(user.createdAt)}
                          </td>

                          <td className="px-5 py-4">

                            {user.role === 'admin' ? (
                              <span className="text-xs text-slate-400 dark:text-slate-500">
                                Protected
                              </span>
                            ) : (
                              <div className="flex flex-wrap items-center gap-2">

                                <button
                                  onClick={() => handleBlockToggle(user)}
                                  disabled={!!actionLoading}
                                  className={`rounded-lg px-3 py-2 text-xs font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                                    user.isBlocked
                                      ? 'bg-green-600 hover:bg-green-700'
                                      : 'bg-amber-500 hover:bg-amber-600'
                                  }`}
                                >
                                  {actionLoading === user._id
                                    ? 'Please wait...'
                                    : user.isBlocked
                                      ? 'Unblock'
                                      : 'Block'}
                                </button>

                                <button
                                  onClick={() => handleDelete(user)}
                                  disabled={!!actionLoading}
                                  className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  Delete Account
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

            </div>

          </>
        )}

      </div>
    </div>
  );
}
