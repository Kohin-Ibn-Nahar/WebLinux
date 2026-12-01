
const router = require('express').Router();
const mongoose = require('mongoose');

const User = require('../models/User');
const VirtualFile = require('../models/VirtualFile');
const Process = require('../models/Process');
const CommandHistory = require('../models/CommandHistory');

const { requireAuth, requireAdmin } = require('../middleware/auth');

// Protect all admin routes
router.use(requireAuth, requireAdmin);

// Validate user ID
const validUserId = id => mongoose.Types.ObjectId.isValid(id);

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
      .select('username email role createdAt isBlocked')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: users
    });
  } catch (e) {
    next(e);
  }
});

// Block or unblock a regular user
router.patch('/users/:id/block', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isBlocked } = req.body;

    if (!validUserId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      });
    }

    if (typeof isBlocked !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isBlocked must be true or false'
      });
    }

    if (id === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You cannot block or unblock your own account'
      });
    }

    const user = await User.findOneAndUpdate(
      { _id: id, role: 'user' },
      { $set: { isBlocked } },
      { new: true, runValidators: true }
    ).select('username email role isBlocked');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found or action not allowed'
      });
    }

    res.json({
      success: true,
      message: isBlocked
        ? 'User blocked successfully'
        : 'User unblocked successfully',
      data: user
    });
  } catch (e) {
    next(e);
  }
});

// Permanently delete a regular user's account and related data
router.delete('/users/:id', async (req, res, next) => {
  let session;

  try {
    const { id } = req.params;

    if (!validUserId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      });
    }

    if (id === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You cannot delete your own account'
      });
    }

    const user = await User.findOne({
      _id: id,
      role: 'user'
    }).select('_id username');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found or deletion not allowed'
      });
    }

    session = await mongoose.startSession();

    await session.withTransaction(async () => {
      await VirtualFile.deleteMany(
        { ownerId: user._id },
        { session }
      );

      await Process.deleteMany(
        { ownerId: user._id },
        { session }
      );

      await CommandHistory.deleteMany(
        { ownerId: user._id },
        { session }
      );

      const result = await User.deleteOne(
        { _id: user._id, role: 'user' },
        { session }
      );

      if (result.deletedCount !== 1) {
        throw new Error('User deletion failed');
      }
    });

    res.json({
      success: true,
      message: 'User account and all associated data deleted successfully'
    });
  } catch (e) {
    next(e);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
});

module.exports = router;
