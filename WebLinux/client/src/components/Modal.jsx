import { useState } from 'react';
// Small replacement for prompt()/confirm(). Set `input` to ask for text.
export default function Modal({ title, input, value = '', okLabel = 'OK', danger, onOk, onCancel }) {
  const [v, setV] = useState(value);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
      <div role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-sm rounded-lg bg-white p-5 shadow-xl">
        <p className="mb-3 font-medium">{title}</p>
        {input && <input autoFocus className="input" value={v} onChange={e => setV(e.target.value)} onKeyDown={e => e.key === 'Enter' && onOk(v.trim())} />}
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn" onClick={onCancel}>Cancel</button>
          <button className={'btn btn-pri ' + (danger ? '!bg-red-700 !border-red-700' : '')} onClick={() => onOk(v.trim())}>{okLabel}</button>
        </div>
      </div>
    </div>
  );
}
