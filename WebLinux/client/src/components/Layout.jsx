import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Terminal, Folder, Cpu, History, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
const links = [
  ['/app', 'Dashboard', LayoutDashboard, true], ['/app/terminal', 'Terminal', Terminal], ['/app/files', 'Files', Folder],
  ['/app/processes', 'Processes', Cpu], ['/app/history', 'History', History], ['/app/profile', 'Profile', User]
];
export default function Layout() {
  const { user, logout } = useAuth(); const nav = useNavigate();
  return (
    <div className="min-h-screen flex flex-col">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2">
        <span className="font-mono font-semibold">WebLinux <span className="text-xs font-normal text-slate-500">simulator</span></span>
        <div className="flex items-center gap-3 text-sm">
          <span className="hidden sm:inline text-slate-600">{user.username}</span>
          <button className="btn" onClick={async () => { await logout(); nav('/login'); }}><LogOut size={16} /> Logout</button>
        </div>
      </header>
      <div className="flex flex-1 flex-col md:flex-row">
        <nav className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white p-2 md:w-48 md:flex-col md:border-b-0 md:border-r">
          {links.map(([to, label, Icon, end]) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => 'flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm ' + (isActive ? 'bg-teal-700 text-white' : 'hover:bg-slate-100')}>
              <Icon size={16} /> {label}
            </NavLink>
          ))}
        </nav>
        <main className="min-w-0 flex-1 p-4"><Outlet /></main>
      </div>
    </div>
  );
}
