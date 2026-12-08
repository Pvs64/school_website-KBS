const SiteSetting = require('../models/SiteSetting');
const AboutContent = require('../models/AboutContent');
const AcademicContent = require('../models/AcademicContent');
const AdmissionContent = require('../models/AdmissionContent');
const { ApiError, asyncHandler } = require('../middleware/errorMiddleware');
const { logActivity } = require('../utils/activityLogger');

const createSingletonHandlers = (Model, resourceName) => {
  const getSingleton = asyncHandler(async (req, res) => {
    const doc = await Model.findOne({ key: 'main' }).lean();
    if (!doc) {
      throw new ApiError(404, `${resourceName} has not been initialized in database`);
    }
    res.json({ success: true, data: doc });
  });

  const updateSingleton = asyncHandler(async (req, res) => {
    const updatePayload = { ...req.body };
    delete updatePayload._id;
    delete updatePayload.key;
    delete updatePayload.createdAt;
    delete updatePayload.updatedAt;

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
