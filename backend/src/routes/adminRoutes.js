const express = require('express');

const { verifyToken } = require('../middleware/verifyToken');
const { requireRole } = require('../middleware/roleMiddleware');

const {
  getAdminStats,
  getAdminAnalytics,
  listUsers,
  deleteUser,
  updateUserRole,
  listStudents,
  listTeachers,
  deleteStudent,
  deleteTeacher,
  listExams,
  deleteExam,
  updateExamStatus
} = require('../controllers/adminController');

const router = express.Router();

// Admin-only API
router.use(verifyToken, requireRole('admin'));

// Dashboard
router.get('/stats', getAdminStats);
router.get('/analytics', getAdminAnalytics);

// User management (all users)
router.get('/users', listUsers);
router.delete('/users/:userId', deleteUser);
router.patch('/users/:userId/role', updateUserRole);

// Student management
router.get('/students', listStudents);
router.delete('/students/:studentId', deleteStudent);

// Teacher management
router.get('/teachers', listTeachers);
router.delete('/teachers/:teacherId', deleteTeacher);

// Exam management
router.get('/exams', listExams);
router.delete('/exams/:examId', deleteExam);
router.patch('/exams/:examId/status', updateExamStatus);

module.exports = router;

