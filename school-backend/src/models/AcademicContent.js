const mongoose = require('mongoose');

const academicContentSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'main',
      unique: true,
    },
    heroBadge: { type: String, trim: true, default: '' },
    heroTitle: { type: String, trim: true, default: '' },
    heroHighlight: { type: String, trim: true, default: '' },
    heroDescription: { type: String, trim: true, default: '' },
    highlights: {
      type: [
        {
          value: { type: String, required: true },
          label: { type: String, required: true },
        },
      ],
      default: [],
    },
    wings: {
      type: [
        {
          id: { type: String, required: true },
          title: { type: String, required: true },
          grades: { type: String, required: true },
          sections: { type: [String], default: [] },
          age: { type: String, default: '' },
          tagline: { type: String, default: '' },
          description: { type: String, default: '' },
          subjects: { type: [String], default: [] },
          colorKey: { type: String, default: 'blue' },
        },
      ],
      default: [],
    },
    methodologyTitle: { type: String, trim: true, default: '' },
    methodologyDescription: { type: String, trim: true, default: '' },
    facilities: {
      type: [
        {
          title: { type: String, required: true },
          description: { type: String, required: true },
          iconKey: { type: String, default: 'flask' },
        },
      ],
      default: [],
    },
    evaluationTerms: {
      type: [
        {
          term: { type: String, required: true },
          timing: { type: String, default: '' },
          weight: { type: String, default: '' },
          details: { type: String, default: '' },
        },
      ],
      default: [],
    },
    achievements: {
      type: [
        {
          title: { type: String, required: true },
          year: { type: String, default: '' },
          description: { type: String, default: '' },
        },
      ],
      default: [],
    },
    calendarSummary: { type: String, trim: true, default: '' },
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
    faqs: {
      type: [
        {
          q: { type: String, required: true },
          a: { type: String, required: true },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AcademicContent', academicContentSchema);
