const express = require('express');
const {
  getLeadership,
  createLeadership,
  updateLeadership,
  deleteLeadership,
} = require('../controllers/leadershipController');
const { requireAuth, requireAdmin, optionalAuth } = require('../middleware/authMiddleware');
const { cacheResponse, invalidateCache } = require('../middleware/cacheMiddleware');
const { idempotency } = require('../middleware/idempotencyMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');
const { validateObjectIdParam, validateEnumField, validatePaginationQuery } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', optionalAuth, cacheResponse('leadership', 300), validatePaginationQuery(), getLeadership);
router.post(
  '/',
  requireAuth,
  requireAdmin,
  idempotency(),
  invalidateCache('leadership'),
  uploadImage.single('photo'),
  validateEnumField('align', ['left', 'right']),
  createLeadership
);
router.put(
  '/:id',
  requireAuth,
  requireAdmin,
  invalidateCache('leadership'),
  validateObjectIdParam('id'),
  uploadImage.single('photo'),
  validateEnumField('align', ['left', 'right']),
  updateLeadership
);
router.delete('/:id', requireAuth, requireAdmin, invalidateCache('leadership'), validateObjectIdParam('id'), deleteLeadership);

module.exports = router;
