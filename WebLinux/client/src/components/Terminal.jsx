import { useEffect, useRef } from 'react';
import { Terminal as XTerm } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext.jsx';

// xterm.js is ONLY the screen. Every command is sent to the backend, which runs the simulated engine.
export default function Terminal({ onOpenFile }) {
  const box = useRef(null);
  const { user } = useAuth();
  useEffect(() => {
    const term = new XTerm({ cursorBlink: true, fontSize: 14, fontFamily: 'ui-monospace, Menlo, Consolas, monospace', theme: { background: '#0b1512', foreground: '#c8f0dc' } });
    const fit = new FitAddon();
    term.loadAddon(fit); term.open(box.current); fit.fit();
    let cwd = '/home/' + user.username, buf = '', hist = [], hi = -1, busy = false, alive = true;
    const home = '/home/' + user.username;
    const short = () => (cwd === home ? '~' : cwd.startsWith(home + '/') ? '~' + cwd.slice(home.length) : cwd);
    const prompt = () => term.write(`\x1b[32m${user.username}@weblinux\x1b[0m:\x1b[34m${short()}\x1b[0m$ `);
    const redraw = () => { term.write('\r\x1b[2K'); prompt(); term.write(buf); };
    const onResize = () => fit.fit();
    window.addEventListener('resize', onResize);

    Promise.all([api.get('/auth/me'), api.get('/terminal/history')]).then(([me, h]) => {
      if (!alive) return;
      cwd = me.data.data.cwd || cwd;
      hist = h.data.data.map(x => x.command).reverse();
      term.writeln('WebLinux simulated terminal. Type \x1b[33mhelp\x1b[0m to see commands.');
      prompt(); term.focus();
    }).catch(e => { if (alive) { term.writeln('\x1b[31m' + errMsg(e) + '\x1b[0m'); prompt(); } });

    term.onData(async d => {
      if (busy) return;
      if (d === '\r') {
        term.write('\r\n');
        const cmd = buf; buf = ''; hi = -1;
        if (!cmd.trim()) return prompt();
        hist.push(cmd); busy = true;
        try {
          const r = (await api.post('/terminal/execute', { command: cmd })).data.data;
          cwd = r.cwd;
          if (r.clear) term.clear();
          else if (r.output) term.write((r.status === 'error' ? '\x1b[31m' : '') + r.output.replace(/\r?\n/g, '\r\n') + '\x1b[0m\r\n');
          if (r.openFile && onOpenFile) onOpenFile(r.openFile);
        } catch (e) { term.write('\x1b[31m' + errMsg(e) + '\x1b[0m\r\n'); }
        busy = false; if (alive) prompt();
      } else if (d === '\x7f') { if (buf.length) { buf = buf.slice(0, -1); term.write('\b \b'); } }
      else if (d === '\x1b[A') { if (hist.length) { hi = hi < 0 ? hist.length - 1 : Math.max(0, hi - 1); buf = hist[hi]; redraw(); } }
      else if (d === '\x1b[B') { if (hi >= 0) { hi++; if (hi >= hist.length) { hi = -1; buf = ''; } else buf = hist[hi]; redraw(); } }
      else if (d === '\x0c') { term.clear(); redraw(); }          // Ctrl+L
      else if (!d.startsWith('\x1b')) { const t = d.replace(/[\x00-\x1f\x7f]/g, ''); buf += t; term.write(t); }
    });
    return () => { alive = false; window.removeEventListener('resize', onResize); term.dispose(); };
  }, []);
  return <div ref={box} className="h-[70vh] overflow-hidden rounded-lg bg-[#0b1512] p-2" />;
}
