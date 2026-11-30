
import { useEffect, useState } from 'react';
import { Save, SaveAll, X } from 'lucide-react';
import api, { errMsg } from '../services/api';
import Modal from './Modal.jsx';

// Plain text only: a <textarea>. No syntax colours, no line numbers, no code running.
export default function TextEditor({ doc, onClose, onSaved, onDirty }) {
  const [text, setText] = useState(doc.content);
  const [orig, setOrig] = useState(doc.content);
  const [cur, setCur] = useState(doc);
  const [msg, setMsg] = useState({ t: '', bad: false });
  const [dlg, setDlg] = useState(null);

  const dirty = text !== orig;

  useEffect(() => {
    if (onDirty) onDirty(dirty);
  }, [dirty]);

  useEffect(() => {
    setText(doc.content);
    setOrig(doc.content);
    setCur(doc);
    setMsg({ t: '', bad: false });
  }, [doc.id]);

  useEffect(() => {
    const h = e => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const save = async () => {
    try {
      await api.put('/files/' + cur.id, { content: text });
      setOrig(text);
      setMsg({ t: 'Saved.', bad: false });
      onSaved();
    } catch (e) {
      setMsg({ t: 'Save failed: ' + errMsg(e), bad: true });
    }
  };

  const dir = cur.path.split('/').slice(0, -1).join('/') || '/';

  const saveAs = name => {
    setDlg(null);

    if (!name || name.length > 100 || /[\/\\]/.test(name) || name === '.' || name === '..') {
      return setMsg({ t: 'Invalid file name.', bad: true });
    }

    const full = (dir === '/' ? '' : dir) + '/' + name;

    const finish = async d => {
      setCur({ ...d, path: full });
      setOrig(text);
      setMsg({ t: 'Saved as ' + name + '.', bad: false });
      onSaved();
    };

    api.post('/files', {
      path: full,
      type: 'file',
      content: text
    }).then(r => finish(r.data.data)).catch(e => {
      if (!/exists/i.test(errMsg(e))) {
        return setMsg({ t: 'Save failed: ' + errMsg(e), bad: true });
      }

      setDlg({
        title: name + ' already exists. Overwrite it?',
        okLabel: 'Overwrite',
        danger: true,
        onOk: async () => {
          setDlg(null);

          try {
            const list = (await api.get('/files', {
              params: { path: dir }
            })).data.data.entries;

            const ex = list.find(x => x.name === name);

            if (!ex || ex.type !== 'file') throw new Error('x');

            const r = await api.put('/files/' + ex.id, {
              content: text
            });

            finish(r.data.data);
          } catch (e2) {
            setMsg({
              t: 'Save failed: ' + (e2.response ? errMsg(e2) : 'could not overwrite'),
              bad: true
            });
          }
        }
      });
    });
  };

  const close = () => (
    dirty
      ? setDlg({
          title: 'You have unsaved changes. Close without saving?',
          okLabel: 'Close anyway',
          danger: true,
          onOk: () => {
            setDlg(null);
            onClose();
          }
        })
      : onClose()
  );

  return (
    <div className="card mt-4 overflow-hidden">

      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-3 dark:border-slate-700">

        <strong className="min-w-0 flex-1 truncate font-mono text-sm text-slate-800 dark:text-slate-100">
          {cur.path}
        </strong>

        <span className={'text-sm ' + (
          dirty
            ? 'text-amber-700 dark:text-amber-400'
            : 'text-slate-500 dark:text-slate-400'
        )}>
          {dirty ? '● Unsaved changes' : 'Saved'}
        </span>

        <button className="btn btn-pri" onClick={save}>
          <Save size={16} />
          Save
        </button>

        <button
          className="btn"
          onClick={() => setDlg({
            title: 'Save as (name in the same folder)',
            input: true,
            value: cur.path.split('/').pop(),
            onOk: saveAs
          })}
        >
          <SaveAll size={16} />
          Save As
        </button>

        <button className="btn" onClick={close}>
          <X size={16} />
          Close
        </button>

      </div>

      <textarea
        className="h-[50vh] w-full resize-y border-0 bg-white p-3 font-mono text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:ring-0 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
        spellCheck="false"
        aria-label="File content"
        value={text}
        onChange={e => setText(e.target.value)}
      />

      <p
        className={
          'px-3 pb-2 text-sm ' +
          (msg.bad
            ? 'text-red-700 dark:text-red-400'
            : 'text-slate-500 dark:text-slate-400')
        }
        role="status"
      >
        {msg.t}
      </p>

      {dlg && (
        <Modal
          {...dlg}
          onCancel={() => setDlg(null)}
        />
      )}

    </div>
  );
}
