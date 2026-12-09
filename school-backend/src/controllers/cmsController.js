const cmsService = require('../services/cmsService');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { sendSuccess } = require('../utils/apiResponse');
const { logActivity } = require('../utils/activityLogger');

const createSingletonHandlers = (resourceName) => {
  const getSingleton = asyncHandler(async (req, res) => {
    const doc = await cmsService.getSingletonContent(resourceName);
    return sendSuccess(res, doc);
  });

  const updateSingleton = asyncHandler(async (req, res) => {
    const updated = await cmsService.updateSingletonContent(resourceName, req.body);

    await logActivity({
      req,
      action: 'UPDATE',
      resource: resourceName,
      resourceId: updated._id,
      summary: `Updated ${resourceName}`,
    });

    return sendSuccess(res, updated);
  });

  return { getSingleton, updateSingleton };
};

const siteSettingsHandlers = createSingletonHandlers('SiteSetting');
const aboutHandlers = createSingletonHandlers('AboutContent');
const academicHandlers = createSingletonHandlers('AcademicContent');
const admissionHandlers = createSingletonHandlers('AdmissionContent');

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
