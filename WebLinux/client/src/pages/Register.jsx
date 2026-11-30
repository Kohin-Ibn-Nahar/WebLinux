
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../services/api';
import ThemeToggle from '../components/ThemeToggle.jsx';

export default function Register() {
  const nav = useNavigate();
  const [f, setF] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const set = k => e => setF({ ...f, [k]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    setErr('');

    if (!/^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(f.username)) {
      return setErr('Username: 3-20 letters, digits or underscore, starting with a letter');
    }

    if (f.password.length < 8) {
      return setErr('Password must be at least 8 characters');
    }

    if (f.password !== f.confirmPassword) {
      return setErr('Passwords do not match');
    }

    setBusy(true);

    try {
      await api.post('/auth/register', f);
      nav('/login', { state: { registered: true } });
    } catch (x) {
      setErr(errMsg(x));
    }

    setBusy(false);
  };

  return (
    <div className="relative grid min-h-screen place-items-center p-4">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <form
        onSubmit={submit}
        className="card w-full max-w-sm space-y-3 p-6"
      >
        <h1 className="text-xl font-semibold text-slate-900 dark:text-white">
          Create your account
        </h1>

        <label className="block text-sm text-slate-700 dark:text-slate-200">
          Username
          <input
            className="input mt-1"
            autoComplete="username"
            value={f.username}
            onChange={set('username')}
          />
        </label>

        <label className="block text-sm text-slate-700 dark:text-slate-200">
          Email
          <input
            className="input mt-1"
            type="email"
            autoComplete="email"
            value={f.email}
            onChange={set('email')}
          />
        </label>

        <label className="block text-sm text-slate-700 dark:text-slate-200">
          Password
          <input
            className="input mt-1"
            type="password"
            autoComplete="new-password"
            value={f.password}
            onChange={set('password')}
          />
        </label>

        <label className="block text-sm text-slate-700 dark:text-slate-200">
          Confirm password
          <input
            className="input mt-1"
            type="password"
            autoComplete="new-password"
            value={f.confirmPassword}
            onChange={set('confirmPassword')}
          />
        </label>

        {err && (
          <p className="text-sm text-red-700 dark:text-red-400" role="alert">
            {err}
          </p>
        )}

        <button
          className="btn btn-pri w-full justify-center"
          disabled={busy}
        >
          {busy ? 'Creating...' : 'Register'}
        </button>

        <p className="text-sm text-slate-500 dark:text-slate-400">
          Already registered?{' '}
          <Link
            className="text-teal-700 underline dark:text-teal-400"
            to="/login"
          >
            Log in
          </Link>
        </p>
      </form>
    </div>
  );
}
