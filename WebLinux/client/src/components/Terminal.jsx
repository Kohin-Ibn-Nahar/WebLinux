
import { useEffect, useRef } from 'react';
import { Terminal as XTerm } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

// xterm.js is ONLY the screen. Every command is sent to the backend.
export default function Terminal({ onOpenFile }) {
  const box = useRef(null);
  const termRef = useRef(null);

  const { user } = useAuth();
  const { theme } = useTheme();

  const terminalTheme = {
    light: {
      background: '#000000',
      foreground: '#ffffff',
      cursor: '#ffffff',
      selectionBackground: '#555555'
    },
    dark: {
      background: '#000000',
      foreground: '#ffffff',
      cursor: '#ffffff',
      selectionBackground: '#555555'
    }
  };

  // Update terminal colors immediately when the theme changes.
  useEffect(() => {
    if (termRef.current) {
      termRef.current.options.theme = terminalTheme[theme];
    }
  }, [theme]);

  // Create the terminal only once.
  useEffect(() => {
    const term = new XTerm({
      cursorBlink: true,
      fontSize: 14,
      fontFamily: 'ui-monospace, Menlo, Consolas, monospace',
      theme: terminalTheme[theme]
    });

    termRef.current = term;

    const fit = new FitAddon();
    term.loadAddon(fit);
    term.open(box.current);
    fit.fit();

    let cwd = '/home/' + user.username;
    let buf = '';
    let hist = [];
    let hi = -1;
    let busy = false;
    let alive = true;
    let sessionClosed = false;

    const home = '/home/' + user.username;

    const short = () => (
      cwd === home
        ? '~'
        : cwd.startsWith(home + '/')
          ? '~' + cwd.slice(home.length)
          : cwd
    );

    const prompt = () => {
      term.write(`\x1b[32m${user.username}@weblinux\x1b[0m:\x1b[34m${short()}\x1b[0m$ `);
    };

    const redraw = () => {
      term.write('\r\x1b[2K');
      prompt();
      term.write(buf);
    };

    const onResize = () => fit.fit();

    window.addEventListener('resize', onResize);

    Promise.all([
      api.get('/auth/me'),
      api.get('/terminal/history')
    ])
      .then(([me, h]) => {
        if (!alive) return;

        cwd = me.data.data.cwd || cwd;
        hist = h.data.data.map(x => x.command).reverse();

        term.writeln('WebLinux simulated terminal. Type \x1b[33mhelp\x1b[0m to see commands.');
        prompt();
        term.focus();
      })
      .catch(e => {
        if (alive) {
          term.writeln('\x1b[31m' + errMsg(e) + '\x1b[0m');
          prompt();
        }
      });

    term.onData(async d => {
      if (!alive || busy) return;

      // Start a new terminal session after exit.
      if (sessionClosed) {
        if (d === '\r') {
          sessionClosed = false;
          buf = '';
          term.writeln('New WebLinux terminal session started.');
          prompt();
        }
        return;
      }

      if (d === '\r') {
        term.write('\r\n');

        const cmd = buf;
        buf = '';
        hi = -1;

        if (!cmd.trim()) return prompt();

        // Close only the simulated terminal session, not the user account.
        if (cmd.trim() === 'exit') {
          sessionClosed = true;
          term.writeln('WebLinux terminal session closed.');
          term.writeln('Press Enter to start a new session.');
          return;
        }

        hist.push(cmd);
        busy = true;

        try {
          const r = (await api.post('/terminal/execute', {
            command: cmd
          })).data.data;

          cwd = r.cwd;

          if (r.clear) {
            term.clear();
          } else if (r.output) {
            term.write(
              (r.status === 'error' ? '\x1b[31m' : '') +
              r.output.replace(/\r?\n/g, '\r\n') +
              '\x1b[0m\r\n'
            );
          }

          if (r.openFile && onOpenFile) {
            onOpenFile(r.openFile);
          }
        } catch (e) {
          term.write('\x1b[31m' + errMsg(e) + '\x1b[0m\r\n');
        }

        busy = false;

        if (alive) prompt();

      } else if (d === '\x7f') {
        if (buf.length) {
          buf = buf.slice(0, -1);
          term.write('\b \b');
        }

      } else if (d === '\x1b[A') {
        if (hist.length) {
          hi = hi < 0
            ? hist.length - 1
            : Math.max(0, hi - 1);

          buf = hist[hi];
          redraw();
        }

      } else if (d === '\x1b[B') {
        if (hi >= 0) {
          hi++;

          if (hi >= hist.length) {
            hi = -1;
            buf = '';
          } else {
            buf = hist[hi];
          }

          redraw();
        }

      } else if (d === '\x0c') {
        term.clear();
        redraw();

      } else if (!d.startsWith('\x1b')) {
        const t = d.replace(/[\x00-\x1f\x7f]/g, '');
        buf += t;
        term.write(t);
      }
    });

    return () => {
      alive = false;
      window.removeEventListener('resize', onResize);

      term.dispose();
      termRef.current = null;
    };
  }, []);

  return (
    <div
      ref={box}
      className="h-[70vh] overflow-hidden rounded-lg border border-slate-700 bg-black p-2 dark:border-slate-700 dark:bg-black"
    />
  );
}
