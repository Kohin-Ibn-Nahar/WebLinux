import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../services/api';
export default function Register() {
  const nav = useNavigate();
  const [f, setF] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const submit = async e => {
    e.preventDefault(); setErr('');
    if (!/^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(f.username)) return setErr('Username: 3-20 letters, digits or underscore, starting with a letter');
    if (f.password.length < 8) return setErr('Password must be at least 8 characters');
    if (f.password !== f.confirmPassword) return setErr('Passwords do not match');
    setBusy(true);
    try { await api.post('/auth/register', f); nav('/login', { state: { registered: true } }); } catch (x) { setErr(errMsg(x)); }
    setBusy(false);
  };
  return (
    <div className="grid min-h-screen place-items-center p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-3 p-6">
        <h1 className="text-xl font-semibold">Create your account</h1>
        <label className="block text-sm">Username<input className="input mt-1" autoComplete="username" value={f.username} onChange={set('username')} /></label>
        <label className="block text-sm">Email<input className="input mt-1" type="email" autoComplete="email" value={f.email} onChange={set('email')} /></label>
        <label className="block text-sm">Password<input className="input mt-1" type="password" autoComplete="new-password" value={f.password} onChange={set('password')} /></label>
        <label className="block text-sm">Confirm password<input className="input mt-1" type="password" autoComplete="new-password" value={f.confirmPassword} onChange={set('confirmPassword')} /></label>
        {err && <p className="text-sm text-red-700" role="alert">{err}</p>}
        <button className="btn btn-pri w-full justify-center" disabled={busy}>{busy ? 'Creating...' : 'Register'}</button>
        <p className="text-sm text-slate-500">Already registered? <Link className="text-teal-700 underline" to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
