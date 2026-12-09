const announcementService = require('../services/announcementService');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { sendSuccess, sendCreated, sendPaginated } = require('../utils/apiResponse');
const { logActivity } = require('../utils/activityLogger');

const getAnnouncements = asyncHandler(async (req, res) => {
  const isAdmin = req.user?.role === 'admin' && req.query.includeAll === 'true';
  const result = await announcementService.listAnnouncements(req.query, isAdmin);
  return sendPaginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
  });
});

const getAnnouncement = asyncHandler(async (req, res) => {
  const isAdmin = req.user?.role === 'admin';
  const item = await announcementService.getAnnouncement(req.params.id, isAdmin);
  return sendSuccess(res, item);
});

const createAnnouncement = asyncHandler(async (req, res) => {
  const created = await announcementService.createAnnouncement(req.body, req.file);
  await logActivity({
    req,
    action: 'CREATE',
    resource: 'Announcement',
    resourceId: created._id,
    summary: `Created announcement "${created.title}"`,
  });
  return sendCreated(res, created);
});

const updateAnnouncement = asyncHandler(async (req, res) => {
  const updated = await announcementService.updateAnnouncement(req.params.id, req.body, req.file);
  await logActivity({
    req,
    action: 'UPDATE',
    resource: 'Announcement',
    resourceId: updated._id,
    summary: `Updated announcement "${updated.title}"`,
  });
  return sendSuccess(res, updated);
});

const deleteAnnouncement = asyncHandler(async (req, res) => {
  const deleted = await announcementService.deleteAnnouncement(req.params.id);
  await logActivity({
    req,
    action: 'DELETE',
    resource: 'Announcement',
    resourceId: req.params.id,
    summary: `Deleted announcement "${deleted.title}"`,
  });
  return sendSuccess(res, undefined, { message: 'Announcement deleted successfully' });
});

module.exports = {
  getAnnouncements,
  getAnnouncement,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
};
