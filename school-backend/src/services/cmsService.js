const SiteSetting = require('../models/SiteSetting');
const AboutContent = require('../models/AboutContent');
const AcademicContent = require('../models/AcademicContent');
const AdmissionContent = require('../models/AdmissionContent');
const { ApiError } = require('../middleware/errorMiddleware');
const { sanitizeUrl, stripEmojis } = require('../utils/sanitize');

const stripEmojisDeep = (input) => {
  if (typeof input === 'string') return stripEmojis(input);
  if (Array.isArray(input)) return input.map(stripEmojisDeep);
  if (input && typeof input === 'object' && !(input instanceof Date)) {
    const out = {};
    for (const [k, v] of Object.entries(input)) {
      out[k] = stripEmojisDeep(v);
    }
    return out;
  }
  return input;
};

const ALLOWED_FIELDS = {
  SiteSetting: [
    'schoolName',
    'tagline',
    'affiliationText',
    'logo',
    'contact',
    'socialLinks',
    'footer',
    'homepage',
    'announcementBar',
  ],
  AboutContent: [
    'heroEyebrow',
    'heroTitle',
    'heroHighlight',
    'heroDescription',
    'quickFacts',
    'schoolIntroduction',
    'missionTitle',
    'missionText',
    'visionTitle',
    'visionText',
    'historyTitle',
    'historyText',
    'coreValues',
    'infrastructureHighlights',
    'achievements',
    'ctaTitle',
    'ctaDescription',
  ],
  AcademicContent: [
    'heroBadge',
    'heroTitle',
    'heroHighlight',
    'heroDescription',
    'highlights',
    'wings',
    'methodologyTitle',
    'methodologyDescription',
    'facilities',
    'evaluationTerms',
    'achievements',
    'calendarSummary',
    'documents',
    'faqs',
  ],
  AdmissionContent: [
    'academicYear',
    'heroBadge',
    'heroTitle',
    'heroHighlight',
    'heroDescription',
    'heroStats',
    'steps',
    'classGroups',
    'documentSections',
    'ageCriteria',
    'showFees',
    'feeCategories',
    'importantDates',
    'notices',
    'documents',
    'enquiryContactText',
  ],
};

const MODELS = {
  SiteSetting,
  AboutContent,
  AcademicContent,
  AdmissionContent,
};

const sanitizeCmsPayload = (resourceName, rawBody = {}) => {
  const allowed = ALLOWED_FIELDS[resourceName] || [];
  const payload = {};
  for (const field of allowed) {
    if (rawBody[field] !== undefined) {
      payload[field] = stripEmojisDeep(rawBody[field]);
    }
  }

  if (resourceName === 'SiteSetting') {
    if (payload.logo?.url !== undefined) {
      payload.logo = { ...payload.logo, url: sanitizeUrl(payload.logo.url) };
    }
    if (payload.contact?.mapEmbedUrl !== undefined) {
      payload.contact = {
        ...payload.contact,
        mapEmbedUrl: sanitizeUrl(payload.contact.mapEmbedUrl),
      };
    }
    if (payload.socialLinks) {
      for (const key of ['facebook', 'instagram', 'youtube', 'linkedin', 'twitter']) {
        if (payload.socialLinks[key] !== undefined) {
          payload.socialLinks[key] = sanitizeUrl(payload.socialLinks[key]);
        }
      }
    }
    if (Array.isArray(payload.homepage?.heroImages)) {
      payload.homepage.heroImages = payload.homepage.heroImages.map((img) => ({
        ...img,
        url: sanitizeUrl(img.url),
      }));
    }
  }

  if (
    (resourceName === 'AcademicContent' || resourceName === 'AdmissionContent') &&
    Array.isArray(payload.documents)
  ) {
    payload.documents = payload.documents
      .map((doc) => ({ ...doc, fileUrl: sanitizeUrl(doc.fileUrl) }))
      .filter((doc) => Boolean(doc.fileUrl));
  }

  return payload;
};

const getSingletonContent = async (resourceName) => {
  const Model = MODELS[resourceName];
  if (!Model) throw new ApiError(500, `Unknown CMS resource: ${resourceName}`);
  const doc = await Model.findOne({ key: 'main' }).select('-__v').lean();
  if (!doc) {
    throw new ApiError(404, `${resourceName} has not been initialized in database`);
  }
  return doc;
};

const updateSingletonContent = async (resourceName, rawBody = {}) => {
  const Model = MODELS[resourceName];
  if (!Model) throw new ApiError(500, `Unknown CMS resource: ${resourceName}`);
  const updatePayload = sanitizeCmsPayload(resourceName, rawBody);

  return Model.findOneAndUpdate(
    { key: 'main' },
    { $set: updatePayload },
    { new: true, upsert: true, runValidators: true }
  );
};

module.exports = {
  ALLOWED_FIELDS,
  sanitizeCmsPayload,
  getSingletonContent,
  updateSingletonContent,
};
