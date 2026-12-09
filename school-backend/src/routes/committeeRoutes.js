const express = require('express');
const {
  getCommittees,
  createCommittee,
  updateCommittee,
  deleteCommittee,
} = require('../controllers/committeeController');
const { requireAuth, requireAdmin, optionalAuth } = require('../middleware/authMiddleware');
const { requireFields, validateObjectIdParam } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', optionalAuth, getCommittees);
router.post('/', requireAuth, requireAdmin, requireFields(['name', 'purpose']), createCommittee);
router.put('/:id', requireAuth, requireAdmin, validateObjectIdParam('id'), updateCommittee);
router.delete('/:id', requireAuth, requireAdmin, validateObjectIdParam('id'), deleteCommittee);

module.exports = router;
