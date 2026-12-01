
const { Schema, model } = require('mongoose');

const s = new Schema({
  ownerId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  pid: {
    type: Number,
    required: true
  },

  name: {
    type: String,
    required: true
  },

  state: {
    type: String,
    enum: ['NEW', 'READY', 'RUNNING', 'WAITING', 'TERMINATED'],
    default: 'NEW'
  },

  jobMode: {
    type: String,
    enum: ['FOREGROUND', 'BACKGROUND'],
    default: 'FOREGROUND'
  },

  cpuUsage: Number,
  memoryUsage: Number

}, { timestamps: true });

s.index({ ownerId: 1, pid: 1 }, { unique: true });

module.exports = model('Process', s);
