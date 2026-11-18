const { Schema, model } = require('mongoose');
const s = new Schema({
  ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  parentId: { type: Schema.Types.ObjectId, ref: 'VirtualFile', default: null },
  name: { type: String, default: '', maxlength: 100 },
  type: { type: String, enum: ['file', 'directory'], required: true },
  content: { type: String, default: '', maxlength: 100000 },
  mode: { type: Number, default: 0o644, min: 0, max: 0o777 }  // octal permission bits, e.g. 0o755
}, { timestamps: true });
// no duplicate names inside one folder of one user
s.index({ ownerId: 1, parentId: 1, name: 1 }, { unique: true });
module.exports = model('VirtualFile', s);
