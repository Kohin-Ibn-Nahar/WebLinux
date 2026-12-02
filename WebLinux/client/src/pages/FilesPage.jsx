
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FolderOpen,
  Folder,
  FileText,
  ShieldCheck,
  HardDrive,
  MousePointerClick
} from 'lucide-react';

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

  const folderCount = entries.filter(x => x.type === 'directory').length;
  const fileCount = entries.filter(x => x.type !== 'directory').length;

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <section className="relative overflow-hidden rounded-2xl border border-blue-500/20 bg-gradient-to-br from-[#071c32] via-[#0b3150] to-[#07546a] p-6 text-white sm:p-8">

        <div className="pointer-events-none absolute -right-8 -top-8 opacity-[0.08]">
          <FolderOpen size={230} strokeWidth={1} />
        </div>

        <div className="relative z-10">

          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-cyan-200">
            <HardDrive size={14} />
            WEBLINUX FILE SYSTEM
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                File Explorer
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                Organize your virtual files and folders, explore directories
                and edit text files in your personal Linux environment.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-emerald-300/20 bg-emerald-300/10 px-4 py-3">
              <ShieldCheck size={17} className="text-emerald-300" />
              <span className="text-sm font-semibold text-emerald-200">
                Private File System
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200">
              <Folder size={15} className="text-cyan-300" />
              Folder Management
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200">
              <FileText size={15} className="text-cyan-300" />
              Text File Editing
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200">
              <HardDrive size={15} className="text-cyan-300" />
              Virtual Storage
            </div>
          </div>

        </div>
      </section>

      {/* File System Overview */}
      <section className="grid gap-3 sm:grid-cols-3">

        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#0c1728]">
          <div className="rounded-xl bg-cyan-500/10 p-3 text-cyan-600 dark:text-cyan-400">
            <FolderOpen size={21} />
          </div>

          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Current Location
            </p>
            <p className="mt-1 break-all text-sm font-bold text-slate-900 dark:text-white">
              {path || '~'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#0c1728]">
          <div className="rounded-xl bg-blue-500/10 p-3 text-blue-600 dark:text-blue-400">
            <Folder size={21} />
          </div>

          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Folders in View
            </p>
            <p className="mt-1 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              {loading ? '—' : folderCount}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#0c1728]">
          <div className="rounded-xl bg-violet-500/10 p-3 text-violet-600 dark:text-violet-400">
            <FileText size={21} />
          </div>

          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Files in View
            </p>
            <p className="mt-1 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              {loading ? '—' : fileCount}
            </p>
          </div>
        </div>

      </section>

      {/* Explorer Workspace */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#0c1728]">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 dark:border-white/10 sm:px-5">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-500/10 p-2.5 text-cyan-600 dark:text-cyan-400">
              <FolderOpen size={21} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                Your Files & Folders
              </h2>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Browse and manage your virtual directories.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className={`h-2 w-2 rounded-full ${loading ? 'bg-amber-400' : 'bg-emerald-500'}`} />
            {loading ? 'Loading...' : 'Explorer Ready'}
          </div>

        </div>

        <div className="p-3 sm:p-5">
          <FileExplorer
            path={path}
            entries={entries}
            loading={loading}
            onMsg={onMsg}
            onNavigate={p => load(p)}
            onOpen={openById}
            onChanged={() => load(path)}
          />
        </div>

      </section>
      
      {/* Text Editor */}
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

      {/* Status Message */}
      <div
        className={
          'min-h-6 rounded-lg px-1 text-sm ' +
          (msg.bad
            ? 'text-red-700 dark:text-red-400'
            : 'text-slate-500 dark:text-slate-400')
        }
        role="status"
      >
        {msg.t}
      </div>

      {/* Helpful Information */}
      <section className="flex items-start gap-4 rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-5">

        <div className="shrink-0 rounded-xl bg-cyan-500/10 p-3 text-cyan-600 dark:text-cyan-400">
          <MousePointerClick size={22} />
        </div>

        <div>
          <h3 className="font-bold text-slate-900 dark:text-white">
            File Explorer Tips
          </h3>

          <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
            Create folders to organize your work. Open a text file
            to edit its contents using the built-in editor.
            Remember, files created in the Terminal are also available here.
          </p>
        </div>

      </section>

      {/* Confirmation Modal */}
      {ask && (
        <Modal
          {...ask}
          onCancel={() => setAsk(null)}
        />
      )}

    </div>
  );
}
