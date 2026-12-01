
// The ONE virtual file system service. Terminal, File Explorer and Editor all call this.
// Every query is filtered by ownerId, so users can never see each other's files.
const File = require('../models/VirtualFile');

class FsError extends Error {
  constructor(m) {
    super(m);
    this.fsError = true;
  }
}

const BITS = { r: 4, w: 2, x: 1 };

const can = (n, p) =>
  ((n.mode >> 6) & 7 & BITS[p]) !== 0;

async function lookup(uid, parts) {
  let n = await File.findOne({ ownerId: uid, parentId: null });

  if (!n) throw new FsError('File system not initialized');

  for (const p of parts) {
    if (n.type !== 'directory') {
      throw new FsError('Not a directory');
    }

    if (!can(n, 'x')) {
      throw new FsError('Permission denied');
    }

    n = await File.findOne({
      ownerId: uid,
      parentId: n._id,
      name: p
    });

    if (!n) throw new FsError('No such file or directory');
  }

  return n;
}

const tryLookup = async (uid, parts) => {
  try {
    return await lookup(uid, parts);
  } catch (e) {
    if (e.fsError) return null;
    throw e;
  }
};

async function create(uid, parts, type, mode, content = '') {
  if (!parts.length) throw new FsError('File exists');

  const name = parts[parts.length - 1];
  const par = await lookup(uid, parts.slice(0, -1));

  if (par.type !== 'directory') throw new FsError('Not a directory');
  if (!can(par, 'w')) throw new FsError('Permission denied');
  if (content.length > 100000) throw new FsError('File too large');

  try {
    return await File.create({
      ownerId: uid,
      parentId: par._id,
      name,
      type,
      mode,
      content
    });
  } catch (e) {
    if (e.code === 11000) throw new FsError('File exists');
    if (e.name === 'ValidationError') {
      throw new FsError('Invalid name or content');
    }
    throw e;
  }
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

  if (next.length > 100000) {
    throw new FsError('File too large');
  }

  n.content = next;
  await n.save();

  return n;
}

async function list(uid, parts) {
  const d = await lookup(uid, parts);

  if (d.type !== 'directory') throw new FsError('Not a directory');
  if (!can(d, 'r')) throw new FsError('Permission denied');

  return File.find({
    ownerId: uid,
    parentId: d._id
  }).sort({ type: 1, name: 1 });
}

// Recursively collect directory contents.
// All records remain restricted to the current user's virtual filesystem.
async function listTree(uid, parts) {
  const root = await lookup(uid, parts);

  if (root.type !== 'directory') {
    throw new FsError('Not a directory');
  }

  if (!can(root, 'r')) {
    throw new FsError('Permission denied');
  }

  const result = [];

  async function walk(directory, relativeParts) {
    if (!can(directory, 'r')) {
      throw new FsError('Permission denied');
    }

    const children = await File.find({
      ownerId: uid,
      parentId: directory._id
    }).sort({ type: 1, name: 1 });

    for (const child of children) {
      const childParts = relativeParts.concat(child.name);

      result.push({
        node: child,
        parts: childParts
      });

      if (child.type === 'directory') {
        if (!can(child, 'x')) {
          throw new FsError('Permission denied');
        }

        await walk(child, childParts);
      }
    }
  }

  await walk(root, []);

  return result;
}

// Recursively delete a directory and all its descendants.
async function removeRecursive(uid, parts) {
  if (!parts.length) {
    throw new FsError('Permission denied');
  }

  const root = await lookup(uid, parts);

  if (root.type !== 'directory') {
    throw new FsError('Not a directory');
  }

  const parent = await lookup(uid, parts.slice(0, -1));

  if (!can(parent, 'w')) {
    throw new FsError('Permission denied');
  }

  const descendants = await listTree(uid, parts);

  // Delete deepest descendants first.
  const ids = descendants
    .slice()
    .reverse()
    .map(item => item.node._id);

  if (ids.length) {
    await File.deleteMany({
      ownerId: uid,
      _id: { $in: ids }
    });
  }

  await File.deleteOne({
    ownerId: uid,
    _id: root._id
  });
}


// Copy a complete directory tree into the virtual filesystem.
async function copyRecursive(uid, sourceParts, destinationParts) {
  if (!sourceParts.length || !destinationParts.length) {
    throw new FsError('Permission denied');
  }

  const source = await lookup(uid, sourceParts);

  if (source.type !== 'directory') {
    throw new FsError('Not a directory');
  }

  // Collect and validate the entire source tree before creating anything.
  const descendants = await listTree(uid, sourceParts);

  const existing = await tryLookup(uid, destinationParts);

  if (existing) {
    if (existing.type === 'directory') {
      destinationParts = destinationParts.concat(
        sourceParts[sourceParts.length - 1]
      );
    } else {
      throw new FsError('Destination already exists');
    }
  }

  // Prevent copying a directory into itself or one of its descendants.
  const sourcePath = sourceParts.join('/');
  const destinationPath = destinationParts.join('/');

  if (
    destinationPath === sourcePath ||
    destinationPath.startsWith(sourcePath + '/')
  ) {
    throw new FsError('Cannot copy a directory into itself');
  }

  const destinationParent = await lookup(
    uid,
    destinationParts.slice(0, -1)
  );

  if (destinationParent.type !== 'directory') {
    throw new FsError('Not a directory');
  }

  if (!can(destinationParent, 'w')) {
    throw new FsError('Permission denied');
  }

  const createdIds = [];
  let destinationRoot = null;

  try {
    destinationRoot = await create(
      uid,
      destinationParts,
      'directory',
      source.mode
    );

    createdIds.push(destinationRoot._id);

    const directoryMap = new Map();
    directoryMap.set('', destinationRoot);

    for (const item of descendants) {
      // listTree already returns paths relative to the source directory.
      const relative = item.parts;
      const parentKey = relative.slice(0, -1).join('/');
      const parent = directoryMap.get(parentKey);

      if (!parent) {
        throw new FsError('Invalid directory structure');
      }

      const node = item.node;

      const copied = await File.create({
        ownerId: uid,
        parentId: parent._id,
        name: node.name,
        type: node.type,
        mode: node.mode,
        content: node.type === 'file' ? node.content : ''
      });

      createdIds.push(copied._id);

      if (node.type === 'directory') {
        directoryMap.set(relative.join('/'), copied);
      }
    }

    return destinationRoot;

  } catch (e) {
    // Roll back every record created by this copy operation.
    if (createdIds.length) {
      await File.deleteMany({
        ownerId: uid,
        _id: { $in: createdIds }
      }).catch(() => {});
    }

    throw e;
  }
}

async function remove(uid, parts, wantDir) {
  if (!parts.length) throw new FsError('Permission denied');

  const n = await lookup(uid, parts);

  if (wantDir) {
    if (n.type !== 'directory') {
      throw new FsError('Not a directory');
    }

    if (await File.exists({
      ownerId: uid,
      parentId: n._id
    })) {
      throw new FsError('Directory not empty');
    }
  } else if (n.type === 'directory') {
    throw new FsError('Is a directory (use rmdir)');
  }

  const par = await lookup(uid, parts.slice(0, -1));

  if (!can(par, 'w')) {
    throw new FsError('Permission denied');
  }

  await n.deleteOne();
}

async function move(uid, sp, dp) {
  if (!sp.length) throw new FsError('Permission denied');

  const n = await lookup(uid, sp);
  const ex = await tryLookup(uid, dp);

  if (ex && ex.type === 'directory') {
    dp = dp.concat(sp[sp.length - 1]);
  }

  if (dp.join('/') === sp.join('/')) return n;

  if (
    n.type === 'directory' &&
    (dp.join('/') + '/').startsWith(sp.join('/') + '/')
  ) {
    throw new FsError('Cannot move a directory into itself');
  }

  const sPar = await lookup(uid, sp.slice(0, -1));
  const dPar = await lookup(uid, dp.slice(0, -1));

  if (dPar.type !== 'directory') {
    throw new FsError('Not a directory');
  }

  if (!can(sPar, 'w') || !can(dPar, 'w')) {
    throw new FsError('Permission denied');
  }

  const old = await File.findOne({
    ownerId: uid,
    parentId: dPar._id,
    name: dp[dp.length - 1]
  });

  if (old) {
    if (old.type === 'directory') {
      throw new FsError('Destination is a directory');
    }

    await old.deleteOne();
  }

  n.parentId = dPar._id;
  n.name = dp[dp.length - 1];

  await n.save();

  return n;
}

async function copy(uid, sp, dp) {
  const s = await read(uid, sp);
  const ex = await tryLookup(uid, dp);

  if (ex && ex.type === 'directory') {
    dp = dp.concat(sp[sp.length - 1]);
  }

  return write(uid, dp, s.content);
}

async function chmod(uid, parts, mode) {
  const n = await lookup(uid, parts);

  if (!parts.length) throw new FsError('Permission denied');

  n.mode = mode;
  await n.save();

  return n;
}

async function pathOf(node) {
  const parts = [];
  let n = node;

  while (n && n.parentId) {
    parts.unshift(n.name);
    n = await File.findById(n.parentId);
  }

  return parts;
}

async function byId(uid, id) {
  if (!/^[a-f\d]{24}$/i.test(String(id))) {
    throw new FsError('Invalid id');
  }

  const n = await File.findOne({
    _id: id,
    ownerId: uid
  });

  if (!n) throw new FsError('No such file or directory');

  return n;
}

async function initUserFs(uid, username) {
  const root = await File.create({
    ownerId: uid,
    parentId: null,
    name: '',
    type: 'directory',
    mode: 0o755
  });

  const mkd = async (par, name) =>
    File.create({
      ownerId: uid,
      parentId: par._id,
      name,
      type: 'directory',
      mode: 0o755
    });

  const home = await mkd(root, 'home');
  const me = await mkd(home, username);

  for (const d of ['Documents', 'Downloads', 'Desktop']) {
    await mkd(me, d);
  }

  await mkd(root, 'tmp');

  await File.create({
    ownerId: uid,
    parentId: me._id,
    name: 'welcome.txt',
    type: 'file',
    mode: 0o644,
    content: 'Welcome to WebLinux!\nTry: ls -l, mkdir demo, nano notes.txt\n'
  });
}

module.exports = {
  FsError,
  can,
  lookup,
  tryLookup,
  create,
  read,
  write,
  list,
  listTree,
  removeRecursive,
  copyRecursive,
  remove,
  move,
  copy,
  chmod,
  pathOf,
  byId,
  initUserFs
};
