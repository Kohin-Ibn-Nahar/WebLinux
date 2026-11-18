const { Schema, model } = require('mongoose');
module.exports = model('User', new Schema({
  username: { type: String, required: true, unique: true, lowercase: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  cwd: { type: String, default: '/' }
}, { timestamps: true }));
