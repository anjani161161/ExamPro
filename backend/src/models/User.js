const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name must be at most 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/i, 'Email is invalid']
    },
    password: {
      // NOTE: store hashed password (e.g., bcrypt hash)
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters']
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      enum: ['student', 'teacher', 'admin'],
      default: 'student'
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

// Helpful indexes
userSchema.index({ email: 1 });

module.exports = mongoose.model('User', userSchema);

