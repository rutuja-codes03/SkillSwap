const express = require('express');
const router = express.Router();
const { getSessions, scheduleSession, completeSession } = require('../controllers/sessionController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getSessions);
router.put('/:id/schedule', protect, scheduleSession);
router.put('/:id/complete', protect, completeSession);

module.exports = router;
