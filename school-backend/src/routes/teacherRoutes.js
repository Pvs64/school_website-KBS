const express = require('express');
const {
  getTeachers,
  getTeacherById,
  createTeacher,
  updateTeacher,
  deleteTeacher,
} = require('../controllers/teacherController');
const { requireAuth, requireAdmin, optionalAuth } = require('../middleware/authMiddleware');
const { cacheResponse, invalidateCache } = require('../middleware/cacheMiddleware');
const { idempotency } = require('../middleware/idempotencyMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');
const {
  validateObjectIdParam,
  validatePaginationQuery,
  validateEnumField,
  validateEmailField,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', optionalAuth, cacheResponse('teachers', 120), validatePaginationQuery(), getTeachers);
router.get('/:id', optionalAuth, cacheResponse('teachers', 120), validateObjectIdParam('id'), getTeacherById);
router.post(
  '/',
  requireAuth,
  requireAdmin,
  idempotency(),
  invalidateCache('teachers'),
  uploadImage.single('photo'),
  validateEnumField('section', ['Pre-Primary', 'Primary', 'Middle', 'High', 'Administration']),
  validateEmailField('email'),
  createTeacher
);
router.put(
  '/:id',
  requireAuth,
  requireAdmin,
  invalidateCache('teachers'),
  validateObjectIdParam('id'),
  uploadImage.single('photo'),
  validateEnumField('section', ['Pre-Primary', 'Primary', 'Middle', 'High', 'Administration']),
  validateEmailField('email'),
  updateTeacher
);
router.delete('/:id', requireAuth, requireAdmin, invalidateCache('teachers'), validateObjectIdParam('id'), deleteTeacher);

module.exports = router;
