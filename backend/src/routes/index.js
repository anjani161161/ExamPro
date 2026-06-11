const express = require('express');

const authRoutes = require('./authRoutes');
const usersRoutes = require('./usersRoutes');
const examsRoutes = require('./examsRoutes');
const questionsRoutes = require('./questionsRoutes');
const resultsRoutes = require('./resultsRoutes');
const profileRoutes = require('./profileRoutes');
const adminRoutes = require('./adminRoutes');
const examAttemptsRoutes = require('./examAttemptsRoutes');


const router = express.Router();


// API root
router.get('/', (_req, res) => res.json({ message: 'ExamPro API root' }));

// Auth
router.use('/auth', authRoutes);

// Users
router.use('/users', usersRoutes);

// Exams
router.use('/exams', examsRoutes);

// Questions
router.use('/questions', questionsRoutes);

// Exam Attempts (engine)
router.use('/exam-attempts', examAttemptsRoutes);

// Results + Leaderboard
router.use('/results', resultsRoutes);

// Profile (alias)
router.use('/profile', profileRoutes);


// Admin
router.use('/admin', adminRoutes);

module.exports = { router };



