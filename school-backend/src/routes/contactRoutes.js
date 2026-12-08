const express = require('express');
const {
  createContactMessage,
  getContactMessages,
  updateContactMessage,
  deleteContactMessage,
  exportContactMessagesCsv,
} = require('../controllers/contactController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');
const { contactLimiter } = require('../middleware/rateLimiters');

const router = express.Router();

router.post('/', contactLimiter, createContactMessage);
router.get('/', requireAuth, requireAdmin, getContactMessages);
router.get('/export', requireAuth, requireAdmin, exportContactMessagesCsv);
router.patch('/:id', requireAuth, requireAdmin, updateContactMessage);
router.delete('/:id', requireAuth, requireAdmin, deleteContactMessage);

module.exports = router;
