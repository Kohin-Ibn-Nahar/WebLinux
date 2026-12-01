
// Simulated processes: only database rows. Nothing is ever started on the server.
const Process = require('../models/Process');
const { FsError } = require('../services/fsService');

const PROGRAMS = ['calculator', 'clock', 'notes'];
exports.PROGRAMS = PROGRAMS;

exports.listActive = uid =>
  Process.find({
    ownerId: uid,
    state: { $ne: 'TERMINATED' }
  }).sort({ pid: 1 });

exports.listAll = uid =>
  Process.find({ ownerId: uid }).sort({ pid: -1 });

exports.start = async (uid, name) => {
  if (!PROGRAMS.includes(name)) {
    throw new FsError(
      'unknown program "' + name + '". Try: ' + PROGRAMS.join(', ')
    );
  }

  const last = await Process.findOne({ ownerId: uid }).sort({ pid: -1 });

  const p = await Process.create({
    ownerId: uid,
    pid: Math.max(1000, last ? last.pid : 0) + 1,
    name,
    cpuUsage: +(Math.random() * 9 + 1).toFixed(1),
    memoryUsage: Math.floor(Math.random() * 40 + 8)
  });

  // NEW -> READY -> RUNNING, only if it was not killed in between
  [['READY', 500], ['RUNNING', 1100]].forEach(([state, ms]) =>
    setTimeout(() =>
      Process.updateOne(
        { _id: p._id, state: { $ne: 'TERMINATED' } },
        { state }
      ).catch(() => {}),
      ms
    )
  );

  return p;
};

exports.kill = async (uid, pid) => {
  if (!/^\d+$/.test(String(pid))) {
    throw new FsError('(' + pid + ') - No such process');
  }

  const p = await Process.findOneAndUpdate(
    {
      ownerId: uid,
      pid: Number(pid),
      state: { $ne: 'TERMINATED' }
    },
    { state: 'TERMINATED' },
    { new: true }
  );

  if (!p) {
    throw new FsError('(' + pid + ') - No such process');
  }

  return p;
};

// Stop every active process with an exact name.
exports.killAll = async (uid, name) => {
  if (!name || !String(name).trim()) {
    throw new FsError('missing process name');
  }

  const processes = await Process.find({
    ownerId: uid,
    name: String(name),
    state: { $ne: 'TERMINATED' }
  });

  if (!processes.length) {
    throw new FsError('no process found with name: ' + name);
  }

  await Process.updateMany(
    {
      ownerId: uid,
      _id: { $in: processes.map(p => p._id) },
      state: { $ne: 'TERMINATED' }
    },
    { state: 'TERMINATED' }
  );

  return processes;
};

// Stop active processes whose names contain the given text.
// Uses literal text matching, not user-supplied regular expressions.
exports.killPattern = async (uid, pattern) => {
  const search = String(pattern || '').trim().toLowerCase();

  if (!search) {
    throw new FsError('missing process pattern');
  }

  const active = await exports.listActive(uid);
  const matches = active.filter(p =>
    p.name.toLowerCase().includes(search)
  );

  if (!matches.length) {
    throw new FsError('no process matched: ' + pattern);
  }

  await Process.updateMany(
    {
      ownerId: uid,
      _id: { $in: matches.map(p => p._id) },
      state: { $ne: 'TERMINATED' }
    },
    { state: 'TERMINATED' }
  );

  return matches;
};

// Find active processes whose names contain the given text.
exports.findPattern = async (uid, pattern) => {
  const search = String(pattern || '').trim().toLowerCase();

  if (!search) {
    throw new FsError('missing process pattern');
  }

  const active = await exports.listActive(uid);

  return active.filter(p =>
    p.name.toLowerCase().includes(search)
  );
};


// Change an active process between foreground and background modes.
const setJobMode = async (uid, pid, mode) => {
  if (!/^\d+$/.test(String(pid))) {
    throw new FsError('(' + pid + ') - No such process');
  }

  const p = await Process.findOneAndUpdate(
    {
      ownerId: uid,
      pid: Number(pid),
      state: { $ne: 'TERMINATED' }
    },
    { jobMode: mode },
    { new: true }
  );

  if (!p) {
    throw new FsError('(' + pid + ') - No such process');
  }

  return p;
};

// Move a process to background mode.
exports.background = (uid, pid) =>
  setJobMode(uid, pid, 'BACKGROUND');

// Bring a process to foreground mode.
exports.foreground = (uid, pid) =>
  setJobMode(uid, pid, 'FOREGROUND');

exports.seed = uid =>
  Process.create({
    ownerId: uid,
    pid: 1000,
    name: 'shell',
    state: 'RUNNING',
    cpuUsage: 0.3,
    memoryUsage: 4
  });
