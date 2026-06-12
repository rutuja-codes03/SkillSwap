const express = require('express');
const router = express.Router();
const { getMatches, getUserById, updateProfile, getAllUsers, toggleUser } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { isAdmin } = require('../middleware/roleMiddleware');

router.get('/matches', protect, getMatches);
router.get('/', protect, isAdmin, getAllUsers);
router.put('/profile', protect, updateProfile);
router.get('/:id', getUserById);
router.put('/:id/toggle', protect, isAdmin, toggleUser);

module.exports = router;
