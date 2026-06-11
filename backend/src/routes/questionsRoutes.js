const express = require('express');

const { verifyToken } = require('../middleware/verifyToken');
const { requireRole } = require('../middleware/roleMiddleware');

const { addQuestions } = require('../controllers/questionsController');

const router = express.Router();

router.post('/', verifyToken, requireRole('teacher', 'admin'), addQuestions);

module.exports = router;

