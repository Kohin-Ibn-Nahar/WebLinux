
const { Schema, model } = require('mongoose');

const ProfileSchema = new Schema({
  fullName: {
    type: String,
    trim: true,
    maxlength: 80,
    default: ''
  },
  age: {
    type: Number,
    min: 1,
    max: 120,
    default: null
  },
  phone: {
    type: String,
    trim: true,
    maxlength: 25,
    default: ''
  },
  occupation: {
    type: String,
    trim: true,
    maxlength: 80,
    default: ''
  },
  institution: {
    type: String,
    trim: true,
    maxlength: 120,
    default: ''
  },
  location: {
    type: String,
    trim: true,
    maxlength: 100,
    default: ''
  },
  bio: {
    type: String,
    trim: true,
    maxlength: 500,
    default: ''
  },
  website: {
    type: String,
    trim: true,
    maxlength: 200,
    default: ''
  }
}, { _id: false });

module.exports = model('User', new Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  passwordHash: {
    type: String,
    required: true
  },
  cwd: {
    type: String,
    default: '/'
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  isBlocked: {
    type: Boolean,
    default: false
  },
  profile: {
    type: ProfileSchema,
    default: () => ({})
  }
}, { timestamps: true }));
