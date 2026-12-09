const dashboardService = require('../services/dashboardService');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { sendSuccess, sendPaginated } = require('../utils/apiResponse');

const getDashboardOverview = asyncHandler(async (req, res) => {
  const overview = await dashboardService.getDashboardOverview();
  return sendSuccess(res, overview);
});

const getActivityLogs = asyncHandler(async (req, res) => {
  const result = await dashboardService.listActivityLogs(req.query);
  return sendPaginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
  });
});

module.exports = {
  getDashboardOverview,
  getActivityLogs,
};
