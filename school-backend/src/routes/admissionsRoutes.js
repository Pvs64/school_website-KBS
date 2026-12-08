const express = require('express');
const { getAdmissionContent, updateAdmissionContent } = require('../controllers/cmsController');
const {
  submitAdmissionEnquiry,
  getAdmissionEnquiries,
  updateAdmissionEnquiry,
  deleteAdmissionEnquiry,
} = require('../controllers/admissionController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');
const { admissionLimiter } = require('../middleware/rateLimiters');

const router = express.Router();

// Public Admission CMS content + Admin edit
router.get('/', getAdmissionContent);
router.put('/', requireAuth, requireAdmin, updateAdmissionContent);

// Admission Enquiries / Online Applications
router.post('/enquiries', admissionLimiter, submitAdmissionEnquiry);
router.get('/enquiries', requireAuth, requireAdmin, getAdmissionEnquiries);
router.patch('/enquiries/:id/status', requireAuth, requireAdmin, updateAdmissionEnquiry);
router.delete('/enquiries/:id', requireAuth, requireAdmin, deleteAdmissionEnquiry);

module.exports = router;
