
import { useState } from 'react';
import {
  Folder,
  File as FileIcon,
  ArrowUp,
  FilePlus,
  FolderPlus,
  RefreshCw,
  Pencil,
  Trash2
} from 'lucide-react';

import api, { errMsg } from '../services/api';
import Modal from './Modal.jsx';

export const joinPath = (dir, name) => (
  dir === '/' ? '/' + name : dir + '/' + name
);

const okName = n =>
  n &&
  n.length <= 100 &&
  !/[\/\\]/.test(n) &&
  n !== '.' &&
  n !== '..';

export default function FileExplorer({
  path,
  entries,
  loading,
  onNavigate,
  onOpen,
  onChanged,
  onMsg
}) {
  const [dlg, setDlg] = useState(null);

  const run = async fn => {
    try {
      await fn();
      onMsg('', false);
      onChanged();
    } catch (e) {
      onMsg(errMsg(e), true);
    }
  };

  const create = type => setDlg({
    title: type === 'file' ? 'New file name' : 'New folder name',
    input: true,
    onOk: name => {
      setDlg(null);

      if (!okName(name)) {
        return onMsg('Invalid name', true);
      }

      run(() => api.post('/files', {
        path: joinPath(path, name),
        type
      }));
    }
  });

  const rename = e => setDlg({
    title: 'Rename ' + e.name,
    input: true,
    value: e.name,
    onOk: name => {
      setDlg(null);

      if (!okName(name)) {
        return onMsg('Invalid name', true);
      }

      run(() => api.patch('/files/' + e.id + '/rename', {
        name
      }));
    }
  });

  const del = e => setDlg({
    title: 'Delete ' + e.name + '? This cannot be undone.',
    okLabel: 'Delete',
    danger: true,
    onOk: () => {
      setDlg(null);
      run(() => api.delete('/files/' + e.id));
    }
  });

  const parent = path === '/'
    ? '/'
    : '/' + path.split('/').filter(Boolean).slice(0, -1).join('/');

  return (
    <div className="card overflow-hidden">

      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-3 dark:border-slate-700">

        <button
          className="btn"
          onClick={() => onNavigate(parent)}
          disabled={path === '/'}
          aria-label="Parent folder"
        >
          <ArrowUp size={16} />
          Up
        </button>

        <span className="min-w-0 flex-1 truncate font-mono text-sm text-slate-700 dark:text-slate-200">
          {path}
        </span>

        <button className="btn" onClick={() => create('file')}>
          <FilePlus size={16} />
          New file
        </button>

        <button className="btn" onClick={() => create('directory')}>
          <FolderPlus size={16} />
          New folder
        </button>

        <button
          className="btn"
          onClick={onChanged}
          aria-label="Refresh"
        >
          <RefreshCw size={16} />
        </button>

      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">

          <thead>
            <tr className="bg-slate-50 text-left text-slate-500 dark:bg-slate-900 dark:text-slate-400">
              <th className="p-3">Name</th>
              <th>Type</th>
              <th>Permissions</th>
              <th>Size</th>
              <th>Modified</th>
              <th></th>
            </tr>
          </thead>

          <tbody className="text-slate-700 dark:text-slate-200">

            {loading && (
              <tr>
                <td className="p-3 text-slate-500 dark:text-slate-400" colSpan="6">
                  Loading...
                </td>
              </tr>
            )}

            {!loading && !entries.length && (
              <tr>
                <td className="p-3 text-slate-500 dark:text-slate-400" colSpan="6">
                  This folder is empty. Create a file or folder above.
                </td>
              </tr>
            )}

            {entries.map(e => (
              <tr
                key={e.id}
                className="border-t border-slate-100 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900"
              >

                <td className="p-3">
                  <button
                    className="flex items-center gap-2 text-teal-800 hover:underline dark:text-teal-400"
                    onClick={() => (
                      e.type === 'directory'
                        ? onNavigate(joinPath(path, e.name))
                        : onOpen(e.id)
                    )}
                  >
                    {e.type === 'directory'
                      ? <Folder size={16} />
                      : <FileIcon size={16} />
                    }

                    {e.name}
                  </button>
                </td>

                <td>
                  {e.type === 'directory' ? 'folder' : 'file'}
                </td>

                <td className="font-mono">
                  {e.mode}
                </td>

                <td>
                  {e.type === 'file' ? e.size + ' B' : '-'}
                </td>

                <td className="whitespace-nowrap">
                  {new Date(e.updatedAt).toLocaleString()}
                </td>

                <td className="whitespace-nowrap p-2 text-right">

                  <button
                    className="btn mr-1"
                    onClick={() => rename(e)}
                    aria-label={'Rename ' + e.name}
                  >
                    <Pencil size={14} />
                  </button>

                  <button
                    className="btn btn-danger"
                    onClick={() => del(e)}
                    aria-label={'Delete ' + e.name}
                  >
                    <Trash2 size={14} />
                  </button>

                </td>

              </tr>
            ))}

          </tbody>
        </table>
      </div>

      {dlg && (
        <Modal
          {...dlg}
          onCancel={() => setDlg(null)}
        />
      )}

    </div>
  );
}
