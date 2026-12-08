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

const router = express.Router();

router.get('/', optionalAuth, getEvents);
router.get('/:idOrSlug', optionalAuth, getEventById);
router.post('/', requireAuth, requireAdmin, uploadImage.single('coverImage'), createEvent);
router.put('/:id', requireAuth, requireAdmin, uploadImage.single('coverImage'), updateEvent);
router.delete('/:id', requireAuth, requireAdmin, deleteEvent);

module.exports = router;
