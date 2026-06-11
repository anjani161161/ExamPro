const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema(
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

    score: {
      type: Number,
      required: [true, 'score is required'],
      min: [0, 'score must be >= 0']
    },

    percentage: {
      type: Number,
      required: [true, 'percentage is required'],
      min: [0, 'percentage must be >= 0'],
      max: [100, 'percentage must be <= 100']
    },

    rank: {
      type: Number,
      required: [true, 'rank is required'],
      min: [1, 'rank must be >= 1']
    },

    published: {
      type: Boolean,
      default: true
    },

    submittedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

// Prevent duplicate submissions for the same student+exam.
resultSchema.index({ studentId: 1, examId: 1 }, { unique: true });

// Optimization indexes for leaderboard queries
resultSchema.index({ examId: 1 });
resultSchema.index({ studentId: 1 });
resultSchema.index({ percentage: -1, score: -1, submittedAt: 1 });
resultSchema.index({ rank: 1 });
resultSchema.index({ published: 1 });

module.exports = mongoose.model('Result', resultSchema);


