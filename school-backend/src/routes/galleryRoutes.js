const express = require('express');
const {
  getGalleryAlbums,
  getGalleryAlbum,
  createGalleryAlbum,
  updateGalleryAlbum,
  addAlbumPhotos,
  updateAlbumPhoto,
  deleteAlbumPhoto,
  deleteGalleryAlbum,
} = require('../controllers/galleryController');
const { requireAuth, requireAdmin, optionalAuth } = require('../middleware/authMiddleware');
const { cacheResponse, invalidateCache } = require('../middleware/cacheMiddleware');
const { idempotency } = require('../middleware/idempotencyMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');
const { validateObjectIdParam, validatePaginationQuery } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', optionalAuth, cacheResponse('gallery', 120), validatePaginationQuery(), getGalleryAlbums);
router.get('/:idOrSlug', optionalAuth, cacheResponse('gallery', 120), getGalleryAlbum);
router.post('/', requireAuth, requireAdmin, idempotency(), invalidateCache('gallery', 'events'), uploadImage.single('coverImage'), createGalleryAlbum);
router.put('/:id', requireAuth, requireAdmin, invalidateCache('gallery', 'events'), validateObjectIdParam('id'), uploadImage.single('coverImage'), updateGalleryAlbum);
router.delete('/:id', requireAuth, requireAdmin, invalidateCache('gallery', 'events'), validateObjectIdParam('id'), deleteGalleryAlbum);

router.post('/:id/photos', requireAuth, requireAdmin, invalidateCache('gallery', 'events'), validateObjectIdParam('id'), uploadImage.array('photos', 20), addAlbumPhotos);
router.put(
  '/:id/photos/:photoId',
  requireAuth,
  requireAdmin,
  invalidateCache('gallery', 'events'),
  validateObjectIdParam('id'),
  validateObjectIdParam('photoId'),
  uploadImage.single('photo'),
  updateAlbumPhoto
);
router.delete(
  '/:id/photos/:photoId',
  requireAuth,
  requireAdmin,
  invalidateCache('gallery', 'events'),
  validateObjectIdParam('id'),
  validateObjectIdParam('photoId'),
  deleteAlbumPhoto
);

module.exports = router;
