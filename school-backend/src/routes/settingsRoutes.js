const express = require('express');
const { getSiteSettings, updateSiteSettings } = require('../controllers/cmsController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getSiteSettings);
router.put('/', requireAuth, requireAdmin, updateSiteSettings);

module.exports = router;
