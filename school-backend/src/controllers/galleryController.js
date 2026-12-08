const mongoose = require('mongoose');
const GalleryAlbum = require('../models/GalleryAlbum');
const { ApiError, asyncHandler } = require('../middleware/errorMiddleware');
const { uploadToStorage, deleteFromStorage } = require('../middleware/uploadMiddleware');
const { slugify, sanitizeString, parseStringArray, escapeRegex } = require('../utils/sanitize');
const { logActivity } = require('../utils/activityLogger');

const ensureUniqueSlug = async (baseTitle, excludeId = null) => {
  let baseSlug = slugify(baseTitle);
  let candidate = baseSlug;
  let suffix = 1;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const query = excludeId
      ? { slug: candidate, _id: { $ne: excludeId } }
      : { slug: candidate };
    const exists = await GalleryAlbum.exists(query);
    if (!exists) return candidate;
    suffix += 1;
    candidate = `${baseSlug}-${suffix}`;
  }
};

const getGalleryAlbums = asyncHandler(async (req, res) => {
  const { category, search, includeAll, page, limit } = req.query;
  const isAdmin = req.user?.role === 'admin' && includeAll === 'true';

  const filter = isAdmin ? {} : { isPublished: true };
  if (category && category !== 'all' && category !== 'All') {
    filter.category = new RegExp(`^${escapeRegex(category)}$`, 'i');
  }
  if (search) {
    const regex = new RegExp(escapeRegex(sanitizeString(search, 100)), 'i');
    filter.$or = [{ title: regex }, { description: regex }, { location: regex }, { tags: regex }];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = limit ? Math.min(100, Math.max(1, parseInt(limit, 10))) : 0;

  let query = GalleryAlbum.find(filter).sort({ eventDate: -1, createdAt: -1 });
  if (limitNum > 0) {
    query = query.skip((pageNum - 1) * limitNum).limit(limitNum);
  }

  const [albums, total] = await Promise.all([query.lean(), GalleryAlbum.countDocuments(filter)]);

  res.json({
    success: true,
    count: albums.length,
    total,
    page: pageNum,
    pages: limitNum > 0 ? Math.ceil(total / limitNum) : 1,
    data: albums,
  });
});

const getGalleryAlbum = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const query = mongoose.Types.ObjectId.isValid(idOrSlug)
    ? { $or: [{ _id: idOrSlug }, { slug: idOrSlug }] }
    : { slug: idOrSlug };

  const album = await GalleryAlbum.findOne(query).lean();
  if (!album || (!album.isPublished && req.user?.role !== 'admin')) {
    throw new ApiError(404, 'Gallery album not found');
  }

  album.photos = [...(album.photos || [])].sort((a, b) => (a.order || 0) - (b.order || 0));

  res.json({ success: true, data: album });
});

const createGalleryAlbum = asyncHandler(async (req, res) => {
  const title = sanitizeString(req.body.title || req.body.name || '', 160);
  if (!title) {
    throw new ApiError(400, 'Album title is required');
  }

  const slug = await ensureUniqueSlug(req.body.slug || title);
  const payload = {
    title,
    slug,
    description: sanitizeString(req.body.description || '', 2000),
    category: sanitizeString(req.body.category || 'Campus', 60),
    eventDate: req.body.eventDate ? new Date(req.body.eventDate) : new Date(),
    location: sanitizeString(req.body.location || '', 160),
    tags: parseStringArray(req.body.tags),
    isPublished: req.body.isPublished === true || req.body.isPublished === 'true',
    coverImage: req.body.coverImage?.url
      ? {
          url: sanitizeString(req.body.coverImage.url, 500),
          publicId: sanitizeString(req.body.coverImage.publicId || '', 300),
        }
      : { url: '', publicId: '' },
    photos: [],
  };

  let uploadedCover = null;
  if (req.file) {
    uploadedCover = await uploadToStorage(req.file, 'gallery/covers');
    payload.coverImage = uploadedCover;
  }

  try {
    const album = await GalleryAlbum.create(payload);
    await logActivity({
      req,
      action: 'CREATE',
      resource: 'GalleryAlbum',
      resourceId: album._id,
      summary: `Created gallery album "${album.title}"`,
    });
    res.status(201).json({ success: true, data: album });
  } catch (err) {
    if (uploadedCover?.publicId) {
      await deleteFromStorage(uploadedCover.publicId);
    }
    throw err;
  }
});

const updateGalleryAlbum = asyncHandler(async (req, res) => {
  const album = await GalleryAlbum.findById(req.params.id);
  if (!album) {
    throw new ApiError(404, 'Gallery album not found');
  }

  const oldCoverPublicId = album.coverImage?.publicId;
  let newCover = null;

  if (req.body.title !== undefined) {
    const newTitle = sanitizeString(req.body.title, 160);
    if (!newTitle) throw new ApiError(400, 'Album title cannot be empty');
    album.title = newTitle;
    if (req.body.regenerateSlug) {
      album.slug = await ensureUniqueSlug(newTitle, album._id);
    }
  }
  if (req.body.description !== undefined) album.description = sanitizeString(req.body.description, 2000);
  if (req.body.category !== undefined) album.category = sanitizeString(req.body.category, 60);
  if (req.body.eventDate !== undefined) album.eventDate = new Date(req.body.eventDate);
  if (req.body.location !== undefined) album.location = sanitizeString(req.body.location, 160);
  if (req.body.tags !== undefined) album.tags = parseStringArray(req.body.tags);
  if (req.body.isPublished !== undefined) {
    album.isPublished = req.body.isPublished === true || req.body.isPublished === 'true';
  }

  if (req.file) {
    newCover = await uploadToStorage(req.file, 'gallery/covers');
    album.coverImage = newCover;
  } else if (req.body.coverImage && typeof req.body.coverImage === 'object') {
    album.coverImage = {
      url: sanitizeString(req.body.coverImage.url || '', 500),
      publicId: sanitizeString(req.body.coverImage.publicId || '', 300),
    };
  }

  if (Array.isArray(req.body.photosOrder)) {
    const orderMap = new Map(
      req.body.photosOrder.map((id, idx) => [String(id), idx])
    );
    album.photos.forEach((p) => {
      if (orderMap.has(String(p._id))) {
        p.order = orderMap.get(String(p._id));
      }
    });
    album.photos.sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  try {
    await album.save();
    if (oldCoverPublicId && newCover && newCover.publicId !== oldCoverPublicId) {
      await deleteFromStorage(oldCoverPublicId);
    }

    await logActivity({
      req,
      action: 'UPDATE',
      resource: 'GalleryAlbum',
      resourceId: album._id,
      summary: `Updated gallery album "${album.title}"`,
    });
    res.json({ success: true, data: album });
  } catch (err) {
    if (newCover?.publicId) {
      await deleteFromStorage(newCover.publicId);
    }
    throw err;
  }
});

const addAlbumPhotos = asyncHandler(async (req, res) => {
  const album = await GalleryAlbum.findById(req.params.id);
  if (!album) {
    throw new ApiError(404, 'Gallery album not found');
  }

  const files = req.files || [];
  if (files.length === 0) {
    throw new ApiError(400, 'Please select at least one photo to upload');
  }

  let captions = [];
  if (req.body.captions) {
    try {
      captions = JSON.parse(req.body.captions);
    } catch {
      captions = Array.isArray(req.body.captions) ? req.body.captions : [req.body.captions];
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

    await logActivity({
      req,
      action: 'UPLOAD',
      resource: 'GalleryAlbum',
      resourceId: album._id,
      summary: `Uploaded ${uploaded.length} photo(s) to "${album.title}"`,
    });

    res.status(201).json({ success: true, data: album });
  } catch (err) {
    await Promise.all(uploaded.map((p) => deleteFromStorage(p.publicId)));
    throw err;
  }
});

const updateAlbumPhoto = asyncHandler(async (req, res) => {
  const album = await GalleryAlbum.findById(req.params.id);
  if (!album) {
    throw new ApiError(404, 'Gallery album not found');
  }

  const photo = album.photos.id(req.params.photoId);
  if (!photo) {
    throw new ApiError(404, 'Photo not found in album');
  }

  const oldPublicId = photo.publicId;
  let replaced = null;

  if (req.file) {
    replaced = await uploadToStorage(req.file, `gallery/albums/${album.slug}`);
    photo.url = replaced.url;
    photo.publicId = replaced.publicId;
    photo.uploadedAt = new Date();
  }
  if (req.body.caption !== undefined) {
    photo.caption = sanitizeString(req.body.caption, 300);
  }
  if (req.body.order !== undefined) {
    photo.order = Number(req.body.order) || 0;
  }

  try {
    await album.save();
    if (oldPublicId && replaced && replaced.publicId !== oldPublicId) {
      await deleteFromStorage(oldPublicId);
    }

    await logActivity({
      req,
      action: 'UPDATE',
      resource: 'GalleryPhoto',
      resourceId: photo._id,
      summary: `Updated photo in album "${album.title}"`,
    });

    res.json({ success: true, data: album });
  } catch (err) {
    if (replaced?.publicId) {
      await deleteFromStorage(replaced.publicId);
    }
    throw err;
  }
});

const deleteAlbumPhoto = asyncHandler(async (req, res) => {
  const album = await GalleryAlbum.findById(req.params.id);
  if (!album) {
    throw new ApiError(404, 'Gallery album not found');
  }

  const photo = album.photos.id(req.params.photoId);
  if (!photo) {
    throw new ApiError(404, 'Photo not found in album');
  }

  const removedPublicId = photo.publicId;
  photo.deleteOne();
  await album.save();

  if (removedPublicId && album.coverImage?.publicId !== removedPublicId) {
    await deleteFromStorage(removedPublicId);
  }

  await logActivity({
    req,
    action: 'DELETE',
    resource: 'GalleryPhoto',
    resourceId: req.params.photoId,
    summary: `Removed photo from album "${album.title}"`,
  });

  res.json({ success: true, data: album });
});

const deleteGalleryAlbum = asyncHandler(async (req, res) => {
  const album = await GalleryAlbum.findById(req.params.id);
  if (!album) {
    throw new ApiError(404, 'Gallery album not found');
  }

  const publicIds = new Set();
  if (album.coverImage?.publicId) publicIds.add(album.coverImage.publicId);
  (album.photos || []).forEach((p) => {
    if (p.publicId) publicIds.add(p.publicId);
  });

  await album.deleteOne();
  await Promise.all([...publicIds].map((pid) => deleteFromStorage(pid)));

  await logActivity({
    req,
    action: 'DELETE',
    resource: 'GalleryAlbum',
    resourceId: req.params.id,
    summary: `Deleted gallery album "${album.title}"`,
  });

  res.json({ success: true, message: 'Gallery album deleted successfully' });
});

module.exports = {
  getGalleryAlbums,
  getGalleryAlbum,
  createGalleryAlbum,
  updateGalleryAlbum,
  addAlbumPhotos,
  updateAlbumPhoto,
  deleteAlbumPhoto,
  deleteGalleryAlbum,
};
