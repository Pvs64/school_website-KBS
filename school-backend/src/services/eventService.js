const mongoose = require('mongoose');
const Event = require('../models/Event');
const { ApiError } = require('../middleware/errorMiddleware');
const { sanitizeString, sanitizeUrl } = require('../utils/sanitize');
const {
  ensureUniqueSlug,
  parsePagination,
  buildSearchOr,
  runWithUploadedMedia,
  updateWithMediaReplacement,
  deleteFromStorage,
} = require('./mediaAssetService');

const listEvents = async (query, isAdminUser = false) => {
  const { category, status, search, includeAll, featured } = query;
  const filter = isAdminUser && includeAll === 'true' ? {} : { isPublished: true };

  if (category && category !== 'all' && category !== 'All') filter.category = category;
  if (status && status !== 'all') filter.status = status;
  if (featured === 'true') filter.isFeatured = true;

  const searchOr = buildSearchOr(search, ['title', 'description', 'venue', 'category']);
  if (searchOr) filter.$or = searchOr;

  const { page, limit, skip } = parsePagination(query, 0, 100);
  let dbQuery = Event.find(filter)
    .select('-__v')
    .populate('galleryAlbumId', 'title slug coverImage eventDate isPublished')
    .sort({ eventDate: -1 });

  if (limit > 0) dbQuery = dbQuery.skip(skip).limit(limit);

  const [items, total] = await Promise.all([dbQuery.lean(), Event.countDocuments(filter)]);
  return { items, total, page, limit };
};

const getEvent = async (idOrSlug, isAdminUser = false) => {
  const query = mongoose.Types.ObjectId.isValid(idOrSlug)
    ? { $or: [{ _id: idOrSlug }, { slug: idOrSlug }] }
    : { slug: idOrSlug };

  const event = await Event.findOne(query)
    .select('-__v')
    .populate('galleryAlbumId', 'title slug coverImage eventDate photos isPublished')
    .lean();

  if (!event || (!event.isPublished && !isAdminUser)) {
    throw new ApiError(404, 'Event not found');
  }
  return event;
};

const createEvent = async (body, file) => {
  const title = sanitizeString(body.title || '', 160);
  if (!title || !body.eventDate) {
    throw new ApiError(400, 'Event title and event date are required');
  }

  const slug = await ensureUniqueSlug(Event, body.slug || title);
  const eventDate = new Date(body.eventDate);
  const inferredStatus =
    body.status || (eventDate >= new Date(new Date().setHours(0, 0, 0, 0)) ? 'upcoming' : 'completed');

  return runWithUploadedMedia({
    file,
    folder: 'events',
    task: async (uploaded) => {
      const coverImage = uploaded
        ? uploaded
        : body.coverImage?.url
        ? {
            url: sanitizeUrl(body.coverImage.url, 500),
            publicId: sanitizeString(body.coverImage.publicId || '', 300),
          }
        : undefined;

      return Event.create({
        title,
        slug,
        description: sanitizeString(body.description || '', 3000),
        eventDate,
        endDate: body.endDate ? new Date(body.endDate) : null,
        timeLabel: sanitizeString(body.timeLabel || '', 100),
        venue: sanitizeString(body.venue || '', 200),
        category: body.category || 'Academic',
        registrationInfo: sanitizeString(body.registrationInfo || '', 500),
        externalLink: sanitizeUrl(body.externalLink || '', 500),
        status: inferredStatus,
        highlight: body.highlight === true || body.highlight === 'true',
        isPublished: body.isPublished !== undefined ? (body.isPublished === true || body.isPublished === 'true') : true,
        isFeatured: body.isFeatured === true || body.isFeatured === 'true',
        galleryAlbumId: body.galleryAlbumId || null,
        ...(coverImage ? { coverImage } : {}),
      });
    },
  });
};

const updateEvent = async (id, body, file) => {
  const existing = await Event.findById(id);
  if (!existing) throw new ApiError(404, 'Event not found');

  const shouldRemove = body.removeCover === true || body.removeCover === 'true';

  return updateWithMediaReplacement({
    file,
    folder: 'events',
    shouldRemove,
    oldPublicId: existing.coverImage?.publicId,
    task: async (uploaded) => {
      if (body.title !== undefined) existing.title = sanitizeString(body.title, 160);
      if (body.description !== undefined) existing.description = sanitizeString(body.description, 3000);
      if (body.eventDate !== undefined) existing.eventDate = new Date(body.eventDate);
      if (body.endDate !== undefined) existing.endDate = body.endDate ? new Date(body.endDate) : null;
      if (body.timeLabel !== undefined) existing.timeLabel = sanitizeString(body.timeLabel, 100);
      if (body.venue !== undefined) existing.venue = sanitizeString(body.venue, 200);
      if (body.category !== undefined) existing.category = body.category;
      if (body.registrationInfo !== undefined) existing.registrationInfo = sanitizeString(body.registrationInfo, 500);
      if (body.externalLink !== undefined) existing.externalLink = sanitizeUrl(body.externalLink, 500);
      if (body.status !== undefined) existing.status = body.status;
      if (body.highlight !== undefined) existing.highlight = body.highlight === true || body.highlight === 'true';
      if (body.isPublished !== undefined) existing.isPublished = body.isPublished === true || body.isPublished === 'true';
      if (body.isFeatured !== undefined) existing.isFeatured = body.isFeatured === true || body.isFeatured === 'true';
      if (body.galleryAlbumId !== undefined) existing.galleryAlbumId = body.galleryAlbumId || null;

      if (uploaded) existing.coverImage = uploaded;
      else if (shouldRemove) existing.coverImage = { url: '', publicId: '' };

      await existing.save();
      return existing;
    },
  });
};

const deleteEvent = async (id) => {
  const existing = await Event.findById(id);
  if (!existing) throw new ApiError(404, 'Event not found');
  if (existing.coverImage?.publicId) {
    await deleteFromStorage(existing.coverImage.publicId);
  }
  await existing.deleteOne();
  return existing;
};

module.exports = {
  listEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
};
