import { Link } from 'react-router-dom';
import { Terminal, Folder, Cpu, History, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
const cards = [
  ['/app/terminal', Terminal, 'Terminal', 'Practice Linux commands such as ls, cd and chmod.'],
  ['/app/files', Folder, 'Files', 'Browse folders and edit text files with the plain editor.'],
  ['/app/processes', Cpu, 'Processes', 'Start and stop simulated processes.'],
  ['/app/history', History, 'History', 'See every command you have run.'],
  ['/app/profile', User, 'Profile', 'View and update your account details.']
];
export default function Dashboard() {
  const { user } = useAuth();
  return (
    <div>
      <h1 className="text-xl font-semibold">Welcome, {user.username}</h1>
      <p className="mb-4 text-sm text-slate-500">Your own private practice Linux system. Files made in the terminal show up in Files, and the other way round.</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([to, Icon, t, d]) => (
          <Link key={to} to={to} className="card p-4 hover:border-teal-600"><Icon className="mb-2 text-teal-700" /><div className="font-medium">{t}</div><p className="text-sm text-slate-500">{d}</p></Link>
        ))}
      </div>
    </div>
  );
}
