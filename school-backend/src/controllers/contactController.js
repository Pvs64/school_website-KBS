const contactService = require('../services/contactService');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { sendSuccess, sendCreated, sendPaginated } = require('../utils/apiResponse');
const { logActivity } = require('../utils/activityLogger');

const createContactMessage = asyncHandler(async (req, res) => {
  const created = await contactService.createContactMessage(req.body);
  return sendCreated(
    res,
    { _id: created._id, createdAt: created.createdAt },
    'Thank you for reaching out. Our administration will contact you shortly.'
  );
});

const getContactMessages = asyncHandler(async (req, res) => {
  const result = await contactService.listContactMessages(req.query);
  return sendPaginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
    extra: { unreadCount: result.unreadCount },
  });
});

const updateContactMessage = asyncHandler(async (req, res) => {
  const updated = await contactService.updateContactMessage(req.params.id, req.body);
  await logActivity({
    req,
    action: 'UPDATE',
    resource: 'ContactMessage',
    resourceId: updated._id,
    summary: `Updated contact message from ${updated.name} (${updated.status})`,
  });
  return sendSuccess(res, updated);
});

const deleteContactMessage = asyncHandler(async (req, res) => {
  const deleted = await contactService.deleteContactMessage(req.params.id);
  await logActivity({
    req,
    action: 'DELETE',
    resource: 'ContactMessage',
    resourceId: req.params.id,
    summary: `Deleted contact message from ${deleted.name}`,
  });
  return sendSuccess(res, undefined, { message: 'Contact message deleted' });
});

const exportContactMessagesCsv = asyncHandler(async (req, res) => {
  const csv = await contactService.exportContactMessagesCsv(req.query);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="contact-messages.csv"');
  res.send(csv);
});

module.exports = {
  createContactMessage,
  getContactMessages,
  updateContactMessage,
  deleteContactMessage,
  exportContactMessagesCsv,
};
