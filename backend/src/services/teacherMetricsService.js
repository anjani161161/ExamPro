const { ExamAttempt, Exam, Result, User } = require('../models');

/**
 * Deterministically compute ranks for a given exam based on:
 * percentage DESC, score DESC, submittedAt ASC
 */
async function recomputeRanksForExam(examId) {
  const results = await Result.find({ examId }).sort({
    percentage: -1,
    score: -1,
    submittedAt: 1
  });

  const bulkOps = results.map((r, idx) => ({
    updateOne: {
      filter: { _id: r._id },
      update: { $set: { rank: idx + 1 } }
    }
  }));

  if (bulkOps.length) {
    await Result.bulkWrite(bulkOps, { ordered: true });
  }

  return Result.find({ examId }).sort({ rank: 1, submittedAt: 1 }).lean();
}

/**
 * Teacher attendance aggregation for a given exam.
 * Attendance is derived from ExamAttempt records.
 */
async function buildAttendanceForExam({ teacherOrAdmin, teacherId, examId }) {
  const exam = await Exam.findById(examId).lean();
  if (!exam) return { exam: null, attempts: [] };

  const isTeacher = teacherOrAdmin === 'teacher';
  if (isTeacher && String(exam.createdBy) !== String(teacherId)) {
    return { exam: null, attempts: [] };
  }

  const attempts = await ExamAttempt.find({ examId })
    .populate('studentId', 'name email')
    .lean();

  const attendance = attempts.map((a) => {
    const attemptStatus =
      a.status === 'submitted' ? 'submitted' : a.status === 'in_progress' ? 'in_progress' : 'expired';

    return {
      studentId: a.studentId?._id || a.studentId,
      studentName: a.studentId?.name || '',
      examId: a.examId,
      examTitle: exam.title,
      attemptStatus,
      submittedAt: a.status === 'submitted' ? a.submittedAt : null
    };
  });

  // Optional sorting for UI stability: submitted first, then by submittedAt
  attendance.sort((x, y) => {
    const sx = x.attemptStatus === 'submitted' ? 0 : 1;
    const sy = y.attemptStatus === 'submitted' ? 0 : 1;
    if (sx !== sy) return sx - sy;
    if (!x.submittedAt && !y.submittedAt) return 0;
    if (!x.submittedAt) return 1;
    if (!y.submittedAt) return -1;
    return new Date(x.submittedAt) - new Date(y.submittedAt);
  });

  return { exam, attendance };
}

module.exports = {
  recomputeRanksForExam,
  buildAttendanceForExam
};
