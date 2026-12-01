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
  help: ['Show this list', async () => Object.keys(C).map(k => k.padEnd(8) + C[k][0]).join('\n')],
  clear: ['Clear the screen', async () => CLEAR],
  pwd: ['Print working directory', async (a, c) => '/' + c.cwd.join('/')],
  whoami: ['Show your username', async (a, c) => c.username],
  date: ['Show date and time', async () => new Date().toString()],
  uname: ['Show system info', async () => 'WebLinux 1.0 simulated x86_64'],
  history: ['Show previous commands', async (a, c) => (await History.find({ ownerId: c.uid }).sort({ createdAt: -1 }).limit(50)).reverse().map((h, i) => String(i + 1).padStart(4) + '  ' + h.command).join('\n')],
  ls: ['List files (-l details, -a hidden)', async (a, c) => {
    const { fl, f } = split(a); const targets = f.length ? f : ['.']; const out = [];
    for (const x of targets) {
      let items = await E(x, async () => { const n = await fsx.lookup(c.uid, P(c, x)); return n.type === 'directory' ? fsx.list(c.uid, P(c, x)) : [Object.assign(n, { name: x })]; });
      if (!fl.includes('a')) items = items.filter(i => i.name[0] !== '.');
      if (targets.length > 1) out.push(x + ':');
      out.push(fl.includes('l')
        ? items.map(n => `${permStr(n)} ${c.username} ${c.username} ${String(n.content.length).padStart(5)} ${fmtDate(n.updatedAt)} ${n.name}${n.type === 'directory' ? '/' : ''}`).join('\n')
        : items.map(n => n.name + (n.type === 'directory' ? '/' : '')).join('  '));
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
  echo: ['Print text (use > or >> to write to a file)', async a => a.join(' ')],
  rm: ['Delete files', async (a, c) => { need(a, 1, 'rm name...'); for (const x of a) await E(x, () => fsx.remove(c.uid, P(c, x), false)); return ''; }],
  cp: ['Copy a file: cp src dest', async (a, c) => { need(a, 2, 'cp src dest'); await E(a[0], () => fsx.copy(c.uid, P(c, a[0]), P(c, a[1]))); return ''; }],
  mv: ['Move or rename: mv src dest', async (a, c) => { need(a, 2, 'mv src dest'); await E(a[0], () => fsx.move(c.uid, P(c, a[0]), P(c, a[1]))); return ''; }],
  chmod: ['Change permissions: chmod 755 file', async (a, c) => {
    need(a, 2, 'chmod 755 file');
    if (!/^[0-7]{3}$/.test(a[0])) throw new FsError('invalid mode: ' + a[0]);
    for (const x of a.slice(1)) await E(x, () => fsx.chmod(c.uid, P(c, x), parseInt(a[0], 8)));
    return '';
  }],
  ps: ['List your processes', async (a, c) => procLines(await pm.listActive(c.uid))],
  top: ['Process overview (simulated)', async (a, c) => { const l = await pm.listActive(c.uid); return 'Simulated task overview. ' + l.length + ' active, ' + l.filter(p => p.state === 'RUNNING').length + ' running.\n' + procLines(l); }],
  run: ['Start a simulated program: run calculator', async (a, c) => { need(a, 1, 'run ' + pm.PROGRAMS.join('|')); const p = await pm.start(c.uid, a[0]); return 'Started ' + p.name + ' with PID ' + p.pid + ' (state NEW)'; }],
  kill: ['Stop a process: kill 1001', async (a, c) => { need(a, 1, 'kill PID'); const p = await pm.kill(c.uid, a[0]); return 'Terminated ' + p.pid + ' (' + p.name + ')'; }],
  nano: ['Open the plain text editor: nano file', async (a, c) => {
    need(a, 1, 'nano file'); const p = P(c, a[0]);
    await E(a[0], async () => { if (!(await fsx.tryLookup(c.uid, p))) await fsx.create(c.uid, p, 'file', 0o644); await fsx.read(c.uid, p); });
    c.open = '/' + p.join('/'); return 'Opening ' + a[0] + ' in the editor...';
  }]
};
module.exports = { C, CLEAR };
