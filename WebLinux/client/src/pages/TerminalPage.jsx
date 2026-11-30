
import { useNavigate } from 'react-router-dom';
import Terminal from '../components/Terminal.jsx';

export default function TerminalPage() {
  const nav = useNavigate();

  return (
    <div>
      <h1 className="mb-1 text-xl font-semibold text-slate-900 dark:text-white">
        Terminal
      </h1>

      <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">
        Simulated shell. Commands run in a safe practice system, never on a real computer. Try{' '}
        <code className="rounded bg-slate-200 px-1 text-slate-800 dark:bg-slate-800 dark:text-slate-200">
          help
        </code>.
      </p>

      <Terminal
        onOpenFile={p => nav('/app/files?open=' + encodeURIComponent(p))}
      />
    </div>
  );
}
