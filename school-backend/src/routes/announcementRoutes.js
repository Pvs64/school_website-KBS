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
const {
  validateObjectIdParam,
  validatePaginationQuery,
  validateEnumField,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', optionalAuth, validatePaginationQuery(), getAnnouncements);
router.get('/:id', optionalAuth, validateObjectIdParam('id'), getAnnouncement);
router.post(
  '/',
  requireAuth,
  requireAdmin,
  uploadDocument.single('attachment'),
  validateEnumField('type', ['news', 'academic', 'event', 'holiday', 'general']),
  validateEnumField('priority', ['normal', 'high', 'urgent']),
  validateEnumField('status', ['draft', 'published']),
  createAnnouncement
);
router.put(
  '/:id',
  requireAuth,
  requireAdmin,
  validateObjectIdParam('id'),
  uploadDocument.single('attachment'),
  validateEnumField('type', ['news', 'academic', 'event', 'holiday', 'general']),
  validateEnumField('priority', ['normal', 'high', 'urgent']),
  validateEnumField('status', ['draft', 'published']),
  updateAnnouncement
);
router.delete('/:id', requireAuth, requireAdmin, validateObjectIdParam('id'), deleteAnnouncement);

module.exports = router;
