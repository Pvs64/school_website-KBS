const express = require('express');
const {
  getAnnouncements,
  getAnnouncement,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} = require('../controllers/announcementController');
const { requireAuth, requireAdmin, optionalAuth } = require('../middleware/authMiddleware');
const { cacheResponse, invalidateCache } = require('../middleware/cacheMiddleware');
const { uploadDocument } = require('../middleware/uploadMiddleware');
const {
  validateObjectIdParam,
  validatePaginationQuery,
  validateEnumField,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', optionalAuth, cacheResponse('announcements', 60), validatePaginationQuery(), getAnnouncements);
router.get('/:id', optionalAuth, cacheResponse('announcements', 60), validateObjectIdParam('id'), getAnnouncement);
router.post(
  '/',
  requireAuth,
  requireAdmin,
  invalidateCache('announcements'),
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
  invalidateCache('announcements'),
  validateObjectIdParam('id'),
  uploadDocument.single('attachment'),
  validateEnumField('type', ['news', 'academic', 'event', 'holiday', 'general']),
  validateEnumField('priority', ['normal', 'high', 'urgent']),
  validateEnumField('status', ['draft', 'published']),
  updateAnnouncement
);
router.delete('/:id', requireAuth, requireAdmin, invalidateCache('announcements'), validateObjectIdParam('id'), deleteAnnouncement);

module.exports = router;
