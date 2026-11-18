import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../services/api';
const PROGRAMS = ['calculator', 'clock', 'notes'];
export default function ProcessesPage() {
  const [list, setList] = useState([]);
  const [msg, setMsg] = useState('');
  const load = useCallback(() => api.get('/processes').then(r => setList(r.data.data)).catch(e => setMsg(errMsg(e))), []);
  useEffect(() => { load(); const t = setInterval(load, 2000); return () => clearInterval(t); }, [load]);
  const act = fn => async () => { try { await fn(); setMsg(''); load(); } catch (e) { setMsg(errMsg(e)); } };
  return (
    <div>
      <h1 className="mb-1 text-xl font-semibold">Processes</h1>
      <p className="mb-3 text-sm text-slate-500">Simulated processes. CPU and memory values are made up for learning. No real programs run.</p>
      <div className="mb-3 flex flex-wrap gap-2">
        {PROGRAMS.map(p => <button key={p} className="btn btn-pri" onClick={act(() => api.post('/processes', { name: p }))}>Run {p}</button>)}
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-slate-500"><th className="p-3">PID</th><th>Name</th><th>State</th><th>CPU % (sim)</th><th>Memory MB (sim)</th><th></th></tr></thead>
          <tbody>
            {list.map(p => (
              <tr key={p._id} className={'border-t border-slate-100 ' + (p.state === 'TERMINATED' ? 'text-slate-400' : '')}>
                <td className="p-3 font-mono">{p.pid}</td><td>{p.name}</td><td>{p.state}</td><td>{p.cpuUsage}</td><td>{p.memoryUsage}</td>
                <td className="p-2 text-right">{p.state !== 'TERMINATED' && <button className="btn btn-danger" onClick={act(() => api.delete('/processes/' + p.pid))}>Kill</button>}</td>
              </tr>
            ))}
            {!list.length && <tr><td className="p-3 text-slate-500" colSpan="6">No processes yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="mt-2 min-h-6 text-sm text-red-700" role="status">{msg}</p>
    </div>
  );
}
