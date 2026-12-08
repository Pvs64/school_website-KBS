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

const router = express.Router();

router.get('/', optionalAuth, getTeachers);
router.get('/:id', optionalAuth, getTeacherById);
router.post('/', requireAuth, requireAdmin, uploadImage.single('photo'), createTeacher);
router.put('/:id', requireAuth, requireAdmin, uploadImage.single('photo'), updateTeacher);
router.delete('/:id', requireAuth, requireAdmin, deleteTeacher);

module.exports = router;
