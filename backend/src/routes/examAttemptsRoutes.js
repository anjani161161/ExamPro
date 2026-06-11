const express = require('express');

const { verifyToken } = require('../middleware/verifyToken');
const { requireRole } = require('../middleware/roleMiddleware');

const {
  startAttempt,
  getCurrentAttempt,
  saveAnswers,
  submitAttempt,
  autoSubmitExpired
} = require('../controllers/examAttemptController');

const router = express.Router();

// Student: start/get/save/submit their own attempt
router.post('/:examId/start', verifyToken, requireRole('student', 'teacher', 'admin'), startAttempt);
router.get('/:examId', verifyToken, requireRole('student', 'teacher', 'admin'), getCurrentAttempt);
router.post('/:examId/answers', verifyToken, requireRole('student', 'teacher', 'admin'), saveAnswers);
router.post('/:examId/submit', verifyToken, requireRole('student', 'teacher', 'admin'), submitAttempt);

// Optional server-side trigger endpoint (can be used by frontend when reconnecting)
router.post('/:examId/auto-submit', verifyToken, requireRole('student', 'teacher', 'admin'), autoSubmitExpired);

module.exports = router;

