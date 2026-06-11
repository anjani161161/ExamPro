const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    examId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exam',
      required: [true, 'examId is required']
    },
    question: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true,
      minlength: [3, 'Question must be at least 3 characters']
    },
    // Options are strings (e.g., ['A', 'B', 'C', 'D'])
    options: {
      type: [{ type: String, required: true, trim: true }],
      required: [true, 'options are required'],
      validate: {
        validator: function (v) {
          return Array.isArray(v) && v.length >= 2;
        },
        message: 'options must be an array with at least 2 options'
      }
    },
    // correctAnswer should match one of the options (string)
    correctAnswer: {
      type: String,
      required: [true, 'correctAnswer is required'],
      trim: true
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

// Ensure correctAnswer is one of the provided options
questionSchema.pre('validate', function (next) {
  if (this.isNew || this.isModified('correctAnswer') || this.isModified('options')) {
    const opts = this.options || [];
    if (!opts.includes(this.correctAnswer)) {
      this.invalidate('correctAnswer', 'correctAnswer must be one of the options');
    }
  }
  next();
});

questionSchema.index({ examId: 1 });

module.exports = mongoose.model('Question', questionSchema);

