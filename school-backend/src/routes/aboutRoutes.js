const express = require('express');
const { getAboutContent, updateAboutContent } = require('../controllers/cmsController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getAboutContent);
router.put('/', requireAuth, requireAdmin, updateAboutContent);

module.exports = router;
