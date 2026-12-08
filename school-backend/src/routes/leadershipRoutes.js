const express = require('express');
const {
  getLeadership,
  createLeadership,
  updateLeadership,
  deleteLeadership,
} = require('../controllers/leadershipController');
const { requireAuth, requireAdmin, optionalAuth } = require('../middleware/authMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', optionalAuth, getLeadership);
router.post('/', requireAuth, requireAdmin, uploadImage.single('photo'), createLeadership);
router.put('/:id', requireAuth, requireAdmin, uploadImage.single('photo'), updateLeadership);
router.delete('/:id', requireAuth, requireAdmin, deleteLeadership);

module.exports = router;
