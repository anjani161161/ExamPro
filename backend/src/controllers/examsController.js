const { z } = require('zod');

const { Exam, Question, Result } = require('../models');
const { recomputeRanksForExam } = require('../services/teacherMetricsService');

const createExamSchema = z.object({
  title: z.string().min(3).max(200),
  subject: z.string().min(1).max(100),
  duration: z.number().int().min(1).max(10000),
  totalMarks: z.number().min(1).max(100000)
});

async function createExam(req, res) {
  const parsed = createExamSchema.safeParse(req.body || {});
  if (!parsed.success) return res.status(400).json({ message: parsed.error.flatten() });

  const { title, subject, duration, totalMarks } = parsed.data;
  const createdBy = req.user?.id;

  const exam = await Exam.create({ title, subject, duration, totalMarks, createdBy });
  res.status(201).json({ exam });
}

async function listExams(req, res) {
  const { subject } = req.query || {};
  const filter = {};
  if (subject) filter.subject = String(subject);

  const exams = await Exam.find(filter)
    .sort({ createdAt: -1 })
    .lean();

  res.json({ exams });
}

async function getExamWithQuestions(req, res) {
  const examId = req.params.examId;
  const exam = await Exam.findById(examId).lean();
  if (!exam) return res.status(404).json({ message: 'Exam not found' });

  const questions = await Question.find({ examId }).lean();
  res.json({ exam, questions });
}

async function submitExam(req, res) {
  // req.body: { examId, answers: [{ questionId, selectedOption }] }
  const schema = z.object({
    examId: z.string().min(1),
    answers: z
      .array(
        z.object({
          questionId: z.string().min(1),
          selectedOption: z.string().min(1)
        })
      )
      .min(1)
  });

  const parsed = schema.safeParse(req.body || {});
  if (!parsed.success) return res.status(400).json({ message: parsed.error.flatten() });

  const { examId, answers } = parsed.data;
  const studentId = req.user?.id;

  const exam = await Exam.findById(examId);
  if (!exam) return res.status(404).json({ message: 'Exam not found' });

  const questions = await Question.find({ examId });
  if (!questions.length) return res.status(400).json({ message: 'Exam has no questions' });

  // Map correct answers
  const correctMap = new Map(questions.map((q) => [String(q._id), q.correctAnswer]));

  let score = 0;
  // Simple scoring: 1 point per correct (scaled to totalMarks)
  const correctCount = answers.reduce((acc, a) => {
    const correct = correctMap.get(String(a.questionId));
    return acc + (correct && correct === a.selectedOption ? 1 : 0);
  }, 0);

  const raw = correctCount; // per-question
  const perQuestionTotal = questions.length ? (exam.totalMarks / questions.length) : 0;
  score = Math.round(raw * perQuestionTotal);

  const percentage = questions.length ? (score / exam.totalMarks) * 100 : 0;

  // Upsert result
  const result = await Result.findOneAndUpdate(
    { studentId, examId },
    {
      studentId,
      examId,
      score,
      percentage,
      submittedAt: new Date()
    },
    { new: true, upsert: true }
  );

  res.json({ result });
}

module.exports = {
  createExam,
  listExams,
  getExamWithQuestions,
  submitExam
};

