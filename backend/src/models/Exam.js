const mongoose = require('mongoose');

const examSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [200, 'Title must be at most 200 characters']
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      maxlength: [100, 'Subject must be at most 100 characters']
    },
    duration: {
      // store in minutes
      type: Number,
      required: [true, 'Duration is required'],
      min: [1, 'Duration must be at least 1 minute'],
      max: [10000, 'Duration is too large']
    },
    totalMarks: {
      type: Number,
      required: [true, 'totalMarks is required'],
      min: [1, 'totalMarks must be at least 1'],
      max: [100000, 'totalMarks is too large']
    },

    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
      required: true
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'createdBy is required']
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

examSchema.index({ subject: 1 });
examSchema.index({ createdBy: 1 });

module.exports = mongoose.model('Exam', examSchema);

