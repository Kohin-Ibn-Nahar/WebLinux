const jwt = require('jsonwebtoken');
const User = require('../models/User');
exports.requireAuth = async (req, res, next) => {
  try {
    const token = req.cookies && req.cookies.token;
    if (!token) return res.status(401).json({ success: false, message: 'Not authenticated' });
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(id).select('-passwordHash');
    if (!user) return res.status(401).json({ success: false, message: 'Not authenticated' });
    req.user = user; next();
  } catch (e) { res.status(401).json({ success: false, message: 'Not authenticated' }); }
};
// CSRF defence: cookie auth + custom header that cross-site forms cannot send
exports.csrfHeader = (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  if (req.get('x-requested-with') !== 'weblinux') return res.status(403).json({ success: false, message: 'Missing X-Requested-With header' });
  next();
};
exports.errorHandler = (err, req, res, next) => {
  if (err.fsError) return res.status(400).json({ success: false, message: err.message });
  console.error(err);
  res.status(500).json({ success: false, message: 'Internal server error' });
};
