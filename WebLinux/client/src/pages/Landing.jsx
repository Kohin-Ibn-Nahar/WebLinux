
import { Link } from 'react-router-dom';
import { Terminal, Folder, Shield, Cpu } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle.jsx';

const feats = [
  [Terminal, 'Real-feeling terminal', 'Type commands like ls, cd, mkdir, cat and echo and see the result straight away.'],
  [Folder, 'Your own file system', 'Folders and files are saved in your account. Use the terminal or the File Explorer, both show the same files.'],
  [Shield, 'Permissions that work', 'Use chmod and watch read and write checks block you, just like on Linux.'],
  [Cpu, 'Processes', 'Start and stop simulated programs to see process states change.']
];

export default function Landing() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-lg font-semibold">WebLinux</span>

        <div className="flex flex-wrap items-center gap-2">
          <ThemeToggle />
          <Link className="btn" to="/login">Log in</Link>
          <Link className="btn btn-pri" to="/register">Register</Link>
        </div>
      </div>

      <h1 className="max-w-2xl text-4xl font-bold leading-tight">
        Learn Linux commands in your browser. Nothing to install.
      </h1>

      <p className="mt-4 max-w-2xl text-slate-600 dark:text-slate-300">
        WebLinux is a practice system for students and beginners. You get a private, safe Linux-like environment where mistakes cost nothing.
      </p>

      <p className="mt-3 max-w-2xl rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
        This is a simulator, not a real Linux shell. Commands are read by our own program and only change the practice files in your account. Nothing runs on a real operating system.
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {feats.map(([Icon, t, d]) => (
          <div key={t} className="card p-4">
            <Icon className="mb-2 text-teal-700 dark:text-teal-400" />
            <div className="font-medium">{t}</div>
            <p className="text-sm text-slate-500 dark:text-slate-400">{d}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-xl font-semibold">How it works</h2>

      <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">
        You type a command. The server splits it into a command name and arguments, checks the name against a fixed list of allowed commands, then changes your virtual files stored in the database. The answer comes back to your screen.
      </p>

      <Link className="btn btn-pri mt-6" to="/register">
        Create a free account
      </Link>
    </div>
  );
}
