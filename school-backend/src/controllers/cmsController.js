const SiteSetting = require('../models/SiteSetting');
const AboutContent = require('../models/AboutContent');
const AcademicContent = require('../models/AcademicContent');
const AdmissionContent = require('../models/AdmissionContent');
const { ApiError, asyncHandler } = require('../middleware/errorMiddleware');
const { logActivity } = require('../utils/activityLogger');
const { sanitizeUrl } = require('../utils/sanitize');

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

const sanitizeCmsPayload = (resourceName, rawBody = {}) => {
  const allowed = ALLOWED_FIELDS[resourceName] || [];
  const payload = {};
  for (const field of allowed) {
    if (rawBody[field] !== undefined) {
      payload[field] = rawBody[field];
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

  if ((resourceName === 'AcademicContent' || resourceName === 'AdmissionContent') && Array.isArray(payload.documents)) {
    payload.documents = payload.documents
      .map((doc) => ({ ...doc, fileUrl: sanitizeUrl(doc.fileUrl) }))
      .filter((doc) => Boolean(doc.fileUrl));
  }

  return payload;
};

const createSingletonHandlers = (Model, resourceName) => {
  const getSingleton = asyncHandler(async (req, res) => {
    const doc = await Model.findOne({ key: 'main' }).lean();
    if (!doc) {
      throw new ApiError(404, `${resourceName} has not been initialized in database`);
    }
    res.json({ success: true, data: doc });
  });

  const updateSingleton = asyncHandler(async (req, res) => {
    const updatePayload = sanitizeCmsPayload(resourceName, req.body);

    const updated = await Model.findOneAndUpdate(
      { key: 'main' },
      { $set: updatePayload },
      { new: true, upsert: true, runValidators: true }
    );

    await logActivity({
      req,
      action: 'UPDATE',
      resource: resourceName,
      resourceId: updated._id,
      summary: `Updated ${resourceName}`,
    });

    res.json({ success: true, data: updated });
  });

  return { getSingleton, updateSingleton };
};

const siteSettingsHandlers = createSingletonHandlers(SiteSetting, 'SiteSetting');
const aboutHandlers = createSingletonHandlers(AboutContent, 'AboutContent');
const academicHandlers = createSingletonHandlers(AcademicContent, 'AcademicContent');
const admissionHandlers = createSingletonHandlers(AdmissionContent, 'AdmissionContent');

module.exports = {
  getSiteSettings: siteSettingsHandlers.getSingleton,
  updateSiteSettings: siteSettingsHandlers.updateSingleton,
  getAboutContent: aboutHandlers.getSingleton,
  updateAboutContent: aboutHandlers.updateSingleton,
  getAcademicContent: academicHandlers.getSingleton,
  updateAcademicContent: academicHandlers.updateSingleton,
  getAdmissionContent: admissionHandlers.getSingleton,
  updateAdmissionContent: admissionHandlers.updateSingleton,
};
