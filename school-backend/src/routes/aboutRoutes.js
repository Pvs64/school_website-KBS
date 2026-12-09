const express = require('express');
const { getAboutContent, updateAboutContent } = require('../controllers/cmsController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');
const { cacheResponse, invalidateCache } = require('../middleware/cacheMiddleware');

const router = express.Router();

router.get('/', cacheResponse('about', 300), getAboutContent);
router.put('/', requireAuth, requireAdmin, invalidateCache('about'), updateAboutContent);

module.exports = router;
