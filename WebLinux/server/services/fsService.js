// The ONE virtual file system service. Terminal, File Explorer and Editor all call this.
// Every query is filtered by ownerId, so users can never see each other's files.
const File = require('../models/VirtualFile');
class FsError extends Error { constructor(m) { super(m); this.fsError = true; } }
const BITS = { r: 4, w: 2, x: 1 };
const can = (n, p) => ((n.mode >> 6) & 7 & BITS[p]) !== 0;   // owner bits (each user owns all their files)

async function lookup(uid, parts) {
  let n = await File.findOne({ ownerId: uid, parentId: null });
  for (const p of parts) {
    if (n.type !== 'directory') throw new FsError('Not a directory');
    if (!can(n, 'x')) throw new FsError('Permission denied');
    n = await File.findOne({ ownerId: uid, parentId: n._id, name: p });
    if (!n) throw new FsError('No such file or directory');
  }
  return n;
}
const tryLookup = async (uid, parts) => { try { return await lookup(uid, parts); } catch (e) { if (e.fsError) return null; throw e; } };

async function create(uid, parts, type, mode, content = '') {
  if (!parts.length) throw new FsError('File exists');
  const name = parts[parts.length - 1];
  const par = await lookup(uid, parts.slice(0, -1));
  if (par.type !== 'directory') throw new FsError('Not a directory');
  if (!can(par, 'w')) throw new FsError('Permission denied');
  if (content.length > 100000) throw new FsError('File too large');
  try { return await File.create({ ownerId: uid, parentId: par._id, name, type, mode, content }); }
  catch (e) { if (e.code === 11000) throw new FsError('File exists'); if (e.name === 'ValidationError') throw new FsError('Invalid name or content'); throw e; }
}
async function read(uid, parts) {
  const n = await lookup(uid, parts);
  if (n.type !== 'file') throw new FsError('Is a directory');
  if (!can(n, 'r')) throw new FsError('Permission denied');
  return n;
}
async function write(uid, parts, text, append = false) {
  const n = await tryLookup(uid, parts);
  if (!n) return create(uid, parts, 'file', 0o644, text);
  if (n.type !== 'file') throw new FsError('Is a directory');
  if (!can(n, 'w')) throw new FsError('Permission denied');
  const next = append ? n.content + text : text;
  if (next.length > 100000) throw new FsError('File too large');
  n.content = next; await n.save(); return n;
}
async function list(uid, parts) {
  const d = await lookup(uid, parts);
  if (d.type !== 'directory') throw new FsError('Not a directory');
  if (!can(d, 'r')) throw new FsError('Permission denied');
  return File.find({ ownerId: uid, parentId: d._id }).sort({ type: 1, name: 1 });
}
async function remove(uid, parts, wantDir) {
  if (!parts.length) throw new FsError('Permission denied');
  const n = await lookup(uid, parts);
  if (wantDir) {
    if (n.type !== 'directory') throw new FsError('Not a directory');
    if (await File.exists({ ownerId: uid, parentId: n._id })) throw new FsError('Directory not empty');
  } else if (n.type === 'directory') throw new FsError('Is a directory (use rmdir)');
  const par = await lookup(uid, parts.slice(0, -1));
  if (!can(par, 'w')) throw new FsError('Permission denied');
  await n.deleteOne();
}
async function move(uid, sp, dp) {
  if (!sp.length) throw new FsError('Permission denied');
  const n = await lookup(uid, sp);
  const ex = await tryLookup(uid, dp);
  if (ex && ex.type === 'directory') dp = dp.concat(sp[sp.length - 1]);
  if (dp.join('/') === sp.join('/')) return n;
  if (n.type === 'directory' && (dp.join('/') + '/').startsWith(sp.join('/') + '/')) throw new FsError('Cannot move a directory into itself');
  const sPar = await lookup(uid, sp.slice(0, -1)), dPar = await lookup(uid, dp.slice(0, -1));
  if (dPar.type !== 'directory') throw new FsError('Not a directory');
  if (!can(sPar, 'w') || !can(dPar, 'w')) throw new FsError('Permission denied');
  const old = await File.findOne({ ownerId: uid, parentId: dPar._id, name: dp[dp.length - 1] });
  if (old) { if (old.type === 'directory') throw new FsError('Destination is a directory'); await old.deleteOne(); }
  n.parentId = dPar._id; n.name = dp[dp.length - 1]; await n.save(); return n;
}
async function copy(uid, sp, dp) {
  const s = await read(uid, sp);
  const ex = await tryLookup(uid, dp);
  if (ex && ex.type === 'directory') dp = dp.concat(sp[sp.length - 1]);
  return write(uid, dp, s.content);
}
async function chmod(uid, parts, mode) {
  const n = await lookup(uid, parts);
  if (!parts.length) throw new FsError('Permission denied');
  n.mode = mode; await n.save(); return n;
}
async function pathOf(node) {            // derive the path from parent links (never stored, so it can't go stale)
  const parts = []; let n = node;
  while (n && n.parentId) { parts.unshift(n.name); n = await File.findById(n.parentId); }
  return parts;
}
async function byId(uid, id) {           // ownership enforced here
  if (!/^[a-f\d]{24}$/i.test(String(id))) throw new FsError('Invalid id');
  const n = await File.findOne({ _id: id, ownerId: uid });
  if (!n) throw new FsError('No such file or directory');
  return n;
}
async function initUserFs(uid, username) {
  const root = await File.create({ ownerId: uid, parentId: null, name: '', type: 'directory', mode: 0o755 });
  let cur = root;
  const mkd = async (par, name) => File.create({ ownerId: uid, parentId: par._id, name, type: 'directory', mode: 0o755 });
  const home = await mkd(root, 'home'); const me = await mkd(home, username);
  for (const d of ['Documents', 'Downloads', 'Desktop']) await mkd(me, d);
  await mkd(root, 'tmp');
  await File.create({ ownerId: uid, parentId: me._id, name: 'welcome.txt', type: 'file', mode: 0o644, content: 'Welcome to WebLinux!\nTry: ls -l, mkdir demo, nano notes.txt\n' });
}
module.exports = { FsError, can, lookup, tryLookup, create, read, write, list, remove, move, copy, chmod, pathOf, byId, initUserFs };
