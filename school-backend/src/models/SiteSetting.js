const mongoose = require('mongoose');

const mediaItemSchema = new mongoose.Schema(
  {
    url: { type: String, default: '' },
    publicId: { type: String, default: '' },
    caption: { type: String, default: '' },
  },
  { _id: false }
);

const siteSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'main',
      unique: true,
    },
    schoolName: {
      type: String,
      required: true,
      trim: true,
    },
    tagline: {
      type: String,
      trim: true,
      default: '',
    },
    affiliationText: {
      type: String,
      trim: true,
      default: '',
    },
    logo: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    contact: {
      primaryPhone: { type: String, trim: true, default: '' },
      secondaryPhone: { type: String, trim: true, default: '' },
      emergencyPhone: { type: String, trim: true, default: '' },
      email: { type: String, trim: true, default: '' },
      admissionsEmail: { type: String, trim: true, default: '' },
      adminEmail: { type: String, trim: true, default: '' },
      adminHeadName: { type: String, trim: true, default: '' },
      addressLine1: { type: String, trim: true, default: '' },
      addressLine2: { type: String, trim: true, default: '' },
      city: { type: String, trim: true, default: '' },
      state: { type: String, trim: true, default: '' },
      pincode: { type: String, trim: true, default: '' },
      country: { type: String, trim: true, default: '' },
      mapEmbedUrl: { type: String, trim: true, default: '' },
      officeHours: { type: [String], default: [] },
      footerHours: { type: String, trim: true, default: '' },
    },
    socialLinks: {
      facebook: { type: String, trim: true, default: '' },
      instagram: { type: String, trim: true, default: '' },
      youtube: { type: String, trim: true, default: '' },
      linkedin: { type: String, trim: true, default: '' },
      twitter: { type: String, trim: true, default: '' },
    },
    footer: {
      description: { type: String, trim: true, default: '' },
      copyrightText: { type: String, trim: true, default: '' },
      developerCredit: { type: String, trim: true, default: '' },
    },
    homepage: {
      heroEyebrow: { type: String, trim: true, default: '' },
      heroHeading: { type: String, trim: true, default: '' },
      heroHighlight: { type: String, trim: true, default: '' },
      heroDescription: { type: String, trim: true, default: '' },
      heroImages: { type: [mediaItemSchema], default: [] },
      stats: {
        type: [
          {
            value: { type: String, required: true },
            label: { type: String, required: true },
            iconKey: { type: String, default: 'users' },
          },
        ],
        default: [],
      },
      features: {
        type: [
          {
            title: { type: String, required: true },
            description: { type: String, required: true },
            iconKey: { type: String, default: 'book' },
          },
        ],
        default: [],
      },
      amenities: {
        type: [
          {
            title: { type: String, required: true },
            description: { type: String, required: true },
            iconKey: { type: String, default: 'map' },
            colorKey: { type: String, default: 'green' },
          },
        ],
        default: [],
      },
      quickLinks: {
        type: [
          {
            title: { type: String, required: true },
            description: { type: String, required: true },
            link: { type: String, required: true },
            iconKey: { type: String, default: 'graduation' },
            colorKey: { type: String, default: 'blue' },
          },
        ],
        default: [],
      },
      ctaTitle: { type: String, trim: true, default: '' },
      ctaDescription: { type: String, trim: true, default: '' },
    },
    announcementBar: {
      enabled: { type: Boolean, default: true },
      label: { type: String, trim: true, default: 'IMPORTANT UPDATES' },
      fallbackText: { type: String, trim: true, default: '' },
      ctaText: { type: String, trim: true, default: 'View Details' },
      ctaLink: { type: String, trim: true, default: '/admissions' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteSetting', siteSettingSchema);
