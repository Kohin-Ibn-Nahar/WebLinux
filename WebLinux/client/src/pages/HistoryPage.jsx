
import { useEffect, useState } from 'react';
import api, { errMsg } from '../services/api';

export default function HistoryPage() {
  const [items, setItems] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.get('/terminal/history')
      .then(r => setItems(r.data.data))
      .catch(e => setErr(errMsg(e)));
  }, []);

  return (
    <div>

      <h1 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">
        Command history
      </h1>

      {err && (
        <p className="mb-3 text-red-700 dark:text-red-400">
          {err}
        </p>
      )}

      {items && (
        <div className="card overflow-x-auto">

          <table className="w-full text-sm">

            <thead>
              <tr className="bg-slate-50 text-left text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                <th className="p-3">Time</th>
                <th>Command</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody className="text-slate-700 dark:text-slate-200">

              {items.map(h => (
                <tr
                  key={h._id}
                  className="border-t border-slate-100 dark:border-slate-700"
                >

                  <td className="whitespace-nowrap p-3">
                    {new Date(h.createdAt).toLocaleString()}
                  </td>

                  <td className="font-mono">
                    {h.command}
                  </td>

                  <td
                    className={
                      h.status === 'error'
                        ? 'text-red-700 dark:text-red-400'
                        : 'text-teal-700 dark:text-teal-400'
                    }
                  >
                    {h.status}
                  </td>

                </tr>
              ))}

              {!items.length && (
                <tr>
                  <td
                    className="p-3 text-slate-500 dark:text-slate-400"
                    colSpan="3"
                  >
                    No commands yet. Open the terminal and try one.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}
