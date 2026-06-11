const { z } = require('zod');
const mongoose = require('mongoose');

const { Exam, Question, Result, ExamAttempt } = require('../models');

function requireValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function computeRemainingFromTotal(totalMs, remainingTimeMs) {
  // remainingTimeMs already persisted; this exists for clarity/future changes.
  if (typeof remainingTimeMs !== 'number') return totalMs;
  return Math.max(0, Math.min(totalMs, remainingTimeMs));
}

async function recalculateRanksForExam(examId) {
  // Compute rank order for published results of a single exam.
  // Rank rule: 1..N based on sorted order:
  // percentage DESC, score DESC, submittedAt ASC
  const results = await Result.find({ examId, published: true })
    .sort({ percentage: -1, score: -1, submittedAt: 1 })
    .select('_id')
    .lean();

  if (!results.length) return;

  // bulk write rank updates
  const ops = results.map((r, idx) => ({
    updateOne: {
      filter: { _id: r._id },
      update: { $set: { rank: idx + 1 } }
    }
  }));

  await Result.bulkWrite(ops);
}


async function startAttempt(req, res) {
  const schema = z.object({ examId: z.string().min(1) });
  const parsed = schema.safeParse(req.params);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.flatten() });

  const { examId } = parsed.data;
  if (!requireValidObjectId(examId)) return res.status(400).json({ message: 'Invalid examId' });

  const studentId = req.user?.id;

  const exam = await Exam.findById(examId).lean();
  if (!exam) return res.status(404).json({ message: 'Exam not found' });

  const questions = await Question.find({ examId }).lean();
  if (!questions.length) return res.status(400).json({ message: 'Exam has no questions' });

  // Duration is stored in minutes in Exam model
  const totalMs = Number(exam.duration) * 60 * 1000;

  const existing = await ExamAttempt.findOne({ studentId, examId, status: 'in_progress' }).lean();
  if (existing) {
    // already started: return current state
    const attemptQuestions = await Question.find({ examId, _id: { $in: existing.questionOrder.length ? existing.questionOrder : questions.map(q=>q._id) } });
    return res.json({
      attempt: existing,
      exam: { _id: exam._id, title: exam.title, subject: exam.subject, duration: exam.duration, totalMarks: exam.totalMarks },
      questions: questions
    });
  }

  const questionOrder = questions.map((q) => q._id);

  const attempt = await ExamAttempt.create({
    studentId,
    examId,
    answers: {},
    status: 'in_progress',
    startedAt: new Date(),
    lastSavedAt: new Date(),
    submittedAt: null,
    remainingTime: totalMs,
    questionOrder
  });

  res.status(201).json({
    attempt,
    exam: { _id: exam._id, title: exam.title, subject: exam.subject, duration: exam.duration, totalMarks: exam.totalMarks },
    questions
  });
}

async function getCurrentAttempt(req, res) {
  const schema = z.object({ examId: z.string().min(1) });
  const parsed = schema.safeParse(req.params);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.flatten() });

  const { examId } = parsed.data;
  if (!requireValidObjectId(examId)) return res.status(400).json({ message: 'Invalid examId' });

  const studentId = req.user?.id;

  const attempt = await ExamAttempt.findOne({ studentId, examId })
    .sort({ lastSavedAt: -1 })
    .lean();

  if (!attempt) return res.status(404).json({ message: 'Attempt not found' });

  const exam = await Exam.findById(examId).lean();
  const questions = await Question.find({ examId }).lean();

  res.json({
    attempt,
    exam: { _id: exam._id, title: exam.title, subject: exam.subject, duration: exam.duration, totalMarks: exam.totalMarks },
    questions
  });
}

async function saveAnswers(req, res) {
  const schema = z.object({
    examId: z.string().min(1),
    answers: z.record(z.string()).optional().default({})
  });

  const parsed = schema.safeParse({
    examId: req.params.examId,
    answers: req.body?.answers
  });

  if (!parsed.success) return res.status(400).json({ message: parsed.error.flatten() });

  const { examId, answers } = parsed.data;
  if (!requireValidObjectId(examId)) return res.status(400).json({ message: 'Invalid examId' });

  const studentId = req.user?.id;

  const attempt = await ExamAttempt.findOne({ studentId, examId, status: 'in_progress' });
  if (!attempt) return res.status(404).json({ message: 'No in-progress attempt found' });

  // If remainingTime is passed by client, keep server-truth: decrease will be computed by client timer tick,
  // but we only accept persisted value when client provides it.
  if (typeof req.body?.remainingTime === 'number') {
    attempt.remainingTime = computeRemainingFromTotal(attempt.remainingTime, req.body.remainingTime);
  }

  attempt.answers = {
    ...(attempt.answers || {}),
    ...(answers || {})
  };
  attempt.lastSavedAt = new Date();

  await attempt.save();

  res.json({ attempt });
}

async function submitAttempt(req, res) {
  const schema = z.object({ examId: z.string().min(1) });
  const parsed = schema.safeParse(req.params);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.flatten() });

  const { examId } = parsed.data;
  if (!requireValidObjectId(examId)) return res.status(400).json({ message: 'Invalid examId' });

  const studentId = req.user?.id;

  const attempt = await ExamAttempt.findOne({ studentId, examId, status: { $in: ['in_progress', 'expired'] } });
  if (!attempt) return res.status(404).json({ message: 'Attempt not found' });

  // Prevent multiple submissions / ensure lock
  if (attempt.status === 'submitted') {
    return res.status(409).json({ message: 'Attempt already submitted' });
  }

  const exam = await Exam.findById(examId).lean();
  if (!exam) return res.status(404).json({ message: 'Exam not found' });

  const questions = await Question.find({ examId });
  if (!questions.length) return res.status(400).json({ message: 'Exam has no questions' });

  const correctMap = new Map(questions.map((q) => [String(q._id), q.correctAnswer]));

  const answers = attempt.answers || {};

  const correctCount = questions.reduce((acc, q) => {
    const selected = answers[String(q._id)];
    const correct = correctMap.get(String(q._id));
    return acc + (selected && correct && String(selected) === String(correct) ? 1 : 0);
  }, 0);

  const perQuestionTotal = questions.length ? exam.totalMarks / questions.length : 0;
  const score = Math.round(correctCount * perQuestionTotal);
  const percentage = questions.length ? (score / exam.totalMarks) * 100 : 0;

  const result = await Result.findOneAndUpdate(
    { studentId, examId },
    {
      studentId,
      examId,
      score,
      percentage,
      submittedAt: new Date(),
      published: true
      // rank will be recalculated for this exam after upsert
    },
    { new: true, upsert: true }
  );


  // lock attempt
  attempt.status = 'submitted';
  attempt.submittedAt = new Date();
  attempt.lastSavedAt = new Date();
  await attempt.save();

  // Recalculate persisted ranks for the exam after the new result is stored.
  await recalculateRanksForExam(examId);

  const updated = await Result.findOne({ studentId, examId }).lean();

  res.json({
    result: updated || result,
    attempt
  });
}


async function autoSubmitExpired(req, res) {
  // For manual triggering / server-side enforcement.
  const schema = z.object({ examId: z.string().min(1) });
  const parsed = schema.safeParse(req.params);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.flatten() });

  const { examId } = parsed.data;
  if (!requireValidObjectId(examId)) return res.status(400).json({ message: 'Invalid examId' });

  const studentId = req.user?.id;

  const attempt = await ExamAttempt.findOne({ studentId, examId, status: 'in_progress' });
  if (!attempt) return res.status(404).json({ message: 'Attempt not found' });

  if (attempt.remainingTime > 0) {
    return res.status(409).json({ message: 'Attempt not expired yet' });
  }

  attempt.status = 'expired';
  await attempt.save();

  // submit will re-mark as submitted + generate result
  req.params.examId = examId;
  const fakeReq = req;
  return submitAttempt(fakeReq, res);
}

module.exports = {
  startAttempt,
  getCurrentAttempt,
  saveAnswers,
  submitAttempt,
  autoSubmitExpired
};

