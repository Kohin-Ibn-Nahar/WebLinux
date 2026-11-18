import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../services/api';
export default function Login() {
  const { user, login } = useAuth(); const nav = useNavigate(); const loc = useLocation();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/app" replace />;
  const submit = async e => {
    e.preventDefault(); setErr('');
    if (!f.email || !f.password) return setErr('Enter your email and password');
    setBusy(true);
    try { await login(f.email, f.password); nav(loc.state?.from || '/app', { replace: true }); } catch (x) { setErr(errMsg(x)); }
    setBusy(false);
  };
  return (
    <div className="grid min-h-screen place-items-center p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-3 p-6">
        <h1 className="text-xl font-semibold">Log in to WebLinux</h1>
        {loc.state?.registered && <p className="text-sm text-teal-700">Account created. Please log in.</p>}
        <label className="block text-sm">Email<input className="input mt-1" type="email" autoComplete="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></label>
        <label className="block text-sm">Password<input className="input mt-1" type="password" autoComplete="current-password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} /></label>
        {err && <p className="text-sm text-red-700" role="alert">{err}</p>}
        <button className="btn btn-pri w-full justify-center" disabled={busy}>{busy ? 'Logging in...' : 'Log in'}</button>
        <p className="text-sm text-slate-500">No account? <Link className="text-teal-700 underline" to="/register">Register</Link></p>
      </form>
    </div>
  );
}
