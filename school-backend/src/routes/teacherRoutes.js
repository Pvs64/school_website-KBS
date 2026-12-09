const express = require('express');
const {
  getTeachers,
  getTeacherById,
  createTeacher,
  updateTeacher,
  deleteTeacher,
} = require('../controllers/teacherController');
const { requireAuth, requireAdmin, optionalAuth } = require('../middleware/authMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');
const {
  validateObjectIdParam,
  validatePaginationQuery,
  validateEnumField,
  validateEmailField,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', optionalAuth, validatePaginationQuery(), getTeachers);
router.get('/:id', optionalAuth, validateObjectIdParam('id'), getTeacherById);
router.post(
  '/',
  requireAuth,
  requireAdmin,
  uploadImage.single('photo'),
  validateEnumField('section', ['Pre-Primary', 'Primary', 'Middle', 'High', 'Administration']),
  validateEmailField('email'),
  createTeacher
);
router.put(
  '/:id',
  requireAuth,
  requireAdmin,
  validateObjectIdParam('id'),
  uploadImage.single('photo'),
  validateEnumField('section', ['Pre-Primary', 'Primary', 'Middle', 'High', 'Administration']),
  validateEmailField('email'),
  updateTeacher
);
router.delete('/:id', requireAuth, requireAdmin, validateObjectIdParam('id'), deleteTeacher);

module.exports = router;
