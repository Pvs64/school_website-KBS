const express = require('express');
const {
  getCommittees,
  createCommittee,
  updateCommittee,
  deleteCommittee,
} = require('../controllers/committeeController');
const { requireAuth, requireAdmin, optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', optionalAuth, getCommittees);
router.post('/', requireAuth, requireAdmin, createCommittee);
router.put('/:id', requireAuth, requireAdmin, updateCommittee);
router.delete('/:id', requireAuth, requireAdmin, deleteCommittee);

module.exports = router;
