const router = require('express').Router();
const User = require('../models/User');
router.get('/me', (req, res) => res.json({ success: true, data: { id: req.user._id, username: req.user.username, email: req.user.email, createdAt: req.user.createdAt } }));
router.put('/me', async (req, res, next) => {   // only email can be changed (username is the home folder name)
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ success: false, message: 'Enter a valid email address' });
    if (await User.exists({ email, _id: { $ne: req.user._id } })) return res.status(409).json({ success: false, message: 'Email is already registered' });
    req.user.email = email; await req.user.save();
    res.json({ success: true, data: { id: req.user._id, username: req.user.username, email } });
  } catch (e) { next(e); }
});
module.exports = router;
