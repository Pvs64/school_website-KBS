const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, default: '' },
    publicId: { type: String, default: '' },
  },
  { _id: false }
);

const teacherSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Teacher name is required'],
      trim: true,
      maxlength: 120,
    },
    photo: {
      type: mediaSchema,
      default: () => ({ url: '', publicId: '' }),
    },
    designation: {
      type: String,
      required: [true, 'Designation is required'],
      trim: true,
    },
    qualification: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one qualification is required',
      },
    },
    subjects: {
      type: [String],
      default: [],
    },
    section: {
      type: String,
      enum: ['Pre-Primary', 'Primary', 'Middle', 'High', 'Administration'],
      default: 'Primary',
    },
    experience: {
      type: Number,
      default: 0,
      min: 0,
      max: 70,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      default: '',
    },
    achievements: {
      type: String,
      trim: true,
      default: '',
    },
    joiningDate: {
      type: Date,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

teacherSchema.index({ isActive: 1, isArchived: 1, displayOrder: 1, name: 1 });
teacherSchema.index({ isActive: 1, isArchived: 1, section: 1, displayOrder: 1 });
teacherSchema.index({ isActive: 1, isArchived: 1, experience: -1, displayOrder: 1 });
teacherSchema.index({ isArchived: 1 });
teacherSchema.index({ name: 'text', designation: 'text', subjects: 'text' });

module.exports = mongoose.model('Teacher', teacherSchema);
