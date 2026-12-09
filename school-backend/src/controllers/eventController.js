const eventService = require('../services/eventService');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { sendSuccess, sendCreated, sendPaginated } = require('../utils/apiResponse');
const { logActivity } = require('../utils/activityLogger');

const getEvents = asyncHandler(async (req, res) => {
  const isAdmin = req.user?.role === 'admin' && req.query.includeAll === 'true';
  const result = await eventService.listEvents(req.query, isAdmin);
  return sendPaginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
  });
});

const getEventById = asyncHandler(async (req, res) => {
  const isAdmin = req.user?.role === 'admin';
  const event = await eventService.getEvent(req.params.idOrSlug, isAdmin);
  return sendSuccess(res, event);
});

const createEvent = asyncHandler(async (req, res) => {
  const event = await eventService.createEvent(req.body, req.file);
  await logActivity({
    req,
    action: 'CREATE',
    resource: 'Event',
    resourceId: event._id,
    summary: `Created event "${event.title}"`,
  });
  return sendCreated(res, event);
});

const updateEvent = asyncHandler(async (req, res) => {
  const event = await eventService.updateEvent(req.params.id, req.body, req.file);
  await logActivity({
    req,
    action: 'UPDATE',
    resource: 'Event',
    resourceId: event._id,
    summary: `Updated event "${event.title}"`,
  });
  return sendSuccess(res, event);
});

const deleteEvent = asyncHandler(async (req, res) => {
  const event = await eventService.deleteEvent(req.params.id);
  await logActivity({
    req,
    action: 'DELETE',
    resource: 'Event',
    resourceId: req.params.id,
    summary: `Deleted event "${event.title}"`,
  });
  return sendSuccess(res, undefined, { message: 'Event deleted successfully' });
});

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
};
