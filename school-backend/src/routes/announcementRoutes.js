const express = require('express');
const {
  getAnnouncements,
  getAnnouncement,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} = require('../controllers/announcementController');
const { requireAuth, requireAdmin, optionalAuth } = require('../middleware/authMiddleware');
const { uploadDocument } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', optionalAuth, getAnnouncements);
router.get('/:id', optionalAuth, getAnnouncement);
router.post('/', requireAuth, requireAdmin, uploadDocument.single('attachment'), createAnnouncement);
router.put('/:id', requireAuth, requireAdmin, uploadDocument.single('attachment'), updateAnnouncement);
router.delete('/:id', requireAuth, requireAdmin, deleteAnnouncement);

module.exports = router;
