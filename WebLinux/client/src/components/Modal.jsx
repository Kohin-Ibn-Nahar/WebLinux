
import { useState } from 'react';

// Small replacement for prompt()/confirm(). Set `input` to ask for text.
export default function Modal({
  title,
  input,
  value = '',
  okLabel = 'OK',
  danger,
  onOk,
  onCancel
}) {
  const [v, setV] = useState(value);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-5 text-slate-800 shadow-xl dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
      >

        <p className="mb-3 font-medium">
          {title}
        </p>

        {input && (
          <input
            autoFocus
            className="input"
            value={v}
            onChange={e => setV(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && onOk(v.trim())}
          />
        )}

        <div className="mt-4 flex justify-end gap-2">

          <button className="btn" onClick={onCancel}>
            Cancel
          </button>

          <button
            className={
              'btn btn-pri ' +
              (danger
                ? '!border-red-700 !bg-red-700 hover:!bg-red-800 dark:!border-red-600 dark:!bg-red-600 dark:hover:!bg-red-500'
                : '')
            }
            onClick={() => onOk(v.trim())}
          >
            {okLabel}
          </button>

        </div>
      </div>
    </div>
  );
}
