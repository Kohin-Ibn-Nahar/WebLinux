
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const User = require('../models/User');
const fsx = require('../services/fsService');
const pm = require('../os-engine/processManager');
const { requireAuth } = require('../middleware/auth');

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, message: { success: false, message: 'Too many attempts. Try again later.' } });
const cookieOpts = () => ({ httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', maxAge: 7 * 24 * 3600 * 1000 });

const BLOCKED_MESSAGE =
  'Your account has been restricted by the WebLinux Administrator. Please contact the administration team for further assistance.';

const pub = u => ({
  id: u._id,
  username: u.username,
  email: u.email,
  role: u.role || 'user',
  createdAt: u.createdAt
});

const str = v => typeof v === 'string' ? v.trim() : '';

router.post('/register', limiter, async (req, res, next) => {
  try {
    const username = str(req.body.username).toLowerCase(), email = str(req.body.email).toLowerCase();
    const { password, confirmPassword } = req.body;
    const errors = [];

    if (!/^[a-z][a-z0-9_]{2,19}$/.test(username)) errors.push('Username must be 3-20 characters: lowercase letters, digits, underscore, starting with a letter');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 100) errors.push('Enter a valid email address');
    if (typeof password !== 'string' || password.length < 8 || password.length > 72) errors.push('Password must be 8-72 characters');
    if (password !== confirmPassword) errors.push('Passwords do not match');

    if (errors.length) return res.status(400).json({ success: false, message: errors[0], errors });
    if (await User.exists({ email })) return res.status(409).json({ success: false, message: 'Email is already registered' });
    if (await User.exists({ username })) return res.status(409).json({ success: false, message: 'Username is already taken' });

    const user = await User.create({ username, email, passwordHash: await bcrypt.hash(password, 10), cwd: '/home/' + username });
    await fsx.initUserFs(user._id, username);
    await pm.seed(user._id);

    res.status(201).json({ success: true, message: 'Account created. Please log in.', data: pub(user) });
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ success: false, message: 'Username or email already exists' });
    next(e);
  }
});

router.post('/login', limiter, async (req, res, next) => {
  try {
    const email = str(req.body.email).toLowerCase(), password = req.body.password;
    const user = typeof password === 'string' && await User.findOne({ email });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (user.isBlocked === true) {
      return res.status(403).json({
        success: false,
        message: BLOCKED_MESSAGE
      });
    }

    res.cookie('token', jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' }), cookieOpts());
    res.json({ success: true, data: pub(user) });
  } catch (e) {
    next(e);
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie('token', { ...cookieOpts(), maxAge: undefined });
  res.json({ success: true });
});

router.get('/me', requireAuth, (req, res) => res.json({ success: true, data: { ...pub(req.user), cwd: req.user.cwd } }));

module.exports = router;
