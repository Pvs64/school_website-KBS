const mongoose = require('mongoose');

const committeeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Committee name is required'],
      trim: true,
    },
    purpose: {
      type: String,
      required: [true, 'Committee purpose is required'],
      trim: true,
    },
    teachers: {
      type: [String],
      default: [],
    },
    responsibilities: {
      type: [String],
      default: [],
    },
    features: {
      type: [String],
      default: [],
    },
    scope: {
      type: String,
      trim: true,
      default: '',
    },
    iconKey: {
      type: String,
      default: 'shield-check',
    },
    colorKey: {
      type: String,
      default: 'blue',
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

committeeSchema.index({ isActive: 1, displayOrder: 1, createdAt: 1 });

module.exports = mongoose.model('Committee', committeeSchema);
