
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { errMsg } from '../services/api';
import FileExplorer from '../components/FileExplorer.jsx';
import TextEditor from '../components/TextEditor.jsx';
import Modal from '../components/Modal.jsx';

export default function FilesPage() {
  const [sp, setSp] = useSearchParams();
  const [path, setPath] = useState('~');
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ t: '', bad: false });
  const [doc, setDoc] = useState(null);
  const [ask, setAsk] = useState(null);

  const dirty = useRef(false);

  const onMsg = (t, bad) => setMsg({ t, bad });

  const load = useCallback(async p => {
    setLoading(true);

    try {
      const d = (await api.get('/files', {
        params: { path: p }
      })).data.data;

      setPath(d.path);
      setEntries(d.entries);
    } catch (e) {
      onMsg(errMsg(e), true);
    }

    setLoading(false);
  }, []);

  const load_doc = async id => {
    try {
      setDoc((await api.get('/files/' + id)).data.data);
      onMsg('', false);
    } catch (e) {
      onMsg(errMsg(e), true);
    }
  };

  const openById = id => (
    dirty.current
      ? setAsk({
          title: 'You have unsaved changes in the editor. Discard them and open another file?',
          okLabel: 'Discard',
          danger: true,
          onOk: () => {
            setAsk(null);
            dirty.current = false;
            load_doc(id);
          }
        })
      : load_doc(id)
  );

  useEffect(() => {
    const open = sp.get('open');

    if (open) {
      const parts = open.split('/').filter(Boolean);
      const dir = '/' + parts.slice(0, -1).join('/');

      setSp({}, { replace: true });

      api.get('/files', { params: { path: dir } })
        .then(r => {
          setPath(r.data.data.path);
          setEntries(r.data.data.entries);
          setLoading(false);

          const f = r.data.data.entries.find(
            x => x.name === parts[parts.length - 1]
          );

          if (f) load_doc(f.id);
        })
        .catch(e => onMsg(errMsg(e), true));
    } else {
      load('~');
    }
  }, []);

  return (
    <div>
      <h1 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">
        File Explorer
      </h1>

      <FileExplorer
        path={path}
        entries={entries}
        loading={loading}
        onMsg={onMsg}
        onNavigate={p => load(p)}
        onOpen={openById}
        onChanged={() => load(path)}
      />

      <p
        className={
          'mt-2 min-h-6 text-sm ' +
          (msg.bad
            ? 'text-red-700 dark:text-red-400'
            : 'text-slate-500 dark:text-slate-400')
        }
        role="status"
      >
        {msg.t}
      </p>

      {doc && (
        <TextEditor
          key={doc.id}
          doc={doc}
          onDirty={d => {
            dirty.current = d;
          }}
          onClose={() => {
            dirty.current = false;
            setDoc(null);
          }}
          onSaved={() => load(path)}
        />
      )}

      {ask && (
        <Modal
          {...ask}
          onCancel={() => setAsk(null)}
        />
      )}
    </div>
  );
}
