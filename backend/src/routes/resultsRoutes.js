const express = require('express');

const { verifyToken } = require('../middleware/verifyToken');
const { requireRole } = require('../middleware/roleMiddleware');

const { getMyResults, getMyResultForExam, getLeaderboard } = require('../controllers/resultsController');

const router = express.Router();

router.get('/me', verifyToken, requireRole('student', 'teacher', 'admin'), getMyResults);
router.get('/me/:examId', verifyToken, requireRole('student', 'teacher', 'admin'), getMyResultForExam);

router.get('/leaderboard', verifyToken, requireRole('student', 'teacher', 'admin'), getLeaderboard);

module.exports = router;

