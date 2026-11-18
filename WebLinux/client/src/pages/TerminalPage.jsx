import { useNavigate } from 'react-router-dom';
import Terminal from '../components/Terminal.jsx';
export default function TerminalPage() {
  const nav = useNavigate();
  return (
    <div>
      <h1 className="mb-1 text-xl font-semibold">Terminal</h1>
      <p className="mb-3 text-sm text-slate-500">Simulated shell. Commands run in a safe practice system, never on a real computer. Try <code>help</code>.</p>
      <Terminal onOpenFile={p => nav('/app/files?open=' + encodeURIComponent(p))} />
    </div>
  );
}
