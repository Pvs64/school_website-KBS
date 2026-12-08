const express = require('express');
const { getDashboardOverview, getActivityLogs } = require('../controllers/dashboardController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get('/overview', getDashboardOverview);
router.get('/logs', getActivityLogs);

module.exports = router;
