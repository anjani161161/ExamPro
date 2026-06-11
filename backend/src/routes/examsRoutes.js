const express = require('express');

const { verifyToken } = require('../middleware/verifyToken');
const { requireRole } = require('../middleware/roleMiddleware');

const { createExam, listExams, getExamWithQuestions, submitExam } = require('../controllers/examsController');

const router = express.Router();

router.get('/', listExams);
router.get('/:examId', getExamWithQuestions);

// Teacher/Admin create exams
router.post('/', verifyToken, requireRole('teacher', 'admin'), createExam);

// Student submit answers to take exam
router.post('/:examId/submit', verifyToken, requireRole('student', 'admin', 'teacher'), submitExam);

module.exports = router;

