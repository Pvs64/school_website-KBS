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
const { uploadImage } = require('../middleware/uploadMiddleware');
const { validateObjectIdParam, validatePaginationQuery } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', optionalAuth, validatePaginationQuery(), getGalleryAlbums);
router.get('/:idOrSlug', optionalAuth, getGalleryAlbum);
router.post('/', requireAuth, requireAdmin, uploadImage.single('coverImage'), createGalleryAlbum);
router.put('/:id', requireAuth, requireAdmin, validateObjectIdParam('id'), uploadImage.single('coverImage'), updateGalleryAlbum);
router.delete('/:id', requireAuth, requireAdmin, validateObjectIdParam('id'), deleteGalleryAlbum);

router.post('/:id/photos', requireAuth, requireAdmin, validateObjectIdParam('id'), uploadImage.array('photos', 20), addAlbumPhotos);
router.put(
  '/:id/photos/:photoId',
  requireAuth,
  requireAdmin,
  validateObjectIdParam('id'),
  validateObjectIdParam('photoId'),
  uploadImage.single('photo'),
  updateAlbumPhoto
);
router.delete(
  '/:id/photos/:photoId',
  requireAuth,
  requireAdmin,
  validateObjectIdParam('id'),
  validateObjectIdParam('photoId'),
  deleteAlbumPhoto
);

module.exports = router;
