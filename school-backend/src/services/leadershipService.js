const Leadership = require('../models/Leadership');
const { ApiError } = require('../middleware/errorMiddleware');
const { sanitizeString, sanitizeUrl } = require('../utils/sanitize');
const {
  parsePagination,
  runWithUploadedMedia,
  updateWithMediaReplacement,
  deleteFromStorage,
} = require('./mediaAssetService');

const buildLeadershipPayload = (body) => {
  const payload = {};
  if (body.name !== undefined) payload.name = sanitizeString(body.name, 120);
  if (body.roleLabel !== undefined) payload.roleLabel = sanitizeString(body.roleLabel, 120);
  if (body.designation !== undefined) payload.designation = sanitizeString(body.designation, 120);
  if (body.qualifications !== undefined) payload.qualifications = sanitizeString(body.qualifications, 300);
  if (body.experience !== undefined) payload.experience = sanitizeString(body.experience, 120);
  if (body.message !== undefined) payload.message = sanitizeString(body.message, 3000);
  if (body.sinceLabel !== undefined) payload.sinceLabel = sanitizeString(body.sinceLabel, 120);
  if (body.align !== undefined && ['left', 'right'].includes(body.align)) payload.align = body.align;
  if (body.displayOrder !== undefined) payload.displayOrder = Number(body.displayOrder) || 0;
  if (body.isVisible !== undefined) {
    payload.isVisible = body.isVisible === true || body.isVisible === 'true';
  }
  return payload;
};

const listLeadership = async (query = {}, isAdminUser = false) => {
  const filter = isAdminUser && query.includeAll === 'true' ? {} : { isVisible: true };
  const { page, limit, skip } = parsePagination(query, 0, 100);
  let dbQuery = Leadership.find(filter).select('-__v').sort({ displayOrder: 1, createdAt: 1 });
  if (limit > 0) dbQuery = dbQuery.skip(skip).limit(limit);

  const [items, total] = await Promise.all([dbQuery.lean(), Leadership.countDocuments(filter)]);
  return { items, total, page, limit };
};

const createLeadership = async (body, file) => {
  const payload = buildLeadershipPayload(body);
  if (!payload.name || !payload.designation || !payload.message) {
    throw new ApiError(400, 'Name, designation, and message are required');
  }

  return runWithUploadedMedia({
    file,
    folder: 'leadership',
    task: async (uploaded) => {
      if (uploaded) {
        payload.photo = uploaded;
      } else if (body.photo?.url) {
        payload.photo = {
          url: sanitizeUrl(body.photo.url, 500),
          publicId: sanitizeString(body.photo.publicId || '', 300),
        };
      }
      return Leadership.create(payload);
    },
  });
};

const updateLeadership = async (id, body, file) => {
  const profile = await Leadership.findById(id);
  if (!profile) throw new ApiError(404, 'Leadership profile not found');

  const payload = buildLeadershipPayload(body);
  const shouldRemove = body.removePhoto === true || body.removePhoto === 'true';

  return updateWithMediaReplacement({
    file,
    folder: 'leadership',
    shouldRemove,
    oldPublicId: profile.photo?.publicId,
    task: async (uploaded) => {
      if (uploaded) {
        payload.photo = uploaded;
      } else if (shouldRemove) {
        payload.photo = { url: '', publicId: '' };
      } else if (body.photo && typeof body.photo === 'object') {
        payload.photo = {
          url: sanitizeUrl(body.photo.url || '', 500),
          publicId: sanitizeString(body.photo.publicId || '', 300),
        };
      }
      Object.assign(profile, payload);
      await profile.save();
      return profile;
    },
  });
};

const deleteLeadership = async (id) => {
  const profile = await Leadership.findById(id);
  if (!profile) throw new ApiError(404, 'Leadership profile not found');
  if (profile.photo?.publicId) {
    await deleteFromStorage(profile.photo.publicId);
  }
  await profile.deleteOne();
  return profile;
};

module.exports = {
  listLeadership,
  createLeadership,
  updateLeadership,
  deleteLeadership,
};
