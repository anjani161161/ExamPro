const express = require('express');

const { requireRole } = require('../middleware/roleMiddleware');
const { verifyToken } = require('../middleware/verifyToken');
const { getUsers, getProfile, updateProfile } = require('../controllers/usersController');

const router = express.Router();

// Admin-only list users
router.get('/', verifyToken, requireRole('admin'), getUsers);

// Profile for authenticated user
router.get('/me', verifyToken, getProfile);
router.patch('/me', verifyToken, updateProfile);

module.exports = router;

