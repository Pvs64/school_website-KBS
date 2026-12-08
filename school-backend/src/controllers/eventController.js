const mongoose = require('mongoose');
const Event = require('../models/Event');
const { ApiError, asyncHandler } = require('../middleware/errorMiddleware');
const { uploadToStorage, deleteFromStorage } = require('../middleware/uploadMiddleware');
const { slugify, sanitizeString, escapeRegex } = require('../utils/sanitize');
const { logActivity } = require('../utils/activityLogger');

const ensureUniqueSlug = async (baseTitle, excludeId = null) => {
  const baseSlug = slugify(baseTitle);
  let candidate = baseSlug;
  let suffix = 1;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const query = excludeId
      ? { slug: candidate, _id: { $ne: excludeId } }
      : { slug: candidate };
    const exists = await Event.exists(query);
    if (!exists) return candidate;
    suffix += 1;
    candidate = `${baseSlug}-${suffix}`;
  }
};

const getEvents = asyncHandler(async (req, res) => {
  const { category, status, search, includeAll, featured } = req.query;
  const isAdmin = req.user?.role === 'admin' && includeAll === 'true';

  const filter = isAdmin ? {} : { isPublished: true };
  if (category && category !== 'all' && category !== 'All') {
    filter.category = category;
  }
  if (status && status !== 'all') {
    filter.status = status;
  }
  if (featured === 'true') {
    filter.isFeatured = true;
  }
  if (search) {
    const regex = new RegExp(escapeRegex(sanitizeString(search, 100)), 'i');
    filter.$or = [{ title: regex }, { description: regex }, { venue: regex }, { category: regex }];
  }

  const events = await Event.find(filter)
    .populate('galleryAlbumId', 'title slug coverImage eventDate isPublished')
    .sort({ eventDate: -1 })
    .lean();

  res.json({
    success: true,
    count: events.length,
    data: events,
  });
});

const getEventById = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const query = mongoose.Types.ObjectId.isValid(idOrSlug)
    ? { $or: [{ _id: idOrSlug }, { slug: idOrSlug }] }
    : { slug: idOrSlug };

  const event = await Event.findOne(query)
    .populate('galleryAlbumId', 'title slug coverImage eventDate photos isPublished')
    .lean();

  if (!event || (!event.isPublished && req.user?.role !== 'admin')) {
    throw new ApiError(404, 'Event not found');
  }
  res.json({ success: true, data: event });
});

const createEvent = asyncHandler(async (req, res) => {
  const title = sanitizeString(req.body.title || '', 160);
  if (!title || !req.body.eventDate) {
    throw new ApiError(400, 'Event title and event date are required');
  }

  const slug = await ensureUniqueSlug(req.body.slug || title);
  const eventDate = new Date(req.body.eventDate);
  const inferredStatus =
    req.body.status || (eventDate >= new Date(new Date().setHours(0, 0, 0, 0)) ? 'upcoming' : 'completed');

  const payload = {
    title,
    slug,
    description: sanitizeString(req.body.description || '', 3000),
    eventDate,
    endDate: req.body.endDate ? new Date(req.body.endDate) : null,
    timeLabel: sanitizeString(req.body.timeLabel || '', 100),
    venue: sanitizeString(req.body.venue || '', 200),
    category: req.body.category || 'Academic',
    registrationInfo: sanitizeString(req.body.registrationInfo || '', 500),
    externalLink: sanitizeString(req.body.externalLink || '', 500),
    status: inferredStatus,
    highlight: req.body.highlight === true || req.body.highlight === 'true',
    isPublished: req.body.isPublished !== undefined ? (req.body.isPublished === true || req.body.isPublished === 'true') : true,
    isFeatured: req.body.isFeatured === true || req.body.isFeatured === 'true',
    galleryAlbumId: req.body.galleryAlbumId || null,
  };

  let uploadedCover = null;
  if (req.file) {
    uploadedCover = await uploadToStorage(req.file, 'events');
    payload.coverImage = uploadedCover;
  } else if (req.body.coverImage?.url) {
    payload.coverImage = {
      url: sanitizeString(req.body.coverImage.url, 500),
      publicId: sanitizeString(req.body.coverImage.publicId || '', 300),
    };
  }

  try {
    const created = await Event.create(payload);
    await logActivity({
      req,
      action: 'CREATE',
      resource: 'Event',
      resourceId: created._id,
      summary: `Created event "${created.title}"`,
    });
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    if (uploadedCover?.publicId) {
      await deleteFromStorage(uploadedCover.publicId);
    }
    throw err;
  }
});

const updateEvent = asyncHandler(async (req, res) => {
  const existing = await Event.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, 'Event not found');
  }

  const oldCoverId = existing.coverImage?.publicId;
  let newCover = null;

  if (req.body.title !== undefined) existing.title = sanitizeString(req.body.title, 160);
  if (req.body.description !== undefined) existing.description = sanitizeString(req.body.description, 3000);
  if (req.body.eventDate !== undefined) existing.eventDate = new Date(req.body.eventDate);
  if (req.body.endDate !== undefined) existing.endDate = req.body.endDate ? new Date(req.body.endDate) : null;
  if (req.body.timeLabel !== undefined) existing.timeLabel = sanitizeString(req.body.timeLabel, 100);
  if (req.body.venue !== undefined) existing.venue = sanitizeString(req.body.venue, 200);
  if (req.body.category !== undefined) existing.category = req.body.category;
  if (req.body.registrationInfo !== undefined) existing.registrationInfo = sanitizeString(req.body.registrationInfo, 500);
  if (req.body.externalLink !== undefined) existing.externalLink = sanitizeString(req.body.externalLink, 500);
  if (req.body.status !== undefined) existing.status = req.body.status;
  if (req.body.highlight !== undefined) existing.highlight = req.body.highlight === true || req.body.highlight === 'true';
  if (req.body.isPublished !== undefined) existing.isPublished = req.body.isPublished === true || req.body.isPublished === 'true';
  if (req.body.isFeatured !== undefined) existing.isFeatured = req.body.isFeatured === true || req.body.isFeatured === 'true';
  if (req.body.galleryAlbumId !== undefined) existing.galleryAlbumId = req.body.galleryAlbumId || null;

  if (req.file) {
    newCover = await uploadToStorage(req.file, 'events');
    existing.coverImage = newCover;
  } else if (req.body.removeCover === true || req.body.removeCover === 'true') {
    existing.coverImage = { url: '', publicId: '' };
  }

  try {
    await existing.save();
    if (
      oldCoverId &&
      ((newCover && newCover.publicId !== oldCoverId) ||
        req.body.removeCover === true ||
        req.body.removeCover === 'true')
    ) {
      await deleteFromStorage(oldCoverId);
    }

    await logActivity({
      req,
      action: 'UPDATE',
      resource: 'Event',
      resourceId: existing._id,
      summary: `Updated event "${existing.title}"`,
    });

    res.json({ success: true, data: existing });
  } catch (err) {
    if (newCover?.publicId) {
      await deleteFromStorage(newCover.publicId);
    }
    throw err;
  }
});

const deleteEvent = asyncHandler(async (req, res) => {
  const existing = await Event.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, 'Event not found');
  }

  if (existing.coverImage?.publicId) {
    await deleteFromStorage(existing.coverImage.publicId);
  }
  await existing.deleteOne();

  await logActivity({
    req,
    action: 'DELETE',
    resource: 'Event',
    resourceId: req.params.id,
    summary: `Deleted event "${existing.title}"`,
  });

  res.json({ success: true, message: 'Event deleted successfully' });
});

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
};
