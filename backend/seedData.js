/* eslint-disable no-console */
/**
 * Seed script for ExamPro backend.
 *
 * Inserts:
 *  - 1 Admin user
 *  - 4 Teacher users
 *  - 20 Student users
 *  - 10 Exams
 *  - 20 Questions per Exam
 *  - Random Results for all students across all exams (ranks computed per exam)
 */

const bcrypt = require('bcryptjs');

const { connectDB } = require('./src/config/db');
const { User, Exam, Question, Result, ExamAttempt } = require('./src/models');

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffleCopy(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function clearDatabase() {
  // Keep order to respect unique index + references.
  await Result.deleteMany({});
  await Question.deleteMany({});
  await ExamAttempt.deleteMany({});
  await Exam.deleteMany({});
  await User.deleteMany({});
}

function generateQuestionsForExam({ examId, examIndex, questionsPerExam = 20 }) {
  const optionLabels = ['A', 'B', 'C', 'D'];

  const questions = [];
  for (let i = 1; i <= questionsPerExam; i++) {
    const correctIdx = randInt(0, optionLabels.length - 1);
    const correctAnswer = optionLabels[correctIdx];

    // Ensure correctAnswer is in options
    const options = shuffleCopy(optionLabels).slice(0, 4);
    // shuffle might move correctAnswer out; fix by rebuilding options with correct included
    if (!options.includes(correctAnswer)) {
      // replace first element that isn't correctAnswer
      options[0] = correctAnswer;
    }

    questions.push({
      examId,
      question: `Exam ${examIndex + 1} - Q${i}: What is the correct option?`,
      options,
      correctAnswer
    });
  }

  return questions;
}

function computeRanks(rows) {
  // rows: [{ percentage, score, studentId, ... }]
  // Rank by percentage desc, then score desc. Ties share same rank.
  const sorted = rows
    .slice()
    .sort((a, b) => {
      if (b.percentage !== a.percentage) return b.percentage - a.percentage;
      if (b.score !== a.score) return b.score - a.score;
      return String(a.studentId).localeCompare(String(b.studentId));
    });

  let currentRank = 1;
  for (let i = 0; i < sorted.length; i++) {
    if (i === 0) {
      sorted[i].rank = currentRank;
      continue;
    }

    const prev = sorted[i - 1];
    const cur = sorted[i];

    const isTie = prev.percentage === cur.percentage && prev.score === cur.score;
    if (!isTie) currentRank = i + 1;
    sorted[i].rank = currentRank;
  }

  return sorted;
}

async function main() {
  await connectDB();

  const passwordPlain = process.env.SEED_PASSWORD || 'password123';
  const hashedPassword = await bcrypt.hash(passwordPlain, 10);

  console.log('Clearing database...');
  await clearDatabase();

  // Users
  console.log('Creating users...');

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@example.com',
    password: hashedPassword,
    role: 'admin'
  });

  const teacherUsers = [];
  for (let i = 1; i <= 4; i++) {
    teacherUsers.push(
      await User.create({
        name: `Teacher ${i}`,
        email: `teacher${i}@example.com`,
        password: hashedPassword,
        role: 'teacher'
      })
    );
  }

  const studentUsers = [];
  for (let i = 1; i <= 20; i++) {
    studentUsers.push(
      await User.create({
        name: `Student ${i}`,
        email: `student${i}@example.com`,
        password: hashedPassword,
        role: 'student'
      })
    );
  }

  // Exams
  console.log('Creating exams...');

  const subjects = [
    'Mathematics',
    'Physics',
    'Chemistry',
    'Computer Science',
    'Biology',
    'English',
    'History',
    'Geography'
  ];

  const examTitles = [
    'Foundation Test',
    'Midterm Assessment',
    'Quarterly Exam',
    'Mock Examination',
    'Final Round',
    'Practice Challenge',
    'Semester Exam',
    'Assessment Drive',
    'Syllabus Coverage Test',
    'Competitive Drill'
  ];

  const exams = [];
  for (let i = 0; i < 10; i++) {
    const duration = randInt(30, 90);
    const totalMarks = randInt(50, 200);
    exams.push(
      await Exam.create({
        title: examTitles[i] || `Exam ${i + 1}`,
        subject: pick(subjects),
        duration,
        totalMarks,
        createdBy: admin._id
      })
    );
  }

  // Questions (20 per exam)
  console.log('Creating questions (20 per exam)...');

  const questionsPerExam = 20;
  for (let i = 0; i < exams.length; i++) {
    const exam = exams[i];
    const questions = generateQuestionsForExam({ examId: exam._id, examIndex: i, questionsPerExam });
    await Question.insertMany(questions);
  }

  // Results + ranks
  console.log('Generating results and leaderboard data...');

  const resultsToInsert = [];
  const studentIds = studentUsers.map((s) => s._id);

  // For each exam, generate random score/percentage for each student,
  // compute rank, then insert.
  for (const exam of exams) {
    const rows = studentIds.map((studentId) => {
      const percentage = randInt(20, 100); // keep spread
      // score should align roughly with percentage and totalMarks
      const score = Math.round((percentage / 100) * exam.totalMarks);
      return {
        studentId,
        examId: exam._id,
        score,
        percentage,
        submittedAt: new Date(Date.now() - randInt(0, 1000 * 60 * 60 * 48))
      };
    });

    const ranked = computeRanks(rows);

    for (const r of ranked) {
      resultsToInsert.push({
        studentId: r.studentId,
        examId: r.examId,
        score: r.score,
        percentage: r.percentage,
        rank: r.rank,
        published: true,
        submittedAt: r.submittedAt
      });
    }
  }

  await Result.insertMany(resultsToInsert);

  console.log('Seed complete.');
  console.log({
    admins: 1,
    teachers: teacherUsers.length,
    students: studentUsers.length,
    exams: exams.length,
    questions: exams.length * questionsPerExam,
    results: resultsToInsert.length
  });
}

main()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });

