const express = require('express');
const {
  uploadSingleImage,
  uploadMultipleImages,
  uploadSingleDocument,
  deleteUploadedMedia,
} = require('../controllers/uploadController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');
const { uploadImage, uploadDocument } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.post('/image', uploadImage.single('file'), uploadSingleImage);
router.post('/images', uploadImage.array('files', 20), uploadMultipleImages);
router.post('/document', uploadDocument.single('file'), uploadSingleDocument);
router.delete('/', deleteUploadedMedia);

module.exports = router;
