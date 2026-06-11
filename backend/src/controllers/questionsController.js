const { z } = require('zod');

const { Exam, Question } = require('../models');

const questionSchema = z.object({
  examId: z.string().min(1),
  questions: z
    .array(
      z.object({
        question: z.string().min(3),
        options: z.array(z.string().min(1)).min(2),
        correctAnswer: z.string().min(1)
      })
    )
    .min(1)
});

async function addQuestions(req, res) {
  const parsed = questionSchema.safeParse(req.body || {});
  if (!parsed.success) return res.status(400).json({ message: parsed.error.flatten() });

  const { examId, questions } = parsed.data;

  const exam = await Exam.findById(examId);
  if (!exam) return res.status(404).json({ message: 'Exam not found' });

  // Create questions
  const created = await Question.insertMany(
    questions.map((q) => ({
      examId,
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer
    }))
  );

  res.status(201).json({ questions: created });
}

module.exports = { addQuestions };

