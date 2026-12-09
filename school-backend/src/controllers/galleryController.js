const galleryService = require('../services/galleryService');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { sendSuccess, sendCreated, sendPaginated } = require('../utils/apiResponse');
const { logActivity } = require('../utils/activityLogger');

const getGalleryAlbums = asyncHandler(async (req, res) => {
  const isAdmin = req.user?.role === 'admin' && req.query.includeAll === 'true';
  const result = await galleryService.listAlbums(req.query, isAdmin);
  return sendPaginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
  });
});

const getGalleryAlbum = asyncHandler(async (req, res) => {
  const isAdmin = req.user?.role === 'admin';
  const album = await galleryService.getAlbum(req.params.idOrSlug, isAdmin);
  return sendSuccess(res, album);
});

const createGalleryAlbum = asyncHandler(async (req, res) => {
  const album = await galleryService.createAlbum(req.body, req.file);
  await logActivity({
    req,
    action: 'CREATE',
    resource: 'GalleryAlbum',
    resourceId: album._id,
    summary: `Created gallery album "${album.title}"`,
  });
  return sendCreated(res, album);
});

const updateGalleryAlbum = asyncHandler(async (req, res) => {
  const album = await galleryService.updateAlbum(req.params.id, req.body, req.file);
  await logActivity({
    req,
    action: 'UPDATE',
    resource: 'GalleryAlbum',
    resourceId: album._id,
    summary: `Updated gallery album "${album.title}"`,
  });
  return sendSuccess(res, album);
});

const addAlbumPhotos = asyncHandler(async (req, res) => {
  const { album, addedCount } = await galleryService.addPhotosToAlbum(
    req.params.id,
    req.files,
    req.body.captions
  );
  await logActivity({
    req,
    action: 'UPLOAD',
    resource: 'GalleryAlbum',
    resourceId: album._id,
    summary: `Added ${addedCount} photo(s) to album "${album.title}"`,
  });
  return sendCreated(res, album, `Added ${addedCount} photo(s)`);
});

const updateAlbumPhoto = asyncHandler(async (req, res) => {
  const album = await galleryService.updateAlbumPhoto(
    req.params.id,
    req.params.photoId,
    req.body,
    req.file
  );
  await logActivity({
    req,
    action: 'UPDATE',
    resource: 'GalleryPhoto',
    resourceId: req.params.photoId,
    summary: `Updated photo in album "${album.title}"`,
  });
  return sendSuccess(res, album);
});

const deleteAlbumPhoto = asyncHandler(async (req, res) => {
  const album = await galleryService.deleteAlbumPhoto(req.params.id, req.params.photoId);
  await logActivity({
    req,
    action: 'DELETE',
    resource: 'GalleryPhoto',
    resourceId: req.params.photoId,
    summary: `Removed photo from album "${album.title}"`,
  });
  return sendSuccess(res, album);
});

const deleteGalleryAlbum = asyncHandler(async (req, res) => {
  const album = await galleryService.deleteAlbum(req.params.id);
  await logActivity({
    req,
    action: 'DELETE',
    resource: 'GalleryAlbum',
    resourceId: req.params.id,
    summary: `Deleted gallery album "${album.title}"`,
  });
  return sendSuccess(res, undefined, { message: 'Gallery album deleted successfully' });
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
