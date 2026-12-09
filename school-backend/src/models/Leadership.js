const mongoose = require('mongoose');

const leadershipSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Leader name is required'],
      trim: true,
      maxlength: 120,
    },
    roleLabel: {
      type: String,
      trim: true,
      default: "Leader's Message",
    },
    designation: {
      type: String,
      required: [true, 'Designation is required'],
      trim: true,
    },
    photo: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    qualifications: {
      type: String,
      trim: true,
      default: '',
    },
    experience: {
      type: String,
      trim: true,
      default: '',
    },
    message: {
      type: String,
      required: [true, 'Leadership message is required'],
      trim: true,
    },
    sinceLabel: {
      type: String,
      trim: true,
      default: '',
    },
    align: {
      type: String,
      enum: ['left', 'right'],
      default: 'left',
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isVisible: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

leadershipSchema.index({ isVisible: 1, displayOrder: 1, createdAt: 1 });

module.exports = mongoose.model('Leadership', leadershipSchema);
