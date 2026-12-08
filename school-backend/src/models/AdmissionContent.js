const mongoose = require('mongoose');

const admissionContentSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'main',
      unique: true,
    },
    academicYear: { type: String, trim: true, default: '' },
    heroBadge: { type: String, trim: true, default: '' },
    heroTitle: { type: String, trim: true, default: '' },
    heroHighlight: { type: String, trim: true, default: '' },
    heroDescription: { type: String, trim: true, default: '' },
    heroStats: {
      type: [
        {
          label: { type: String, required: true },
          value: { type: String, required: true },
          iconKey: { type: String, default: 'users' },
        },
      ],
      default: [],
    },
    steps: {
      type: [
        {
          step: { type: String, required: true },
          title: { type: String, required: true },
          description: { type: String, required: true },
          details: { type: [String], default: [] },
          colorKey: { type: String, default: 'blue' },
        },
      ],
      default: [],
    },
    classGroups: {
      type: [
        {
          title: { type: String, required: true },
          colorKey: { type: String, default: 'blue' },
          classes: {
            type: [
              {
                name: { type: String, required: true },
                age: { type: String, default: '' },
              },
            ],
            default: [],
          },
          features: { type: [String], default: [] },
        },
      ],
      default: [],
    },
    documentSections: {
      type: [
        {
          title: { type: String, required: true },
          priority: { type: String, default: '' },
          colorKey: { type: String, default: 'blue' },
          items: { type: [String], default: [] },
        },
      ],
      default: [],
    },
    ageCriteria: {
      type: [
        {
          className: { type: String, required: true },
          dobFrom: { type: String, default: '' },
          dobTo: { type: String, default: '' },
          age: { type: String, default: '' },
          status: { type: String, default: 'Open' },
        },
      ],
      default: [],
    },
    showFees: { type: Boolean, default: true },
    feeCategories: {
      type: [
        {
          category: { type: String, required: true },
          colorKey: { type: String, default: 'blue' },
          items: {
            type: [
              {
                name: { type: String, required: true },
                amount: { type: String, required: true },
                description: { type: String, default: '' },
              },
            ],
            default: [],
          },
        },
      ],
      default: [],
    },
    importantDates: {
      type: [
        {
          event: { type: String, required: true },
          date: { type: String, required: true },
          status: { type: String, default: 'Open' },
        },
      ],
      default: [],
    },
    notices: {
      type: [
        {
          title: { type: String, required: true },
          body: { type: String, default: '' },
          date: { type: String, default: '' },
        },
      ],
      default: [],
    },
    documents: {
      type: [
        {
          title: { type: String, required: true },
          description: { type: String, default: '' },
          fileUrl: { type: String, required: true },
          publicId: { type: String, default: '' },
          uploadedAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    enquiryContactText: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AdmissionContent', admissionContentSchema);
