const express = require('express');
const { getSiteSettings, updateSiteSettings } = require('../controllers/cmsController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');
const { cacheResponse, invalidateCache } = require('../middleware/cacheMiddleware');

const router = express.Router();

router.get('/', cacheResponse('settings', 300), getSiteSettings);
router.put('/', requireAuth, requireAdmin, invalidateCache('settings'), updateSiteSettings);

module.exports = router;
