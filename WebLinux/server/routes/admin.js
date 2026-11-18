
const router = require('express').Router();
const User = require('../models/User');
const { requireAuth, requireAdmin } = require('../middleware/auth');

// Protect all admin routes
router.use(requireAuth, requireAdmin);

// Admin dashboard statistics
router.get('/stats', async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();

    const totalAdmins = await User.countDocuments({
      role: 'admin'
    });

    res.json({
      success: true,
      data: {
        totalUsers,
        totalAdmins,
        totalRegularUsers: totalUsers - totalAdmins
      }
    });
  } catch (e) {
    next(e);
  }
});

// Get all registered users
router.get('/users', async (req, res, next) => {
  try {
    const users = await User.find()
      .select('username email role createdAt')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: users
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
