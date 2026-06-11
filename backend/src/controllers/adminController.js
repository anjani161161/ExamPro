const { z } = require('zod');
const mongoose = require('mongoose');

const { User, Exam, Result, Question } = require('../models');

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

async function getAdminStats(_req, res) {
  const [
    totalUsers,
    studentsCount,
    teachersCount,
    adminsCount,
    totalExams,
    totalQuestions,
    totalResults,
    activeExams,
    publishedResults
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'teacher' }),
    User.countDocuments({ role: 'admin' }),
    Exam.countDocuments(),
    Question.countDocuments(),
    Result.countDocuments(),
    Exam.countDocuments({ status: 'active' }),
    Result.countDocuments({ status: 'published' })
  ]);

  res.json({
    totalStudents: studentsCount,
    totalTeachers: teachersCount,
    totalAdmins: adminsCount,
    totalExams,
    totalResults,
    activeExams,
    publishedResults,
    totalUsers
  });
}

async function getAdminAnalytics(_req, res) {
  // Performance + exam statistics are driven by Result aggregation.
  // Build datasets for charts.

  // 1) Users created over last N days
  const days = 14;
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const usersByDay = await User.aggregate([
    { $match: { createdAt: { $gte: since } } },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // 2) Exams created over last N days
  const examsByDay = await Exam.aggregate([
    { $match: { createdAt: { $gte: since } } },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // 3) Performance trend: average percentage per day based on results submittedAt
  const performanceTrend = await Result.aggregate([
    { $match: { submittedAt: { $gte: since } } },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$submittedAt' }
        },
        avgPercentage: { $avg: '$percentage' },
        submissions: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // 4) Exam statistics: top exams by average percentage
  const examStatistics = await Result.aggregate([
    {
      $group: {
        _id: '$examId',
        avgPercentage: { $avg: '$percentage' },
        submissions: { $sum: 1 }
      }
    },
    { $sort: { avgPercentage: -1, submissions: -1 } },
    { $limit: 10 },
    {
      $lookup: {
        from: 'exams',
        localField: '_id',
        foreignField: '_id',
        as: 'exam'
      }
    },
    { $unwind: '$exam' },
    {
      $project: {
        _id: 0,
        examId: '$_id',
        title: '$exam.title',
        subject: '$exam.subject',
        avgPercentage: 1,
        submissions: 1
      }
    }
  ]);

  res.json({
    datasets: {
      usersByDay,
      examsByDay,
      performanceTrend,
      examStatistics
    }
  });
}

async function listUsers(req, res) {
  const schema = z.object({
    search: z.string().optional(),
    role: z.enum(['student', 'teacher', 'admin']).optional(),
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(10)
  });

  const parsed = schema.safeParse(req.query || {});
  if (!parsed.success) return res.status(400).json({ message: parsed.error.flatten() });

  const { search, role, page, limit } = parsed.data;

  const q = {};
  if (role) q.role = role;
  if (search) {
    const s = String(search).trim();
    q.$or = [
      { name: { $regex: s, $options: 'i' } },
      { email: { $regex: s, $options: 'i' } }
    ];
  }

  const [total, users] = await Promise.all([
    User.countDocuments(q),
    User.find(q, { password: 0 })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()
  ]);

  res.json({ users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}

async function deleteUser(req, res) {
  const schema = z.object({ userId: z.string().min(1) });
  const parsed = schema.safeParse(req.params);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.flatten() });

  const { userId } = parsed.data;
  if (!isValidObjectId(userId)) return res.status(400).json({ message: 'Invalid userId' });

  // Prevent deleting the admin performing request? (optional)
  const existing = await User.findById(userId);
  if (!existing) return res.status(404).json({ message: 'User not found' });

  // Remove related results
  await Result.deleteMany({ studentId: userId });

  await User.deleteOne({ _id: userId });

  res.json({ message: 'User deleted' });
}

async function updateUserRole(req, res) {
  const schema = z.object({
    userId: z.string().min(1),
    role: z.enum(['student', 'teacher', 'admin'])
  });

  const parsed = schema.safeParse({
    userId: req.params.userId,
    role: req.body?.role
  });

  if (!parsed.success) return res.status(400).json({ message: parsed.error.flatten() });

  const { userId, role } = parsed.data;
  if (!isValidObjectId(userId)) return res.status(400).json({ message: 'Invalid userId' });

  const updated = await User.findByIdAndUpdate(userId, { role }, { new: true, projection: { password: 0 } });
  if (!updated) return res.status(404).json({ message: 'User not found' });

  res.json({ user: updated });
}

async function listStudents(req, res) {
  // Students plus their result count (if any)
  const students = await User.aggregate([
    { $match: { role: 'student' } },
    {
      $lookup: {
        from: 'results',
        localField: '_id',
        foreignField: 'studentId',
        as: 'results'
      }
    },
    {
      $addFields: {
        resultCount: { $size: '$results' }
      }
    },
    { $project: { password: 0, results: 0 } },
    { $sort: { createdAt: -1 } }
  ]);

  res.json({ students });
}

async function deleteStudent(req, res) {
  const { studentId } = req.params;
  if (!studentId) return res.status(400).json({ message: 'studentId missing' });
  req.params.userId = studentId;
  return deleteUser(req, res);
}


async function listTeachers(req, res) {
  const teachers = await User.find({ role: 'teacher' }, { password: 0 }).sort({ createdAt: -1 }).lean();
  res.json({ teachers });
}

async function deleteTeacher(req, res) {
  req.params.userId = req.params.teacherId;
  return deleteUser(req, res);
}

async function listExams(_req, res) {
  // Include question count and results submitted count
  const exams = await Exam.aggregate([
    {
      $lookup: {
        from: 'questions',
        localField: '_id',
        foreignField: 'examId',
        as: 'questions'
      }
    },
    {
      $lookup: {
        from: 'results',
        localField: '_id',
        foreignField: 'examId',
        as: 'results'
      }
    },
    {
      $addFields: {
        questionCount: { $size: '$questions' },
        submissionCount: { $size: '$results' }
      }
    },
    {
      $project: {
        questions: 0,
        results: 0
      }
    },
    { $sort: { createdAt: -1 } }
  ]);

  res.json({ exams });
}

async function deleteExam(req, res) {
  const schema = z.object({ examId: z.string().min(1) });
  const parsed = schema.safeParse(req.params);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.flatten() });

  const { examId } = parsed.data;
  if (!isValidObjectId(examId)) return res.status(400).json({ message: 'Invalid examId' });

  const existing = await Exam.findById(examId);
  if (!existing) return res.status(404).json({ message: 'Exam not found' });

  // Cascade delete questions + results
  await Question.deleteMany({ examId });
  await Result.deleteMany({ examId });
  await Exam.deleteOne({ _id: examId });

  res.json({ message: 'Exam deleted' });
}

async function updateExamStatus(req, res) {
  const schema = z.object({
    examId: z.string().min(1),
    status: z.enum(['active', 'inactive'])
  });

  const parsed = schema.safeParse({
    examId: req.params.examId,
    status: req.body?.status
  });

  if (!parsed.success) return res.status(400).json({ message: parsed.error.flatten() });

  const { examId, status } = parsed.data;
  if (!isValidObjectId(examId)) return res.status(400).json({ message: 'Invalid examId' });

  const updated = await Exam.findByIdAndUpdate(examId, { status }, { new: true });
  if (!updated) return res.status(404).json({ message: 'Exam not found' });

  res.json({ exam: updated });
}

module.exports = {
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
};

