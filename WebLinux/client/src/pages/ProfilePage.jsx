
import { useState } from 'react';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProfilePage() {
  const { user, setUser } = useAuth();

  const [email, setEmail] = useState(user.email);
  const [msg, setMsg] = useState({ t: '', bad: false });

  const save = async () => {
    try {
      const r = await api.put('/users/me', { email });

      setUser({
        ...user,
        email: r.data.data.email
      });

      setMsg({
        t: 'Profile updated.',
        bad: false
      });
    } catch (e) {
      setMsg({
        t: errMsg(e),
        bad: true
      });
    }
  };

  return (
    <div className="max-w-md">

      <h1 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">
        Profile
      </h1>

      <div className="card space-y-3 p-4">

        <label className="block text-sm text-slate-700 dark:text-slate-200">
          Username

          <input
            className="input mt-1 bg-slate-50 dark:bg-slate-900"
            value={user.username}
            disabled
          />
        </label>

        <label className="block text-sm text-slate-700 dark:text-slate-200">
          Email

          <input
            className="input mt-1"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </label>

        <p className="text-sm text-slate-500 dark:text-slate-400">
          Member since {new Date(user.createdAt).toLocaleDateString()}
        </p>

        <button className="btn btn-pri" onClick={save}>
          Save changes
        </button>

        <p
          className={
            'min-h-5 text-sm ' +
            (msg.bad
              ? 'text-red-700 dark:text-red-400'
              : 'text-teal-700 dark:text-teal-400')
          }
          role="status"
        >
          {msg.t}
        </p>

      </div>
    </div>
  );
}
