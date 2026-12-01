// Whitelist of commands. Only names in this object can ever run. Each handler gets (args, ctx).
const fsx = require('../services/fsService');
const pm = require('./processManager');
const History = require('../models/CommandHistory');
const { resolve } = require('./pathResolver');
const { FsError } = fsx;
const CLEAR = Symbol('clear');
const P = (ctx, s) => resolve(ctx.cwd, s, ctx.username);
const E = async (arg, fn) => { try { return await fn(); } catch (e) { if (e.fsError) e.message = arg + ': ' + e.message; throw e; } };
const need = (a, n, u) => { if (a.length < n) throw new FsError('missing operand. Usage: ' + u); };
const split = a => ({ fl: a.filter(x => x.length > 1 && x[0] === '-').join(''), f: a.filter(x => !(x.length > 1 && x[0] === '-')) });
const permStr = n => (n.type === 'directory' ? 'd' : '-') + [6, 3, 0].map(s => { const b = (n.mode >> s) & 7; return (b & 4 ? 'r' : '-') + (b & 2 ? 'w' : '-') + (b & 1 ? 'x' : '-'); }).join('');
const fmtDate = d => new Date(d).toISOString().slice(5, 16).replace('T', ' ');
const procLines = l => ['PID   NAME         STATE     CPU%(sim) MEM_MB(sim)', ...l.map(p => String(p.pid).padEnd(6) + p.name.padEnd(13) + p.state.padEnd(10) + String(p.cpuUsage).padEnd(10) + p.memoryUsage)].join('\n');

const fileLines = content => String(content || '').split(/\r?\n/);

const parseLineCount = (args, defaultValue = 10) => {
  const index = args.indexOf('-n');

  if (index === -1) return defaultValue;

  const value = args[index + 1];

  if (!/^\d+$/.test(String(value))) {
    throw new FsError('invalid line count');
  }

  return Number(value);
};

const formatSize = bytes => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
};

const C = {
  
  help: ['Show all commands and keyboard shortcuts', async () => {
      const commandList = Object.keys(C)
        .map(k => k.padEnd(13) + C[k][0]);

      const shortcuts = [
        ['Ctrl + C', 'Cancel the current input line'],
        ['Ctrl + Z', 'Show simulated process suspension'],
        ['Ctrl + D', 'Close session when input is empty'],
        ['Ctrl + L', 'Clear the terminal screen'],
        ['Ctrl + U', 'Clear the current input line'],
        ['Ctrl + W', 'Delete the previous word'],
        ['Ctrl + R', 'Search command history backward'],
        ['!!', 'Repeat the previous command'],
        ['exit', 'Close the simulated terminal session']
      ].map(([name, description]) =>
        name.padEnd(13) + description
      );

      return [
        '=== AVAILABLE COMMANDS ===',
        ...commandList,
        '',
        '=== TERMINAL SHORTCUTS ===',
        ...shortcuts
      ].join('\n');
  }],
  clear: ['Clear the screen', async () => CLEAR],
  pwd: ['Print working directory', async (a, c) => '/' + c.cwd.join('/')],
  whoami: ['Show your username', async (a, c) => c.username],
  date: ['Show date and time', async () => new Date().toString()],
  
  uname: ['Show system info (-a for all details)', async a => {
    return a.includes('-a')
      ? 'WebLinux 1.0 simulated x86_64 GNU/Linux'
      : 'WebLinux';
  }],

  cal: ['Display a calendar', async a => {
    const now = new Date();
    const month = a.length ? Number(a[0]) : now.getMonth() + 1;
    const year = a.length > 1 ? Number(a[1]) : now.getFullYear();

    if (
      !Number.isInteger(month) || month < 1 || month > 12 ||
      !Number.isInteger(year) || year < 1 || year > 9999
    ) {
      throw new FsError('Usage: cal [month] [year]');
    }

    const date = new Date(year, month - 1, 1);
    const title = date.toLocaleString('en-US', {
      month: 'long',
      year: 'numeric'
    });

    const lines = ['Su Mo Tu We Th Fr Sa'];
    const firstDay = date.getDay();
    const days = new Date(year, month, 0).getDate();

    let line = '   '.repeat(firstDay);

    for (let day = 1; day <= days; day++) {
      line += String(day).padStart(2, ' ') + ' ';

      if ((firstDay + day) % 7 === 0 || day === days) {
        lines.push(line.trimEnd());
        line = '';
      }
    }

    return title + '\n' + lines.join('\n');
  }],

  uptime: ['Show simulated system uptime and process count', async (a, c) => {
    const processes = await pm.listActive(c.uid);
    const running = processes.filter(p => p.state === 'RUNNING').length;

    return 'WebLinux simulated uptime\n' +
      'Active processes: ' + processes.length + '\n' +
      'Running processes: ' + running;
  }],

  w: ['Show current simulated user activity', async (a, c) => {
    const processes = await pm.listActive(c.uid);

    return 'USER'.padEnd(18) + 'TTY'.padEnd(10) + 'ACTIVITY\n' +
      c.username.padEnd(18) + 'terminal'.padEnd(10) +
      processes.length + ' active simulated processes';
  }],

  finger: ['Show information about the current user', async (a, c) => {
    const username = a[0] || c.username;

    if (username !== c.username) {
      throw new FsError('User not found: ' + username);
    }

    return 'Login: ' + c.username + '\n' +
      'Environment: WebLinux simulated terminal';
  }],

  df: ['Show simulated filesystem disk usage', async (a, c) => {
    const tree = await fsx.listTree(c.uid, []);
    let used = 0;

    for (const item of tree) {
      if (item.node.type === 'file') {
        used += item.node.content.length;
      }
    }

    const total = 100 * 1024 * 1024;
    const available = Math.max(0, total - used);

    return 'Filesystem       Size       Used      Available\n' +
      'WebLinux-VFS     100 MB     ' +
      formatSize(used).padEnd(10) +
      formatSize(available);
  }],

  free: ['Show simulated memory usage', async (a, c) => {
    const processes = await pm.listActive(c.uid);
    const total = 512;
    const used = processes.reduce((sum, p) => sum + (p.memoryUsage || 0), 0);
    const available = Math.max(0, total - used);

    return '              total     used     free\n' +
      'Mem:          ' + String(total).padEnd(10) +
      String(used).padEnd(9) + available + ' MB\n' +
      'Swap:         0         0        0 MB';
  }],

  which: ['Locate a simulated command', async (a) => {
    need(a, 1, 'which command');

    if (!Object.prototype.hasOwnProperty.call(C, a[0])) {
      throw new FsError(a[0] + ': command not found');
    }

    return '/usr/bin/' + a[0] + ' (simulated)';
  }],

  whereis: ['Locate a simulated command or program', async a => {
    need(a, 1, 'whereis name');

    const name = a[0];
    const found = [];

    if (Object.prototype.hasOwnProperty.call(C, name)) {
      found.push('/usr/bin/' + name);
    }

    if (pm.PROGRAMS.includes(name)) {
      found.push('/usr/share/weblinux/programs/' + name);
    }

    return found.length
      ? name + ': ' + found.join(' ')
      : name + ': no simulated location found';
  }],

  
  man: ['Show the manual for a command', async a => {
    need(a, 1, 'man command');

    const name = a[0];

    if (!Object.prototype.hasOwnProperty.call(C, name)) {
      throw new FsError('No manual entry for ' + name);
    }

    return 'NAME\n  ' + name + ' - ' + C[name][0] +
      '\n\nSYNOPSIS\n  ' + name +
      '\n\nDESCRIPTION\n  ' + C[name][0] +
      '\n\nWebLinux Manual: simulated command reference.';
  }],

  ping: ['Simulate network ping (no real network access)', async a => {
    need(a, 1, 'ping host');

    const host = a[0];

    if (!/^[a-zA-Z0-9.-]+$/.test(host)) {
      throw new FsError('invalid host');
    }

    return 'PING ' + host + ' (192.0.2.1)\n' +
      '64 bytes from 192.0.2.1: icmp_seq=1 ttl=64 time=1.0 ms\n' +
      '64 bytes from 192.0.2.1: icmp_seq=2 ttl=64 time=1.2 ms\n' +
      '64 bytes from 192.0.2.1: icmp_seq=3 ttl=64 time=0.9 ms\n' +
      '64 bytes from 192.0.2.1: icmp_seq=4 ttl=64 time=1.1 ms\n' +
      '--- ' + host + ' ping statistics ---\n' +
      '4 packets transmitted, 4 received, 0% packet loss\n' +
      '(Simulated results; no real network connection.)';
  }],

  whois: ['Show simulated domain registration information', async a => {
    need(a, 1, 'whois domain');

    const domain = a[0].toLowerCase();

    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(domain)) {
      throw new FsError('invalid domain name');
    }

    return 'Domain Name: ' + domain + '\n' +
      'Registrar: WebLinux Simulation Registry\n' +
      'Status: SIMULATED\n' +
      'Registration Date: Not available\n' +
      'Expiration Date: Not available\n' +
      '(This is demonstration data, not real WHOIS information.)';
  }],

  dig: ['Show simulated DNS information', async a => {
    need(a, 1, 'dig [-x] domain');

    const reverse = a[0] === '-x';
    const host = reverse ? a[1] : a[0];

    if (!host || !/^[a-zA-Z0-9.-]+$/.test(host)) {
      throw new FsError('invalid domain or address');
    }

    if (reverse) {
      return ';; QUESTION SECTION:\n' +
        ';' + host + ' IN PTR\n\n' +
        ';; ANSWER SECTION:\n' +
        host + ' PTR simulated.weblinux.local.\n' +
        ';; SERVER: WebLinux simulated DNS';
    }

    return ';; QUESTION SECTION:\n' +
      ';' + host + ' IN A\n\n' +
      ';; ANSWER SECTION:\n' +
      host + ' 300 IN A 192.0.2.1\n' +
      ';; SERVER: WebLinux simulated DNS';
  }],

  wget: ['Simulate downloading a URL into the virtual filesystem', async (a, c) => {
    const resume = a[0] === '-c';
    const values = resume ? a.slice(1) : a;

    need(values, 1, 'wget [-c] URL');

    let url;

    try {
      url = new URL(values[0]);
    } catch {
      throw new FsError('invalid URL');
    }

    if (!['http:', 'https:'].includes(url.protocol)) {
      throw new FsError('only HTTP and HTTPS URLs are supported');
    }

    let filename;

    try {
      filename = decodeURIComponent(
        url.pathname.split('/').filter(Boolean).pop() || ''
      );
    } catch {
      throw new FsError('invalid filename in URL');
    }

    if (
      !filename ||
      filename === '.' ||
      filename === '..' ||
      filename.includes('/') ||
      filename.includes('\\')
    ) {
      throw new FsError('URL must contain a valid filename');
    }

    const content =
      'WebLinux simulated download\n' +
      'Source: ' + url.origin + url.pathname + '\n' +
      'Real network download is disabled.\n';

    const path = P(c, filename);

    await E(filename, async () => {
      await fsx.write(c.uid, path, content, resume);
    });

    return "Saved '" + filename + "' (" +
      content.length + ' simulated bytes).';
  }],


  history: ['Show previous commands', async (a, c) => (await History.find({ ownerId: c.uid }).sort({ createdAt: -1 }).limit(50)).reverse().map((h, i) => String(i + 1).padStart(4) + '  ' + h.command).join('\n')],
  
  ls: ['List files (-l details, -a hidden, -t sort by time)', async (a, c) => {
    const { fl, f } = split(a);
    const targets = f.length ? f : ['.'];
    const out = [];

    for (const x of targets) {
      let items = await E(x, async () => {
        const n = await fsx.lookup(c.uid, P(c, x));

        return n.type === 'directory'
          ? fsx.list(c.uid, P(c, x))
          : [Object.assign(n, { name: x })];
      });

      if (!fl.includes('a')) {
        items = items.filter(i => i.name[0] !== '.');
      }

      // Sort by most recently modified first.
      if (fl.includes('t')) {
        items.sort((a, b) =>
          new Date(b.updatedAt).getTime() -
          new Date(a.updatedAt).getTime()
        );
      }

      if (targets.length > 1) {
        out.push(x + ':');
      }

      out.push(
        fl.includes('l')
          ? items.map(n =>
              `${permStr(n)} ${c.username} ${c.username} ${String((n.content || '').length).padStart(5)} ${fmtDate(n.updatedAt)} ${n.name}${n.type === 'directory' ? '/' : ''}`
            ).join('\n')
          : items.map(n =>
              n.name + (n.type === 'directory' ? '/' : '')
            ).join('  ')
      );
    }

    return out.filter(Boolean).join('\n');
  }],

  cd: ['Change directory', async (a, c) => {
    const p = a.length ? P(c, a[0]) : ['home', c.username];
    const n = await E(a[0] || '~', () => fsx.lookup(c.uid, p));
    if (n.type !== 'directory') throw new FsError(a[0] + ': Not a directory');
    if (!fsx.can(n, 'x')) throw new FsError(a[0] + ': Permission denied');
    c.cwd = p; return '';
  }],
  mkdir: ['Create directories', async (a, c) => { need(a, 1, 'mkdir name...'); for (const x of a) await E(x, () => fsx.create(c.uid, P(c, x), 'directory', 0o755)); return ''; }],
  rmdir: ['Remove empty directories', async (a, c) => {
    need(a, 1, 'rmdir name...');
    for (const x of a) await E(x, async () => {
      const p = P(c, x);
      if (('/' + c.cwd.join('/') + '/').startsWith('/' + p.join('/') + '/')) throw new FsError('Device or resource busy');
      await fsx.remove(c.uid, p, true);
    });
    return '';
  }],
  touch: ['Create empty file', async (a, c) => { need(a, 1, 'touch name...'); for (const x of a) await E(x, async () => { const n = await fsx.tryLookup(c.uid, P(c, x)); if (n) { n.set('updatedAt', new Date()); await n.save({ timestamps: false }); } else await fsx.create(c.uid, P(c, x), 'file', 0o644); }); return ''; }],
  cat: ['Show file content', async (a, c) => { need(a, 1, 'cat name...'); let o = ''; for (const x of a) o += (await E(x, () => fsx.read(c.uid, P(c, x)))).content; return o.replace(/\n$/, ''); }],
  
  more: ['Display file content', async (a, c) => {
    need(a, 1, 'more file');
    let output = '';

    for (const x of a) {
      const file = await E(x, () => fsx.read(c.uid, P(c, x)));
      if (a.length > 1) output += '==> ' + x + ' <==\n';
      output += file.content;
    }

    return output.replace(/\n$/, '');
  }],

  head: ['Display first 10 lines (-n count)', async (a, c) => {
    need(a, 1, 'head [-n count] file');

    const count = parseLineCount(a);
    if (count > 1000) throw new FsError('line count too large');

    const files = a.filter((x, i) =>
      x !== '-n' && !(i > 0 && a[i - 1] === '-n')
    );

    need(files, 1, 'head [-n count] file');

    let output = '';

    for (const x of files) {
      const file = await E(x, () => fsx.read(c.uid, P(c, x)));
      if (files.length > 1) output += '==> ' + x + ' <==\n';
      output += fileLines(file.content).slice(0, count).join('\n') + '\n';
    }

    return output.replace(/\n$/, '');
  }],
  tail: ['Display last 10 lines (-n count, -f simulated follow)', async (a, c) => {
    need(a, 1, 'tail [-f] [-n count] file');

    const follow = a.includes('-f');

    const count = parseLineCount(a);
    if (count > 1000) throw new FsError('line count too large');

    const files = a.filter((x, i) =>
      x !== '-f' &&
      x !== '-n' &&
      !(i > 0 && a[i - 1] === '-n')
    );

    need(files, 1, 'tail [-f] [-n count] file');

    let output = '';

    for (const x of files) {
      const file = await E(x, () => fsx.read(c.uid, P(c, x)));

      if (files.length > 1) {
        output += '==> ' + x + ' <==\n';
      }

      const lines = fileLines(file.content);
      output += (count === 0 ? '' : lines.slice(-count).join('\n')) + '\n';
    }

    if (follow) {
      output += '\n[WebLinux: simulated follow mode. Live file monitoring is not available.]';
    }

    return output.replace(/\n$/, '');
  }],

  grep: ['Search for text inside files (-r recursive)', async (a, c) => {
    const recursive = a[0] === '-r';
    const args = recursive ? a.slice(1) : a;

    need(args, 2, 'grep [-r] pattern file');

    const pattern = args[0];
    const targets = args.slice(1);
    const matches = [];

    for (const target of targets) {
      const base = P(c, target);
      const node = await E(target, () => fsx.lookup(c.uid, base));

      let files = [];

      if (node.type === 'file') {
        files = [{ path: base, name: target }];
      } else if (recursive) {
        const tree = await E(target, () => fsx.listTree(c.uid, base));

        files = tree
          .filter(item => item.node.type === 'file')
          .map(item => ({
            path: base.concat(item.parts),
            name: '/' + base.concat(item.parts).join('/')
          }));
      } else {
        throw new FsError(target + ': Is a directory (use grep -r)');
      }

      for (const item of files) {
        const file = await E(item.name, () => fsx.read(c.uid, item.path));

        fileLines(file.content).forEach((line, index) => {
          if (line.includes(pattern)) {
            matches.push(
              (targets.length > 1 || recursive ? item.name + ':' : '') +
              (index + 1) + ':' + line
            );
          }
        });
      }
    }

    return matches.join('\n');
  }],

  find: ['Find files or directories by exact name', async (a, c) => {
    need(a, 3, 'find path -name filename');

    if (a[1] !== '-name') {
      throw new FsError('Usage: find path -name filename');
    }

    const base = P(c, a[0]);
    const root = await E(a[0], () => fsx.lookup(c.uid, base));

    if (root.type !== 'directory') {
      throw new FsError(a[0] + ': Not a directory');
    }

    const tree = await E(a[0], () => fsx.listTree(c.uid, base));
    const results = [];

    for (const item of tree) {
      if (item.node.name === a[2]) {
        results.push('/' + base.concat(item.parts).join('/'));
      }
    }

    return results.join('\n');
  }],

  locate: ['Find virtual files by name', async (a, c) => {
    need(a, 1, 'locate filename');

    const search = a.join(' ').toLowerCase();
    const tree = await fsx.listTree(c.uid, []);

    return tree
      .filter(item => item.node.name.toLowerCase().includes(search))
      .map(item => '/' + item.parts.join('/'))
      .join('\n');
  }],

  du: ['Show simulated file and directory sizes', async (a, c) => {
    const targets = a.length ? a : ['.'];
    const output = [];

    for (const x of targets) {
      const parts = P(c, x);
      const node = await E(x, () => fsx.lookup(c.uid, parts));

      let total = 0;

      if (node.type === 'file') {
        const file = await E(x, () => fsx.read(c.uid, parts));
        total = file.content.length;
      } else {
        const tree = await E(x, () => fsx.listTree(c.uid, parts));

        for (const item of tree) {
          if (item.node.type === 'file') {
            const fileParts = parts.concat(item.parts);
            const file = await E(x, () => fsx.read(c.uid, fileParts));
            total += file.content.length;
          }
        }
      }

      output.push(formatSize(total) + '\t' + x);
    }

    return output.join('\n');
  }],

  echo: ['Print text (use > or >> to write to a file)', async a => a.join(' ')],
  
  rm: ['Delete files and directories (use -r for recursive deletion)', async (a, c) => {
    const { fl, f } = split(a);

    need(f, 1, 'rm [-r] name...');

    for (const x of f) {
      await E(x, async () => {
        const p = P(c, x);
        const node = await fsx.lookup(c.uid, p);

        // Prevent deleting the current directory or its parent directories.
        const currentPath = '/' + c.cwd.join('/');
        const targetPath = '/' + p.join('/');

        if (
          currentPath === targetPath ||
          currentPath.startsWith(targetPath + '/')
        ) {
          throw new FsError('Device or resource busy');
        }

        if (node.type === 'directory') {
          if (!fl.includes('r')) {
            throw new FsError('Is a directory (use rm -r)');
          }

          await fsx.removeRecursive(c.uid, p);
        } else {
          await fsx.remove(c.uid, p, false);
        }
      });
    }

    return '';
  }],
  
  cp: ['Copy files or directories: cp [-r] src dest', async (a, c) => {
    const { fl, f } = split(a);

    need(f, 2, 'cp [-r] src dest');

    const source = P(c, f[0]);
    const destination = P(c, f[1]);

    await E(f[0], async () => {
      const node = await fsx.lookup(c.uid, source);

      if (node.type === 'directory') {
        if (!fl.includes('r')) {
          throw new FsError('omitting directory (use cp -r)');
        }

        await fsx.copyRecursive(c.uid, source, destination);
      } else {
        await fsx.copy(c.uid, source, destination);
      }
    });

    return '';
  }],
  mv: ['Move or rename: mv src dest', async (a, c) => { need(a, 2, 'mv src dest'); await E(a[0], () => fsx.move(c.uid, P(c, a[0]), P(c, a[1]))); return ''; }],
  
  chmod: ['Change permissions: chmod 755 file or chmod u+x file', async (a, c) => {
    need(a, 2, 'chmod 755 file or chmod u+x file');

    const modeArg = a[0];

    // Numeric permissions: chmod 755 file
    if (/^[0-7]{3}$/.test(modeArg)) {
      const mode = parseInt(modeArg, 8);

      for (const x of a.slice(1)) {
        await E(x, () =>
          fsx.chmod(c.uid, P(c, x), mode)
        );
      }

      return '';
    }

    // Symbolic permissions: chmod u+x file
    const clauses = modeArg.split(',');

    const parsed = clauses.map(clause => {
      const match = clause.match(/^([ugoa]*)([+=-])([rwx]*)$/);

      if (!match) {
        throw new FsError('invalid mode: ' + modeArg);
      }

      const who = match[1] || 'a';
      const operator = match[2];
      const permissions = match[3];

      const groups = who.includes('a')
        ? ['u', 'g', 'o']
        : [...new Set(who.split(''))];

      let bits = 0;

      if (permissions.includes('r')) bits |= 4;
      if (permissions.includes('w')) bits |= 2;
      if (permissions.includes('x')) bits |= 1;

      return { groups, operator, bits };
    });

    for (const x of a.slice(1)) {
      await E(x, async () => {
        const path = P(c, x);
        const node = await fsx.lookup(c.uid, path);

        let mode = node.mode;

        for (const clause of parsed) {
          for (const group of clause.groups) {
            const shift = group === 'u' ? 6 : group === 'g' ? 3 : 0;
            const mask = 7 << shift;
            const current = (mode >> shift) & 7;

            let updated;

            if (clause.operator === '+') {
              updated = current | clause.bits;
            } else if (clause.operator === '-') {
              updated = current & ~clause.bits;
            } else {
              updated = clause.bits;
            }

            mode = (mode & ~mask) | (updated << shift);
          }
        }

        await fsx.chmod(c.uid, path, mode);
      });
    }

    return '';
  }],

  ps: ['List your processes', async (a, c) => procLines(await pm.listActive(c.uid))],
  top: ['Process overview (simulated)', async (a, c) => { const l = await pm.listActive(c.uid); return 'Simulated task overview. ' + l.length + ' active, ' + l.filter(p => p.state === 'RUNNING').length + ' running.\n' + procLines(l); }],
  run: ['Start a simulated program: run calculator', async (a, c) => { need(a, 1, 'run ' + pm.PROGRAMS.join('|')); const p = await pm.start(c.uid, a[0]); return 'Started ' + p.name + ' with PID ' + p.pid + ' (state NEW)'; }],
  kill: ['Stop a process: kill 1001', async (a, c) => { need(a, 1, 'kill PID'); const p = await pm.kill(c.uid, a[0]); return 'Terminated ' + p.pid + ' (' + p.name + ')'; }],
  
  bg: ['Move a process to background: bg PID', async (a, c) => {
    need(a, 1, 'bg PID');

    const p = await E(a[0], () =>
      pm.background(c.uid, a[0])
    );

    return '[' + p.pid + '] ' + p.name + ' moved to background';
  }],

  fg: ['Bring a process to foreground: fg PID', async (a, c) => {
    need(a, 1, 'fg PID');

    const p = await E(a[0], () =>
      pm.foreground(c.uid, a[0])
    );

    return p.name + ' [' + p.pid + '] brought to foreground';
  }],

  killall: ['Stop all processes with an exact name', async (a, c) => {
    need(a, 1, 'killall process_name');

    const processes = await pm.killAll(c.uid, a[0]);

    return processes.map(p =>
      'Terminated ' + p.pid + ' (' + p.name + ')'
    ).join('\n');
  }],

  pkill: ['Stop processes matching a name pattern', async (a, c) => {
    need(a, 1, 'pkill pattern');

    const processes = await pm.killPattern(c.uid, a.join(' '));

    return processes.map(p =>
      'Terminated ' + p.pid + ' (' + p.name + ')'
    ).join('\n');
  }],

  pgrep: ['Find active processes by name pattern', async (a, c) => {
    need(a, 1, 'pgrep pattern');

    const processes = await pm.findPattern(c.uid, a.join(' '));

    return processes.map(p =>
      p.pid + ' ' + p.name + ' ' + p.state
    ).join('\n');
  }],

  nano: ['Open the plain text editor: nano file', async (a, c) => {
    need(a, 1, 'nano file'); const p = P(c, a[0]);
    await E(a[0], async () => { if (!(await fsx.tryLookup(c.uid, p))) await fsx.create(c.uid, p, 'file', 0o644); await fsx.read(c.uid, p); });
    c.open = '/' + p.join('/'); return 'Opening ' + a[0] + ' in the editor...';
  }]
};
module.exports = { C, CLEAR };
