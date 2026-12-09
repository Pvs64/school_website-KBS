const mongoose = require('mongoose');
const GalleryAlbum = require('../models/GalleryAlbum');
const Event = require('../models/Event');
const { withTransaction } = require('../utils/dbTransaction');
const { ApiError } = require('../middleware/errorMiddleware');
const { uploadToStorage } = require('../middleware/uploadMiddleware');
const { sanitizeString, sanitizeUrl, parseStringArray, escapeRegex } = require('../utils/sanitize');
const {
  ensureUniqueSlug,
  parsePagination,
  buildSearchOr,
  runWithUploadedMedia,
  updateWithMediaReplacement,
  deleteFromStorage,
} = require('./mediaAssetService');

const listAlbums = async (query, isAdminUser = false) => {
  const { category, search, includeAll } = query;
  const filter = isAdminUser && includeAll === 'true' ? {} : { isPublished: true };

  if (category && category !== 'all' && category !== 'All') {
    filter.category = new RegExp(`^${escapeRegex(category)}$`, 'i');
  }
  const searchOr = buildSearchOr(search, ['title', 'description', 'location', 'tags']);
  if (searchOr) filter.$or = searchOr;

  const { page, limit, skip } = parsePagination(query, 0, 100);
  const projection = isAdminUser && includeAll === 'true'
    ? '-__v'
    : 'title slug description category eventDate location coverImage tags isPublished createdAt photos._id photos.url photos.order';

  let dbQuery = GalleryAlbum.find(filter)
    .select(projection)
    .sort({ eventDate: -1, createdAt: -1 });
  if (limit > 0) dbQuery = dbQuery.skip(skip).limit(limit);

  const [items, total] = await Promise.all([dbQuery.lean(), GalleryAlbum.countDocuments(filter)]);
  return { items, total, page, limit };
};

const getAlbum = async (idOrSlug, isAdminUser = false) => {
  const query = mongoose.Types.ObjectId.isValid(idOrSlug)
    ? { $or: [{ _id: idOrSlug }, { slug: idOrSlug }] }
    : { slug: idOrSlug };

  const album = await GalleryAlbum.findOne(query).select('-__v').lean();
  if (!album || (!album.isPublished && !isAdminUser)) {
    throw new ApiError(404, 'Gallery album not found');
  }
  album.photos = [...(album.photos || [])].sort((a, b) => (a.order || 0) - (b.order || 0));
  return album;
};

const createAlbum = async (body, file) => {
  const title = sanitizeString(body.title || body.name || '', 160);
  if (!title) throw new ApiError(400, 'Album title is required');

  const slug = await ensureUniqueSlug(GalleryAlbum, body.slug || title);

  return runWithUploadedMedia({
    file,
    folder: 'gallery/covers',
    task: async (uploaded) => {
      const coverImage = uploaded
        ? uploaded
        : body.coverImage?.url
        ? {
            url: sanitizeUrl(body.coverImage.url, 500),
            publicId: sanitizeString(body.coverImage.publicId || '', 300),
          }
        : { url: '', publicId: '' };

      return GalleryAlbum.create({
        title,
        slug,
        description: sanitizeString(body.description || '', 2000),
        category: sanitizeString(body.category || 'Campus', 60),
        eventDate: body.eventDate ? new Date(body.eventDate) : new Date(),
        location: sanitizeString(body.location || '', 160),
        tags: parseStringArray(body.tags),
        isPublished: body.isPublished === true || body.isPublished === 'true',
        coverImage,
        photos: [],
      });
    },
  });
};

const updateAlbum = async (id, body, file) => {
  const album = await GalleryAlbum.findById(id);
  if (!album) throw new ApiError(404, 'Gallery album not found');

  return updateWithMediaReplacement({
    file,
    folder: 'gallery/covers',
    oldPublicId: album.coverImage?.publicId,
    task: async (uploaded) => {
      if (body.title !== undefined) {
        const newTitle = sanitizeString(body.title, 160);
        if (!newTitle) throw new ApiError(400, 'Album title cannot be empty');
        album.title = newTitle;
        if (body.regenerateSlug) {
          album.slug = await ensureUniqueSlug(GalleryAlbum, newTitle, album._id);
        }
      }
      if (body.description !== undefined) album.description = sanitizeString(body.description, 2000);
      if (body.category !== undefined) album.category = sanitizeString(body.category, 60);
      if (body.eventDate !== undefined) album.eventDate = new Date(body.eventDate);
      if (body.location !== undefined) album.location = sanitizeString(body.location, 160);
      if (body.tags !== undefined) album.tags = parseStringArray(body.tags);
      if (body.isPublished !== undefined) {
        album.isPublished = body.isPublished === true || body.isPublished === 'true';
      }

      if (uploaded) {
        album.coverImage = uploaded;
      } else if (body.coverImage && typeof body.coverImage === 'object') {
        album.coverImage = {
          url: sanitizeUrl(body.coverImage.url || '', 500),
          publicId: sanitizeString(body.coverImage.publicId || '', 300),
        };
      }

      if (Array.isArray(body.photosOrder)) {
        const orderMap = new Map(body.photosOrder.map((pid, idx) => [String(pid), idx]));
        album.photos.forEach((p) => {
          if (orderMap.has(String(p._id))) p.order = orderMap.get(String(p._id));
        });
        album.photos.sort((a, b) => (a.order || 0) - (b.order || 0));
      }

      await album.save();
      return album;
    },
  });
};

const addPhotosToAlbum = async (id, files, rawCaptions) => {
  const album = await GalleryAlbum.findById(id);
  if (!album) throw new ApiError(404, 'Gallery album not found');
  if (!files || files.length === 0) throw new ApiError(400, 'Please select at least one photo to upload');

  let captions = [];
  if (rawCaptions) {
    try {
      captions = JSON.parse(rawCaptions);
    } catch {
      captions = Array.isArray(rawCaptions) ? rawCaptions : [rawCaptions];
    }
  }

  const uploaded = [];
  try {
    const startOrder = album.photos.length;
    for (let i = 0; i < files.length; i += 1) {
      const media = await uploadToStorage(files[i], `gallery/albums/${album.slug}`);
      uploaded.push({
        url: media.url,
        publicId: media.publicId,
        caption: sanitizeString(captions[i] || '', 300),
        order: startOrder + i,
        uploadedAt: new Date(),
      });
    }

    album.photos.push(...uploaded);
    if (!album.coverImage?.url && uploaded[0]) {
      album.coverImage = { url: uploaded[0].url, publicId: uploaded[0].publicId };
    }
    await album.save();
    return { album, uploadedCount: uploaded.length };
  } catch (err) {
    await Promise.all(uploaded.map((p) => deleteFromStorage(p.publicId)));
    throw err;
  }
};

const updateAlbumPhoto = async (albumId, photoId, body, file) => {
  const album = await GalleryAlbum.findById(albumId);
  if (!album) throw new ApiError(404, 'Gallery album not found');

  const photo = album.photos.id(photoId);
  if (!photo) throw new ApiError(404, 'Photo not found in album');

  return updateWithMediaReplacement({
    file,
    folder: `gallery/albums/${album.slug}`,
    oldPublicId: photo.publicId,
    task: async (uploaded) => {
      if (uploaded) {
        photo.url = uploaded.url;
        photo.publicId = uploaded.publicId;
        photo.uploadedAt = new Date();
      }
      if (body.caption !== undefined) photo.caption = sanitizeString(body.caption, 300);
      if (body.order !== undefined) photo.order = Number(body.order) || 0;
      await album.save();
      return { album, photo };
    },
  });
};

const deleteAlbumPhoto = async (albumId, photoId) => {
  const album = await GalleryAlbum.findById(albumId);
  if (!album) throw new ApiError(404, 'Gallery album not found');

  const photo = album.photos.id(photoId);
  if (!photo) throw new ApiError(404, 'Photo not found in album');

  const removedPublicId = photo.publicId;
  photo.deleteOne();
  await album.save();

  if (removedPublicId && album.coverImage?.publicId !== removedPublicId) {
    await deleteFromStorage(removedPublicId);
  }
  return album;
};

const deleteAlbum = async (id) => {
  const album = await withTransaction(async (session) => {
    const opts = session ? { session } : {};
    const doc = await GalleryAlbum.findById(id, null, opts);
    if (!doc) throw new ApiError(404, 'Gallery album not found');

    await Event.updateMany(
      { galleryAlbumId: doc._id },
      { $set: { galleryAlbumId: null } },
      opts
    );
    await doc.deleteOne(opts);
    return doc;
  });

  const publicIds = new Set();
  if (album.coverImage?.publicId) publicIds.add(album.coverImage.publicId);
  (album.photos || []).forEach((p) => {
    if (p.publicId) publicIds.add(p.publicId);
  });

  await Promise.all([...publicIds].map((pid) => deleteFromStorage(pid)));
  return album;
};

module.exports = {
  listAlbums,
  getAlbum,
  createAlbum,
  updateAlbum,
  addPhotosToAlbum,
  updateAlbumPhoto,
  deleteAlbumPhoto,
  deleteAlbum,
};
