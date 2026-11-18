// Simulated processes: only database rows. Nothing is ever started on the server.
const Process = require('../models/Process');
const { FsError } = require('../services/fsService');
const PROGRAMS = ['calculator', 'clock', 'notes'];
exports.PROGRAMS = PROGRAMS;
exports.listActive = uid => Process.find({ ownerId: uid, state: { $ne: 'TERMINATED' } }).sort({ pid: 1 });
exports.listAll = uid => Process.find({ ownerId: uid }).sort({ pid: -1 });
exports.start = async (uid, name) => {
  if (!PROGRAMS.includes(name)) throw new FsError('unknown program "' + name + '". Try: ' + PROGRAMS.join(', '));
  const last = await Process.findOne({ ownerId: uid }).sort({ pid: -1 });
  const p = await Process.create({ ownerId: uid, pid: Math.max(1000, last ? last.pid : 0) + 1, name,
    cpuUsage: +(Math.random() * 9 + 1).toFixed(1), memoryUsage: Math.floor(Math.random() * 40 + 8) });
  // NEW -> READY -> RUNNING, only if it was not killed in between
  [['READY', 500], ['RUNNING', 1100]].forEach(([state, ms]) => setTimeout(() =>
    Process.updateOne({ _id: p._id, state: { $ne: 'TERMINATED' } }, { state }).catch(() => {}), ms));
  return p;
};
exports.kill = async (uid, pid) => {
  if (!/^\d+$/.test(String(pid))) throw new FsError('(' + pid + ') - No such process');
  const p = await Process.findOneAndUpdate({ ownerId: uid, pid: Number(pid), state: { $ne: 'TERMINATED' } }, { state: 'TERMINATED' }, { new: true });
  if (!p) throw new FsError('(' + pid + ') - No such process');
  return p;
};
exports.seed = uid => Process.create({ ownerId: uid, pid: 1000, name: 'shell', state: 'RUNNING', cpuUsage: 0.3, memoryUsage: 4 });
