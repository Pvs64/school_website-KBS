const Leadership = require('../models/Leadership');
const { ApiError, asyncHandler } = require('../middleware/errorMiddleware');
const { uploadToStorage, deleteFromStorage } = require('../middleware/uploadMiddleware');
const { sanitizeString } = require('../utils/sanitize');
const { logActivity } = require('../utils/activityLogger');

const getLeadership = asyncHandler(async (req, res) => {
  const isAdmin = req.user?.role === 'admin' && req.query.includeAll === 'true';
  const filter = isAdmin ? {} : { isVisible: true };

  const profiles = await Leadership.find(filter)
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean();

  res.json({
    success: true,
    count: profiles.length,
    data: profiles,
  });
});

const buildLeadershipPayload = (body) => {
  const payload = {};
  if (body.name !== undefined) payload.name = sanitizeString(body.name, 120);
  if (body.roleLabel !== undefined) payload.roleLabel = sanitizeString(body.roleLabel, 120);
  if (body.designation !== undefined) payload.designation = sanitizeString(body.designation, 120);
  if (body.qualifications !== undefined) payload.qualifications = sanitizeString(body.qualifications, 300);
  if (body.experience !== undefined) payload.experience = sanitizeString(body.experience, 120);
  if (body.message !== undefined) payload.message = sanitizeString(body.message, 3000);
  if (body.sinceLabel !== undefined) payload.sinceLabel = sanitizeString(body.sinceLabel, 120);
  if (body.align !== undefined && ['left', 'right'].includes(body.align)) {
    payload.align = body.align;
  }
  if (body.displayOrder !== undefined) payload.displayOrder = Number(body.displayOrder) || 0;
  if (body.isVisible !== undefined) {
    payload.isVisible = body.isVisible === true || body.isVisible === 'true';
  }
  return payload;
};

const createLeadership = asyncHandler(async (req, res) => {
  const payload = buildLeadershipPayload(req.body);
  if (!payload.name || !payload.designation || !payload.message) {
    throw new ApiError(400, 'Name, designation, and message are required');
  }

  let uploadedPhoto = null;
  if (req.file) {
    uploadedPhoto = await uploadToStorage(req.file, 'leadership');
    payload.photo = uploadedPhoto;
  } else if (req.body.photo?.url) {
    payload.photo = {
      url: sanitizeString(req.body.photo.url, 500),
      publicId: sanitizeString(req.body.photo.publicId || '', 300),
    };
  }

  try {
    const profile = await Leadership.create(payload);
    await logActivity({
      req,
      action: 'CREATE',
      resource: 'Leadership',
      resourceId: profile._id,
      summary: `Added leadership profile for ${profile.name}`,
    });
    res.status(201).json({ success: true, data: profile });
  } catch (err) {
    if (uploadedPhoto?.publicId) {
      await deleteFromStorage(uploadedPhoto.publicId);
    }
    throw err;
  }
});

const updateLeadership = asyncHandler(async (req, res) => {
  const profile = await Leadership.findById(req.params.id);
  if (!profile) {
    throw new ApiError(404, 'Leadership profile not found');
  }

  const payload = buildLeadershipPayload(req.body);
  const oldPublicId = profile.photo?.publicId;
  let newPhoto = null;

  if (req.file) {
    newPhoto = await uploadToStorage(req.file, 'leadership');
    payload.photo = newPhoto;
  } else if (req.body.removePhoto === true || req.body.removePhoto === 'true') {
    payload.photo = { url: '', publicId: '' };
  } else if (req.body.photo && typeof req.body.photo === 'object') {
    payload.photo = {
      url: sanitizeString(req.body.photo.url || '', 500),
      publicId: sanitizeString(req.body.photo.publicId || '', 300),
    };
  }

  try {
    Object.assign(profile, payload);
    await profile.save();

    if (
      oldPublicId &&
      ((newPhoto && newPhoto.publicId !== oldPublicId) ||
        req.body.removePhoto === true ||
        req.body.removePhoto === 'true' ||
        (payload.photo && payload.photo.publicId !== oldPublicId))
    ) {
      await deleteFromStorage(oldPublicId);
    }

    await logActivity({
      req,
      action: 'UPDATE',
      resource: 'Leadership',
      resourceId: profile._id,
      summary: `Updated leadership profile for ${profile.name}`,
    });

    res.json({ success: true, data: profile });
  } catch (err) {
    if (newPhoto?.publicId) {
      await deleteFromStorage(newPhoto.publicId);
    }
    throw err;
  }
});

const deleteLeadership = asyncHandler(async (req, res) => {
  const profile = await Leadership.findById(req.params.id);
  if (!profile) {
    throw new ApiError(404, 'Leadership profile not found');
  }

  if (profile.photo?.publicId) {
    await deleteFromStorage(profile.photo.publicId);
  }

  await profile.deleteOne();

  await logActivity({
    req,
    action: 'DELETE',
    resource: 'Leadership',
    resourceId: req.params.id,
    summary: `Deleted leadership profile for ${profile.name}`,
  });

  res.json({ success: true, message: 'Leadership profile deleted' });
});

module.exports = {
  getLeadership,
  createLeadership,
  updateLeadership,
  deleteLeadership,
};
