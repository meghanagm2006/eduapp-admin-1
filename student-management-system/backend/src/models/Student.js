/**
 * Student model.
 * Marks are stored per subject (0-100). Total, percentage, grade and result
 * are computed as virtuals so they are always consistent with the marks.
 */
const mongoose = require('mongoose');
const { PASS_MARK, gradeFor } = require('../utils/grades');

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
      maxlength: [60, 'Subject name cannot exceed 60 characters'],
    },
    marks: {
      type: Number,
      required: [true, 'Marks are required'],
      min: [0, 'Marks cannot be negative'],
      max: [100, 'Marks cannot exceed 100'],
    },
  },
  { _id: false }
);

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required'],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: [30, 'Roll number cannot exceed 30 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    course: {
      type: String,
      required: [true, 'Course is required'],
      trim: true,
      maxlength: [100, 'Course cannot exceed 100 characters'],
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Semester must be between 1 and 12'],
      max: [12, 'Semester must be between 1 and 12'],
    },
    subjects: {
      type: [subjectSchema],
      default: [],
      validate: [
        {
          validator: (arr) => arr.length <= 15,
          message: 'A student can have at most 15 subjects',
        },
        {
          validator: (arr) => {
            const names = arr.map((s) => s.name.toLowerCase());
            return new Set(names).size === names.length;
          },
          message: 'Subject names must be unique',
        },
      ],
    },
    enrollmentDate: {
      type: Date,
      default: Date.now,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true, // createdAt & updatedAt
    toJSON: { virtuals: true, versionKey: false },
    toObject: { virtuals: true },
  }
);

// ---------- Virtuals ----------
studentSchema.virtual('totalMarks').get(function totalMarks() {
  return (this.subjects || []).reduce((sum, s) => sum + (s.marks || 0), 0);
});

studentSchema.virtual('maxMarks').get(function maxMarks() {
  return (this.subjects || []).length * 100;
});

studentSchema.virtual('percentage').get(function percentage() {
  const count = (this.subjects || []).length;
  if (!count) return null;
  return Math.round((this.totalMarks / count) * 100) / 100;
});

studentSchema.virtual('grade').get(function grade() {
  return gradeFor(this.percentage);
});

studentSchema.virtual('result').get(function result() {
  if (!(this.subjects || []).length) return 'N/A';
  return this.subjects.every((s) => s.marks >= PASS_MARK) ? 'Pass' : 'Fail';
});

// ---------- Indexes ----------
studentSchema.index({ name: 1 });
studentSchema.index({ isActive: 1, createdAt: -1 });

module.exports = mongoose.model('Student', studentSchema);
