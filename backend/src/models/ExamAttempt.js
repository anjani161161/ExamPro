const mongoose = require('mongoose');

const examAttemptSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'studentId is required']
    },
    examId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exam',
      required: [true, 'examId is required']
    },

    // answers: { [questionId]: selectedOption }
    answers: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },

    status: {
      type: String,
      enum: ['in_progress', 'submitted', 'expired'],
      required: true,
      default: 'in_progress'
    },

    startedAt: {
      type: Date,
      required: true
    },
    lastSavedAt: {
      type: Date,
      default: Date.now
    },
    submittedAt: {
      type: Date,
      default: null
    },

    // milliseconds remaining (persisted)
    remainingTime: {
      type: Number,
      required: true,
      min: [0, 'remainingTime must be >= 0']
    },

    // optional: helps resume without reordering surprises
    questionOrder: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
      default: []
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

examAttemptSchema.index({ studentId: 1, examId: 1, status: 1 });

module.exports = mongoose.model('ExamAttempt', examAttemptSchema);

