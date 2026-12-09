const mongoose = require('mongoose');

const admissionEnquirySchema = new mongoose.Schema(
  {
    applicationNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    studentName: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
    },
    dob: {
      type: String,
      trim: true,
      default: '',
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other', 'Not Specified'],
      default: 'Not Specified',
    },
    gradeApplying: {
      type: String,
      required: [true, 'Grade applying for is required'],
      trim: true,
    },
    academicYear: {
      type: String,
      trim: true,
      default: '2026-27',
    },
    parentName: {
      type: String,
      required: [true, 'Parent/Guardian name is required'],
      trim: true,
    },
    parentRelation: {
      type: String,
      trim: true,
      default: 'Parent',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    phone: {
      type: String,
      required: [true, 'Contact phone is required'],
      trim: true,
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    city: {
      type: String,
      trim: true,
      default: '',
    },
    state: {
      type: String,
      trim: true,
      default: '',
    },
    previousSchool: {
      type: String,
      trim: true,
      default: 'N/A',
    },
    transportRequired: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['Under Review', 'Interview Scheduled', 'Pending Documents', 'Approved', 'Rejected'],
      default: 'Under Review',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

admissionEnquirySchema.index({ status: 1, createdAt: -1 });
admissionEnquirySchema.index({ gradeApplying: 1, createdAt: -1 });
admissionEnquirySchema.index({ status: 1, gradeApplying: 1, createdAt: -1 });

module.exports = mongoose.model('AdmissionEnquiry', admissionEnquirySchema);
