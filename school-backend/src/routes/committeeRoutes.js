const express = require('express');
const {
  getCommittees,
  createCommittee,
  updateCommittee,
  deleteCommittee,
} = require('../controllers/committeeController');
const { requireAuth, requireAdmin, optionalAuth } = require('../middleware/authMiddleware');
const { cacheResponse, invalidateCache } = require('../middleware/cacheMiddleware');
const { idempotency } = require('../middleware/idempotencyMiddleware');
const { requireFields, validateObjectIdParam, validatePaginationQuery } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', optionalAuth, cacheResponse('committees', 300), validatePaginationQuery(), getCommittees);
router.post('/', requireAuth, requireAdmin, idempotency(), invalidateCache('committees'), requireFields(['name', 'purpose']), createCommittee);
router.put('/:id', requireAuth, requireAdmin, invalidateCache('committees'), validateObjectIdParam('id'), updateCommittee);
router.delete('/:id', requireAuth, requireAdmin, invalidateCache('committees'), validateObjectIdParam('id'), deleteCommittee);

module.exports = router;
