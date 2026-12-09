const Announcement = require('../models/Announcement');
const { ApiError, asyncHandler } = require('../middleware/errorMiddleware');
const { uploadToStorage, deleteFromStorage } = require('../middleware/uploadMiddleware');
const { sanitizeString, escapeRegex } = require('../utils/sanitize');
const { logActivity } = require('../utils/activityLogger');

const getAnnouncements = asyncHandler(async (req, res) => {
  const { type, category, search, limit, includeAll, featured } = req.query;
  const isAdmin = req.user?.role === 'admin' && includeAll === 'true';

  const filter = {};
  if (!isAdmin) {
    const now = new Date();
    filter.status = 'published';
    filter.isActive = true;
    filter.$and = [
      { $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }] },
    ];
  }

  if (type && type !== 'all') {
    filter.type = type.toLowerCase();
  }
  if (category && category !== 'all') {
    filter.category = new RegExp(`^${escapeRegex(category)}$`, 'i');
  }
  if (featured === 'true') {
    filter.isFeatured = true;
  }
  if (search) {
    const regex = new RegExp(escapeRegex(sanitizeString(search, 100)), 'i');
    const searchOr = [{ title: regex }, { body: regex }, { category: regex }];
    if (filter.$and) {
      filter.$and.push({ $or: searchOr });
    } else {
      filter.$or = searchOr;
    }
  }

  let query = Announcement.find(filter).sort({ isFeatured: -1, publishedAt: -1, createdAt: -1 });
  const limitNum = limit ? Math.min(100, Math.max(1, parseInt(limit, 10))) : 0;
  if (limitNum > 0) {
    query = query.limit(limitNum);
  }

  const items = await query.lean();

  res.json({
    success: true,
    count: items.length,
    data: items,
  });
});

const getAnnouncement = asyncHandler(async (req, res) => {
  const item = await Announcement.findById(req.params.id).lean();
  if (!item) {
    throw new ApiError(404, 'Announcement not found');
  }
  if (req.user?.role !== 'admin') {
    const expired = item.expiresAt && new Date(item.expiresAt) <= new Date();
    if (item.status !== 'published' || !item.isActive || expired) {
      throw new ApiError(404, 'Announcement not found');
    }
  }
  res.json({ success: true, data: item });
});

const createAnnouncement = asyncHandler(async (req, res) => {
  const title = sanitizeString(req.body.title || '', 200);
  const body = sanitizeString(req.body.body || '', 5000);

  if (!title || !body) {
    throw new ApiError(400, 'Title and content body are required');
  }

  const payload = {
    title,
    body,
    type: req.body.type || 'general',
    category: sanitizeString(req.body.category || 'General', 80),
    priority: req.body.priority || 'normal',
    publishedAt: req.body.publishedAt ? new Date(req.body.publishedAt) : new Date(),
    expiresAt: req.body.expiresAt ? new Date(req.body.expiresAt) : null,
    isFeatured: req.body.isFeatured === true || req.body.isFeatured === 'true',
    isActive: req.body.isActive !== undefined ? (req.body.isActive === true || req.body.isActive === 'true') : true,
    status: req.body.status === 'draft' ? 'draft' : 'published',
  };

  let uploadedAttachment = null;
  if (req.file) {
    const media = await uploadToStorage(req.file, 'announcements');
    uploadedAttachment = {
      ...media,
      name: req.file.originalname,
    };
    payload.attachment = uploadedAttachment;
  } else if (req.body.attachment?.url) {
    payload.attachment = {
      url: sanitizeString(req.body.attachment.url, 500),
      publicId: sanitizeString(req.body.attachment.publicId || '', 300),
      name: sanitizeString(req.body.attachment.name || 'Attachment', 200),
    };
  }

  try {
    const created = await Announcement.create(payload);
    await logActivity({
      req,
      action: 'CREATE',
      resource: 'Announcement',
      resourceId: created._id,
      summary: `Created announcement "${created.title}"`,
    });
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    if (uploadedAttachment?.publicId) {
      await deleteFromStorage(uploadedAttachment.publicId);
    }
    throw err;
  }
});

const updateAnnouncement = asyncHandler(async (req, res) => {
  const existing = await Announcement.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, 'Announcement not found');
  }

  const oldPublicId = existing.attachment?.publicId;
  let newAttachment = null;

  if (req.body.title !== undefined) existing.title = sanitizeString(req.body.title, 200);
  if (req.body.body !== undefined) existing.body = sanitizeString(req.body.body, 5000);
  if (req.body.type !== undefined) existing.type = req.body.type;
  if (req.body.category !== undefined) existing.category = sanitizeString(req.body.category, 80);
  if (req.body.priority !== undefined) existing.priority = req.body.priority;
  if (req.body.publishedAt !== undefined) existing.publishedAt = new Date(req.body.publishedAt);
  if (req.body.expiresAt !== undefined) {
    existing.expiresAt = req.body.expiresAt ? new Date(req.body.expiresAt) : null;
  }
  if (req.body.isFeatured !== undefined) {
    existing.isFeatured = req.body.isFeatured === true || req.body.isFeatured === 'true';
  }
  if (req.body.isActive !== undefined) {
    existing.isActive = req.body.isActive === true || req.body.isActive === 'true';
  }
  if (req.body.status !== undefined) existing.status = req.body.status;

  if (req.file) {
    const media = await uploadToStorage(req.file, 'announcements');
    newAttachment = { ...media, name: req.file.originalname };
    existing.attachment = newAttachment;
  } else if (req.body.removeAttachment === true || req.body.removeAttachment === 'true') {
    existing.attachment = { url: '', publicId: '', name: '' };
  }

  try {
    await existing.save();
    if (
      oldPublicId &&
      ((newAttachment && newAttachment.publicId !== oldPublicId) ||
        req.body.removeAttachment === true ||
        req.body.removeAttachment === 'true')
    ) {
      await deleteFromStorage(oldPublicId);
    }

    await logActivity({
      req,
      action: 'UPDATE',
      resource: 'Announcement',
      resourceId: existing._id,
      summary: `Updated announcement "${existing.title}"`,
    });

    res.json({ success: true, data: existing });
  } catch (err) {
    if (newAttachment?.publicId) {
      await deleteFromStorage(newAttachment.publicId);
    }
    throw err;
  }
});

const deleteAnnouncement = asyncHandler(async (req, res) => {
  const existing = await Announcement.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, 'Announcement not found');
  }

  if (existing.attachment?.publicId) {
    await deleteFromStorage(existing.attachment.publicId);
  }
  await existing.deleteOne();

  await logActivity({
    req,
    action: 'DELETE',
    resource: 'Announcement',
    resourceId: req.params.id,
    summary: `Deleted announcement "${existing.title}"`,
  });

  res.json({ success: true, message: 'Announcement deleted successfully' });
});

module.exports = {
  getAnnouncements,
  getAnnouncement,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
};
