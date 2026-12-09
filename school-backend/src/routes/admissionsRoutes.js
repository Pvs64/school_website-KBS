const express = require('express');
const { getAdmissionContent, updateAdmissionContent } = require('../controllers/cmsController');
const {
  submitAdmissionEnquiry,
  getAdmissionEnquiries,
  updateAdmissionEnquiry,
  deleteAdmissionEnquiry,
} = require('../controllers/admissionController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');
const { cacheResponse, invalidateCache } = require('../middleware/cacheMiddleware');
const { idempotency } = require('../middleware/idempotencyMiddleware');
const { admissionLimiter } = require('../middleware/rateLimiters');
const {
  requireFields,
  validateEmailField,
  validateEnumField,
  validateObjectIdParam,
  validatePaginationQuery,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', cacheResponse('admissions', 300), getAdmissionContent);
router.put('/', requireAuth, requireAdmin, invalidateCache('admissions'), updateAdmissionContent);

router.post(
  '/enquiries',
  admissionLimiter,
  idempotency(),
  requireFields(['studentName', 'gradeApplying', 'parentName', 'phone']),
  validateEmailField('email'),
  submitAdmissionEnquiry
);
router.get('/enquiries', requireAuth, requireAdmin, validatePaginationQuery(), getAdmissionEnquiries);
router.patch(
  '/enquiries/:id/status',
  requireAuth,
  requireAdmin,
  validateObjectIdParam('id'),
  validateEnumField('status', ['Under Review', 'Interview Scheduled', 'Pending Documents', 'Approved', 'Rejected']),
  updateAdmissionEnquiry
);
router.delete('/enquiries/:id', requireAuth, requireAdmin, validateObjectIdParam('id'), deleteAdmissionEnquiry);

module.exports = router;
