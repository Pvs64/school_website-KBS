const express = require('express');
const {
  getLeadership,
  createLeadership,
  updateLeadership,
  deleteLeadership,
} = require('../controllers/leadershipController');
const { requireAuth, requireAdmin, optionalAuth } = require('../middleware/authMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');
const { validateObjectIdParam, validateEnumField } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', optionalAuth, getLeadership);
router.post(
  '/',
  requireAuth,
  requireAdmin,
  uploadImage.single('photo'),
  validateEnumField('align', ['left', 'right']),
  createLeadership
);
router.put(
  '/:id',
  requireAuth,
  requireAdmin,
  validateObjectIdParam('id'),
  uploadImage.single('photo'),
  validateEnumField('align', ['left', 'right']),
  updateLeadership
);
router.delete('/:id', requireAuth, requireAdmin, validateObjectIdParam('id'), deleteLeadership);

module.exports = router;
