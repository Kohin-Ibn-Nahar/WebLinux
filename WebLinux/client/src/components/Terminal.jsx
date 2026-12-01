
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

    // Ctrl+R reverse history search state.
    let reverseSearchActive = false;
    let reverseSearchQuery = '';
    let reverseSearchIndex = -1;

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

    const resetReverseSearch = () => {
      reverseSearchActive = false;
      reverseSearchQuery = '';
      reverseSearchIndex = -1;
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
      if (!alive) return;

      // Start a new terminal session after exit.
      if (sessionClosed) {
        if (d === '\r') {
          sessionClosed = false;
          buf = '';
          resetReverseSearch();
          term.writeln('New WebLinux terminal session started.');
          prompt();
        }
        return;
      }

      // Do not accept new commands while one is executing.
      if (busy) return;

      // Ctrl+C: Cancel the current input line.
      if (d === '\x03') {
        term.write('^C\r\n');
        buf = '';
        hi = -1;
        resetReverseSearch();
        prompt();
        return;
      }

      // Ctrl+D: Close the terminal session if the input is empty.
      if (d === '\x04') {
        if (!buf.length) {
          sessionClosed = true;
          term.write('^D\r\n');
          term.writeln('WebLinux terminal session closed.');
          term.writeln('Press Enter to start a new session.');
        }
        return;
      }

      // Ctrl+Z: Simulated process suspension message.
      if (d === '\x1a') {
        term.write('^Z\r\n');
        term.writeln('WebLinux: no foreground process to suspend.');
        prompt();
        term.write(buf);
        return;
      }

      // Ctrl+L: Clear the terminal screen.
      if (d === '\x0c') {
        term.clear();
        redraw();
        return;
      }

      // Ctrl+U: Clear the entire current input line.
      if (d === '\x15') {
        buf = '';
        hi = -1;
        resetReverseSearch();
        redraw();
        return;
      }

      // Ctrl+W: Delete the previous word.
      if (d === '\x17') {
        buf = buf.replace(/\s+$/, '');
        buf = buf.replace(/\S+$/, '');
        hi = -1;
        resetReverseSearch();
        redraw();
        return;
      }

      // Ctrl+R: Search backward through command history.
      if (d === '\x12') {
        if (!reverseSearchActive) {
          reverseSearchActive = true;
          reverseSearchQuery = buf.toLowerCase();
          reverseSearchIndex = hi >= 0 ? hi - 1 : hist.length - 1;
        } else {
          reverseSearchIndex--;
        }

        let found = -1;

        for (let i = reverseSearchIndex; i >= 0; i--) {
          if (hist[i].toLowerCase().includes(reverseSearchQuery)) {
            found = i;
            break;
          }
        }

        if (found >= 0) {
          reverseSearchIndex = found;
          hi = found;
          buf = hist[found];
          redraw();
        } else {
          term.write('\x07');
        }

        return;
      }

      if (d === '\r') {
        term.write('\r\n');

        let cmd = buf;
        buf = '';
        hi = -1;
        resetReverseSearch();

        if (!cmd.trim()) return prompt();

        // Expand !! to the most recent command.
        if (cmd.trim() === '!!') {
          const previous = hist.length
            ? hist[hist.length - 1]
            : '';

          if (!previous) {
            term.writeln('No commands in history.');
            return prompt();
          }

          cmd = previous;
          term.writeln(cmd);
        }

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
          hi = -1;
          resetReverseSearch();
          term.write('\b \b');
        }

      } else if (d === '\x1b[A') {
        if (hist.length) {
          resetReverseSearch();

          hi = hi < 0
            ? hist.length - 1
            : Math.max(0, hi - 1);

          buf = hist[hi];
          redraw();
        }

      } else if (d === '\x1b[B') {
        if (hi >= 0) {
          resetReverseSearch();
          hi++;

          if (hi >= hist.length) {
            hi = -1;
            buf = '';
          } else {
            buf = hist[hi];
          }

          redraw();
        }

      } else if (!d.startsWith('\x1b')) {
        const t = d.replace(/[\x00-\x1f\x7f]/g, '');

        if (t) {
          buf += t;
          hi = -1;
          resetReverseSearch();
          term.write(t);
        }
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
