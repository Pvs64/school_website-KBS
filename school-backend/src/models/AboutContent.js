const mongoose = require('mongoose');

const aboutContentSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'main',
      unique: true,
    },
    heroEyebrow: { type: String, trim: true, default: '' },
    heroTitle: { type: String, trim: true, default: '' },
    heroHighlight: { type: String, trim: true, default: '' },
    heroDescription: { type: String, trim: true, default: '' },
    quickFacts: {
      type: [
        {
          value: { type: String, required: true },
          label: { type: String, required: true },
          iconKey: { type: String, default: 'users' },
        },
      ],
      default: [],
    },
    schoolIntroduction: { type: String, trim: true, default: '' },
    missionTitle: { type: String, trim: true, default: 'Our Mission' },
    missionText: { type: String, trim: true, default: '' },
    visionTitle: { type: String, trim: true, default: 'Our Vision' },
    visionText: { type: String, trim: true, default: '' },
    historyTitle: { type: String, trim: true, default: 'Our Heritage & Journey' },
    historyText: { type: String, trim: true, default: '' },
    coreValues: {
      type: [
        {
          title: { type: String, required: true },
          description: { type: String, required: true },
          stats: { type: String, default: '' },
          statsLabel: { type: String, default: '' },
          iconKey: { type: String, default: 'book' },
          colorKey: { type: String, default: 'blue' },
        },
      ],
      default: [],
    },
    infrastructureHighlights: {
      type: [
        {
          title: { type: String, required: true },
          description: { type: String, default: '' },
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
    ctaTitle: { type: String, trim: true, default: '' },
    ctaDescription: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AboutContent', aboutContentSchema);
