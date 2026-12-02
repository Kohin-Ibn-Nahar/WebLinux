
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Terminal,
  Folder,
  Cpu,
  History,
  User,
  LogOut,
  LayoutDashboard,
  ShieldCheck
} from 'lucide-react';

import { useAuth } from '../context/AuthContext.jsx';
import ThemeToggle from './ThemeToggle.jsx';

const links = [
  ['/app', 'Dashboard', LayoutDashboard, true],
  ['/app/terminal', 'Terminal', Terminal],
  ['/app/files', 'Files', Folder],
  ['/app/processes', 'Processes', Cpu],
  ['/app/history', 'History', History],
  ['/app/profile', 'Profile', User]
];

const adminLink = ['/admin', 'Admin Control', ShieldCheck];
export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 text-slate-800 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">

      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-700 dark:bg-slate-900">

        <span className="font-mono font-semibold">
          WebLinux{' '}
          <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
            simulator
          </span>
        </span>

        <div className="flex items-center gap-2 sm:gap-3">

          <ThemeToggle />

          <span className="hidden text-sm text-slate-600 dark:text-slate-300 sm:inline">
            {user.username}
          </span>

          <button
            className="btn"
            onClick={async () => {
              await logout();
              nav('/login');
            }}
          >
            <LogOut size={16} />
            Logout
          </button>

        </div>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">

        <nav className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-900 md:w-48 md:flex-col md:border-b-0 md:border-r">

          {links.map(([to, label, Icon, end]) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                'flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm transition-colors ' +
                (isActive
                  ? 'bg-teal-700 text-white dark:bg-teal-600'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800')
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}

          {user?.role === 'admin' && (
            <NavLink
              to={adminLink[0]}
              className={({ isActive }) =>
                'flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm transition-colors ' +
                (isActive
                  ? 'bg-teal-700 text-white dark:bg-teal-600'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800')
              }
            >
              <ShieldCheck size={16} />
              Admin Control
            </NavLink>
          )}
        </nav>

        <main className="min-w-0 flex-1 p-4">
          <Outlet />
        </main>

      </div>
    </div>
  );
}
