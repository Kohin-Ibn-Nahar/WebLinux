
const router = require('express').Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');

const getUserData = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  createdAt: user.createdAt,
  profile: user.profile || {}
});

// Get current user's account and profile information
router.get('/me', (req, res) => {
  res.json({
    success: true,
    data: getUserData(req.user)
  });
});

// Update email address
router.put('/me', async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string'
      ? req.body.email.trim().toLowerCase()
      : '';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid email address'
      });
    }

    if (await User.exists({ email, _id: { $ne: req.user._id } })) {
      return res.status(409).json({
        success: false,
        message: 'Email is already registered'
      });
    }

    req.user.email = email;
    await req.user.save();

    res.json({
      success: true,
      data: getUserData(req.user)
    });
  } catch (e) {
    next(e);
  }
});

// Update optional profile information
router.patch('/profile', async (req, res, next) => {
  try {
    const allowedFields = [
      'fullName',
      'age',
      'phone',
      'occupation',
      'institution',
      'location',
      'bio',
      'website'
    ];

    const profileData = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        profileData[field] = req.body[field];
      }
    }

    if (Object.keys(profileData).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No profile information provided'
      });
    }

    if (profileData.age !== undefined && profileData.age !== null && profileData.age !== '') {
      const age = Number(profileData.age);

      if (!Number.isInteger(age) || age < 1 || age > 120) {
        return res.status(400).json({
          success: false,
          message: 'Age must be a whole number between 1 and 120'
        });
      }

      profileData.age = age;
    } else if (profileData.age !== undefined) {
      profileData.age = null;
    }

    if (profileData.website) {
      try {
        const url = new URL(profileData.website);

        if (!['http:', 'https:'].includes(url.protocol)) {
          throw new Error('Invalid protocol');
        }
      } catch {
        return res.status(400).json({
          success: false,
          message: 'Enter a valid website URL starting with http:// or https://'
        });
      }
    }

    const updatedProfile = {
      ...(req.user.profile?.toObject?.() || req.user.profile || {}),
      ...profileData
    };

    req.user.profile = updatedProfile;
    await req.user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: getUserData(req.user)
    });
  } catch (e) {
    next(e);
  }
});
// Update current user's password
router.patch('/password', async (req, res, next) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (
      typeof currentPassword !== 'string' ||
      typeof newPassword !== 'string' ||
      typeof confirmPassword !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'All password fields are required'
      });
    }

    if (newPassword.length < 8 || newPassword.length > 72) {
      return res.status(400).json({
        success: false,
        message: 'New password must be 8-72 characters'
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'New passwords do not match'
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from current password'
      });
    }

    const user = await User.findById(req.user._id);

    if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({
      success: true,
      message: 'Password updated successfully'
    });
  } catch (e) {
    next(e);
  }
});
module.exports = router;
