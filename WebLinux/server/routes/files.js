// REST API for the File Explorer and Editor. Uses the same fsService as the terminal.
const router = require('express').Router();
const fsx = require('../services/fsService');
const { resolve, fromString } = require('../os-engine/pathResolver');
const { FsError } = fsx;
const BIN = /\.(png|jpe?g|gif|zip|gz|exe|bin|pdf|mp3|mp4|docx?|xlsx?)$/i;
const okName = n => typeof n === 'string' && n.length > 0 && n.length <= 100 && !/[\/\\]/.test(n) && n !== '.' && n !== '..';
const dto = (n, withContent) => ({ id: n._id, name: n.name, type: n.type, mode: n.mode.toString(8), size: n.content.length, updatedAt: n.updatedAt, createdAt: n.createdAt, ...(withContent ? { content: n.content } : {}) });
const absParts = (user, p) => resolve([], typeof p === 'string' ? p : '', user.username);  // "/" or "~" based, never relative to server disk
const wrap = fn => (req, res, next) => fn(req, res).catch(next);

router.get('/', wrap(async (req, res) => {
  const parts = absParts(req.user, req.query.path || '~');
  const items = await fsx.list(req.user._id, parts);
  res.json({ success: true, data: { path: '/' + parts.join('/'), entries: items.map(n => dto(n)) } });
}));
router.post('/', wrap(async (req, res) => {          // { path, type: 'file'|'directory', content? }
  const { path, type, content } = req.body;
  if (!['file', 'directory'].includes(type)) throw new FsError('type must be file or directory');
  const parts = absParts(req.user, path);
  if (!okName(parts[parts.length - 1])) throw new FsError('Invalid name');
  const n = await fsx.create(req.user._id, parts, type, type === 'directory' ? 0o755 : 0o644, typeof content === 'string' ? content : '');
  res.status(201).json({ success: true, data: dto(n) });
}));
router.post('/move', wrap(async (req, res) => {
  const n = await fsx.move(req.user._id, absParts(req.user, req.body.from), absParts(req.user, req.body.to));
  res.json({ success: true, data: dto(n) });
}));
router.post('/copy', wrap(async (req, res) => {
  const n = await fsx.copy(req.user._id, absParts(req.user, req.body.from), absParts(req.user, req.body.to));
  res.json({ success: true, data: dto(n) });
}));
router.get('/:id', wrap(async (req, res) => {       // open a file in the editor
  const n = await fsx.byId(req.user._id, req.params.id);
  if (n.type === 'file' && BIN.test(n.name)) throw new FsError('Binary files cannot be opened in the text editor');
  const parts = await fsx.pathOf(n);
  if (n.type === 'file') await fsx.read(req.user._id, parts);   // enforces r permission along the path
  res.json({ success: true, data: { ...dto(n, n.type === 'file'), path: '/' + parts.join('/') } });
}));
router.put('/:id', wrap(async (req, res) => {       // save from the editor
  if (typeof req.body.content !== 'string') throw new FsError('content must be text');
  const n = await fsx.byId(req.user._id, req.params.id);
  const saved = await fsx.write(req.user._id, await fsx.pathOf(n), req.body.content);
  res.json({ success: true, data: dto(saved) });
}));
router.patch('/:id/rename', wrap(async (req, res) => {
  if (!okName(req.body.name)) throw new FsError('Invalid name');
  const n = await fsx.byId(req.user._id, req.params.id);
  const parts = await fsx.pathOf(n);
  const moved = await fsx.move(req.user._id, parts, parts.slice(0, -1).concat(req.body.name));
  res.json({ success: true, data: dto(moved) });
}));
router.patch('/:id/permissions', wrap(async (req, res) => {
  if (!/^[0-7]{3}$/.test(String(req.body.mode))) throw new FsError('mode must be 3 octal digits, e.g. 755');
  const n = await fsx.byId(req.user._id, req.params.id);
  res.json({ success: true, data: dto(await fsx.chmod(req.user._id, await fsx.pathOf(n), parseInt(req.body.mode, 8))) });
}));
router.delete('/:id', wrap(async (req, res) => {
  const n = await fsx.byId(req.user._id, req.params.id);
  await fsx.remove(req.user._id, await fsx.pathOf(n), n.type === 'directory');   // directories must be empty
  res.json({ success: true });
}));
module.exports = router;
