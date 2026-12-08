const express = require('express');
const { getAcademicContent, updateAcademicContent } = require('../controllers/cmsController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getAcademicContent);
router.put('/', requireAuth, requireAdmin, updateAcademicContent);

module.exports = router;
