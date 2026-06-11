const express = require('express');

const { verifyToken } = require('../middleware/verifyToken');
const { getProfile, updateProfile } = require('../controllers/usersController');

const router = express.Router();

router.get('/', verifyToken, getProfile);
router.patch('/', verifyToken, updateProfile);

module.exports = router;

