const express = require('express');
const { getAcademicContent, updateAcademicContent } = require('../controllers/cmsController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');
const { cacheResponse, invalidateCache } = require('../middleware/cacheMiddleware');

const router = express.Router();

router.get('/', cacheResponse('academics', 300), getAcademicContent);
router.put('/', requireAuth, requireAdmin, invalidateCache('academics'), updateAcademicContent);

module.exports = router;
