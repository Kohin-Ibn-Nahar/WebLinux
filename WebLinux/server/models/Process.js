const { Schema, model } = require('mongoose');
const s = new Schema({
  ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  pid: { type: Number, required: true },
  name: { type: String, required: true },
  state: { type: String, enum: ['NEW', 'READY', 'RUNNING', 'WAITING', 'TERMINATED'], default: 'NEW' },
  cpuUsage: Number, memoryUsage: Number   // simulated values
}, { timestamps: true });
s.index({ ownerId: 1, pid: 1 }, { unique: true }); // PID unique per user environment
module.exports = model('Process', s);
