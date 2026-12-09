const express = require('express');
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} = require('../controllers/eventController');
const { requireAuth, requireAdmin, optionalAuth } = require('../middleware/authMiddleware');
const { cacheResponse, invalidateCache } = require('../middleware/cacheMiddleware');
const { idempotency } = require('../middleware/idempotencyMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');
const {
  validateObjectIdParam,
  validatePaginationQuery,
  validateEnumField,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', optionalAuth, cacheResponse('events', 120), validatePaginationQuery(), getEvents);
router.get('/:idOrSlug', optionalAuth, cacheResponse('events', 120), getEventById);
router.post(
  '/',
  requireAuth,
  requireAdmin,
  idempotency(),
  invalidateCache('events'),
  uploadImage.single('coverImage'),
  validateEnumField('status', ['upcoming', 'completed', 'cancelled']),
  createEvent
);
router.put(
  '/:id',
  requireAuth,
  requireAdmin,
  invalidateCache('events'),
  validateObjectIdParam('id'),
  uploadImage.single('coverImage'),
  validateEnumField('status', ['upcoming', 'completed', 'cancelled']),
  updateEvent
);
router.delete('/:id', requireAuth, requireAdmin, invalidateCache('events'), validateObjectIdParam('id'), deleteEvent);

module.exports = router;
