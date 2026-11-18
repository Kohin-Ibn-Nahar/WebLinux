const { Schema, model } = require('mongoose');
module.exports = model('CommandHistory', new Schema({
  ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  command: { type: String, maxlength: 500 },
  output: { type: String, maxlength: 5000 },
  status: { type: String, enum: ['success', 'error'] }
}, { timestamps: { createdAt: true, updatedAt: false } }));
