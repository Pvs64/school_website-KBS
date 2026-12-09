const Announcement = require('../models/Announcement');
const { ApiError } = require('../middleware/errorMiddleware');
const { sanitizeString, sanitizeUrl, escapeRegex } = require('../utils/sanitize');
const {
  parsePagination,
  buildSearchOr,
  runWithUploadedMedia,
  updateWithMediaReplacement,
  deleteFromStorage,
} = require('./mediaAssetService');

const listAnnouncements = async (query, isAdminUser = false) => {
  const { type, category, search, includeAll, featured } = query;
  const showAll = isAdminUser && includeAll === 'true';

  const filter = {};
  if (!showAll) {
    const now = new Date();
    filter.status = 'published';
    filter.isActive = true;
    filter.$and = [{ $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }] }];
  }

  if (type && type !== 'all') filter.type = type.toLowerCase();
  if (category && category !== 'all') {
    filter.category = new RegExp(`^${escapeRegex(category)}$`, 'i');
  }
  if (featured === 'true') filter.isFeatured = true;

  const searchOr = buildSearchOr(search, ['title', 'body', 'category']);
  if (searchOr) {
    if (filter.$and) filter.$and.push({ $or: searchOr });
    else filter.$or = searchOr;
  }

  const { page, limit, skip } = parsePagination(query, 0, 100);
  let dbQuery = Announcement.find(filter)
    .select('-__v')
    .sort({ isFeatured: -1, publishedAt: -1, createdAt: -1 });
  if (limit > 0) dbQuery = dbQuery.skip(skip).limit(limit);

  const [items, total] = await Promise.all([dbQuery.lean(), Announcement.countDocuments(filter)]);
  return { items, total, page, limit };
};

const getAnnouncement = async (id, isAdminUser = false) => {
  const item = await Announcement.findById(id).select('-__v').lean();
  if (!item) throw new ApiError(404, 'Announcement not found');

  if (!isAdminUser) {
    const expired = item.expiresAt && new Date(item.expiresAt) <= new Date();
    if (item.status !== 'published' || !item.isActive || expired) {
      throw new ApiError(404, 'Announcement not found');
    }
  }
  return item;
};

const createAnnouncement = async (body, file) => {
  const title = sanitizeString(body.title || '', 200);
  const content = sanitizeString(body.body || '', 5000);
  if (!title || !content) throw new ApiError(400, 'Title and content body are required');

  return runWithUploadedMedia({
    file,
    folder: 'announcements',
    extraFields: file ? { name: file.originalname } : {},
    task: async (uploaded) => {
      const attachment = uploaded
        ? uploaded
        : body.attachment?.url
        ? {
            url: sanitizeUrl(body.attachment.url, 500),
            publicId: sanitizeString(body.attachment.publicId || '', 300),
            name: sanitizeString(body.attachment.name || 'Attachment', 200),
          }
        : undefined;

      return Announcement.create({
        title,
        body: content,
        type: body.type || 'general',
        category: sanitizeString(body.category || 'General', 80),
        priority: body.priority || 'normal',
        publishedAt: body.publishedAt ? new Date(body.publishedAt) : new Date(),
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
        isFeatured: body.isFeatured === true || body.isFeatured === 'true',
        isActive: body.isActive !== undefined ? (body.isActive === true || body.isActive === 'true') : true,
        status: body.status === 'draft' ? 'draft' : 'published',
        ...(attachment ? { attachment } : {}),
      });
    },
  });
};

const updateAnnouncement = async (id, body, file) => {
  const existing = await Announcement.findById(id);
  if (!existing) throw new ApiError(404, 'Announcement not found');

  const shouldRemove = body.removeAttachment === true || body.removeAttachment === 'true';

  return updateWithMediaReplacement({
    file,
    folder: 'announcements',
    shouldRemove,
    oldPublicId: existing.attachment?.publicId,
    extraFields: file ? { name: file.originalname } : {},
    task: async (uploaded) => {
      if (body.title !== undefined) existing.title = sanitizeString(body.title, 200);
      if (body.body !== undefined) existing.body = sanitizeString(body.body, 5000);
      if (body.type !== undefined) existing.type = body.type;
      if (body.category !== undefined) existing.category = sanitizeString(body.category, 80);
      if (body.priority !== undefined) existing.priority = body.priority;
      if (body.publishedAt !== undefined) existing.publishedAt = new Date(body.publishedAt);
      if (body.expiresAt !== undefined) existing.expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;
      if (body.isFeatured !== undefined) existing.isFeatured = body.isFeatured === true || body.isFeatured === 'true';
      if (body.isActive !== undefined) existing.isActive = body.isActive === true || body.isActive === 'true';
      if (body.status !== undefined) existing.status = body.status;

      if (uploaded) existing.attachment = uploaded;
      else if (shouldRemove) existing.attachment = { url: '', publicId: '', name: '' };

      await existing.save();
      return existing;
    },
  });
};

const deleteAnnouncement = async (id) => {
  const existing = await Announcement.findById(id);
  if (!existing) throw new ApiError(404, 'Announcement not found');
  if (existing.attachment?.publicId) {
    await deleteFromStorage(existing.attachment.publicId);
  }
  await existing.deleteOne();
  return existing;
};

module.exports = {
  listAnnouncements,
  getAnnouncement,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
};
