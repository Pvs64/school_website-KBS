const express = require('express');
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} = require('../controllers/eventController');
const { requireAuth, requireAdmin, optionalAuth } = require('../middleware/authMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');
const {
  validateObjectIdParam,
  validatePaginationQuery,
  validateEnumField,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', optionalAuth, validatePaginationQuery(), getEvents);
router.get('/:idOrSlug', optionalAuth, getEventById);
router.post(
  '/',
  requireAuth,
  requireAdmin,
  uploadImage.single('coverImage'),
  validateEnumField('status', ['upcoming', 'completed', 'cancelled']),
  createEvent
);
router.put(
  '/:id',
  requireAuth,
  requireAdmin,
  validateObjectIdParam('id'),
  uploadImage.single('coverImage'),
  validateEnumField('status', ['upcoming', 'completed', 'cancelled']),
  updateEvent
);
router.delete('/:id', requireAuth, requireAdmin, validateObjectIdParam('id'), deleteEvent);

module.exports = router;
