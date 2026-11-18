import { useEffect, useState } from 'react';
import api, { errMsg } from '../services/api';
export default function HistoryPage() {
  const [items, setItems] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api.get('/terminal/history').then(r => setItems(r.data.data)).catch(e => setErr(errMsg(e))); }, []);
  return (
    <div>
      <h1 className="mb-3 text-xl font-semibold">Command history</h1>
      {err && <p className="text-red-700">{err}</p>}
      {items && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-slate-500"><th className="p-3">Time</th><th>Command</th><th>Status</th></tr></thead>
            <tbody>
              {items.map(h => (
                <tr key={h._id} className="border-t border-slate-100">
                  <td className="whitespace-nowrap p-3">{new Date(h.createdAt).toLocaleString()}</td>
                  <td className="font-mono">{h.command}</td>
                  <td className={h.status === 'error' ? 'text-red-700' : 'text-teal-700'}>{h.status}</td>
                </tr>
              ))}
              {!items.length && <tr><td className="p-3 text-slate-500" colSpan="3">No commands yet. Open the terminal and try one.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
