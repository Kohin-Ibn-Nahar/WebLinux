const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const { execute } = require('../os-engine/commandExecutor');
const History = require('../models/CommandHistory');
router.use(rateLimit({ windowMs: 60 * 1000, limit: 120 }));
router.post('/execute', async (req, res, next) => {
  try {
    const { command } = req.body;
    if (typeof command !== 'string' || command.length > 500) return res.status(400).json({ success: false, message: 'Command must be text up to 500 characters' });
    res.json({ success: true, data: await execute(req.user, command) });
  } catch (e) { next(e); }
});
router.get('/history', async (req, res, next) => {
  try {
    const items = await History.find({ ownerId: req.user._id }).sort({ createdAt: -1 }).limit(200).select('command status createdAt output');
    res.json({ success: true, data: items });
  } catch (e) { next(e); }
});
module.exports = router;
