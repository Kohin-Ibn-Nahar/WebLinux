const router = require('express').Router();
const pm = require('../os-engine/processManager');
router.get('/', async (req, res, next) => { try { res.json({ success: true, data: await pm.listAll(req.user._id) }); } catch (e) { next(e); } });
router.post('/', async (req, res, next) => { try { res.status(201).json({ success: true, data: await pm.start(req.user._id, req.body.name) }); } catch (e) { next(e); } });
router.delete('/:pid', async (req, res, next) => { try { res.json({ success: true, data: await pm.kill(req.user._id, req.params.pid) }); } catch (e) { next(e); } });
module.exports = router;
