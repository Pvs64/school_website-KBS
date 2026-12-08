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

const router = express.Router();

router.get('/', optionalAuth, getGalleryAlbums);
router.get('/:idOrSlug', optionalAuth, getGalleryAlbum);
router.post('/', requireAuth, requireAdmin, uploadImage.single('coverImage'), createGalleryAlbum);
router.put('/:id', requireAuth, requireAdmin, uploadImage.single('coverImage'), updateGalleryAlbum);
router.delete('/:id', requireAuth, requireAdmin, deleteGalleryAlbum);

router.post('/:id/photos', requireAuth, requireAdmin, uploadImage.array('photos', 20), addAlbumPhotos);
router.put('/:id/photos/:photoId', requireAuth, requireAdmin, uploadImage.single('photo'), updateAlbumPhoto);
router.delete('/:id/photos/:photoId', requireAuth, requireAdmin, deleteAlbumPhoto);

module.exports = router;
