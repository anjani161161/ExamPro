const { Result, Exam } = require('../models');

async function getMyResults(req, res) {
  const studentId = req.user?.id;

  const results = await Result.find({ studentId })
    .sort({ submittedAt: -1 })
    .populate('examId', 'title subject duration totalMarks')
    .lean();

  res.json({ results });
}

async function getMyResultForExam(req, res) {
  const studentId = req.user?.id;
  const examId = req.params.examId;

  const result = await Result.findOne({ studentId, examId })
    .populate('examId', 'title subject duration totalMarks')
    .lean();

  if (!result) return res.status(404).json({ message: 'Result not found' });
  res.json({ result });
}

async function getLeaderboard(req, res) {
  const { examId } = req.query || {};

  const match = { published: true };
  if (examId) match.examId = examId;

  const pipeline = [
    { $match: match },
    // ranks are persisted, but keep sorting deterministic
    { $sort: { rank: 1, percentage: -1, score: -1, submittedAt: 1 } },
    { $limit: 50 },
    {
      $lookup: {
        from: 'users',
        localField: 'studentId',
        foreignField: '_id',
        as: 'student'
      }
    },
    { $unwind: '$student' },
    {
      $lookup: {
        from: 'exams',
        localField: 'examId',
        foreignField: '_id',
        as: 'exam'
      }
    },
    { $unwind: '$exam' },
    {
      $project: {
        _id: 0,
        studentId: '$student._id',
        studentName: '$student.name',
        studentEmail: '$student.email',
        examId: '$exam._id',
        examTitle: '$exam.title',
        subject: '$exam.subject',
        score: 1,
        percentage: 1,
        rank: 1,
        submittedAt: 1
      }
    }
  ];

  const leaderboard = await Result.aggregate(pipeline);
  res.json({ leaderboard });
}


module.exports = { getMyResults, getMyResultForExam, getLeaderboard };

