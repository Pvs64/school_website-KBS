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
const { idempotency } = require('../middleware/idempotencyMiddleware');
const {
  requireFields,
  validateEmailField,
  validateEnumField,
  validateObjectIdParam,
  validatePaginationQuery,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/',
  contactLimiter,
  idempotency(),
  requireFields(['name', 'email', 'subject', 'message']),
  validateEmailField('email', { required: true }),
  createContactMessage
);
router.get('/', requireAuth, requireAdmin, validatePaginationQuery(), getContactMessages);
router.get('/export', requireAuth, requireAdmin, exportContactMessagesCsv);
router.patch(
  '/:id',
  requireAuth,
  requireAdmin,
  validateObjectIdParam('id'),
  validateEnumField('status', ['New', 'In Progress', 'Resolved']),
  updateContactMessage
);
router.delete('/:id', requireAuth, requireAdmin, validateObjectIdParam('id'), deleteContactMessage);

module.exports = router;
