const ContactMessage = require('../models/ContactMessage');
const { ApiError } = require('../middleware/errorMiddleware');
const { sanitizeString, escapeCsvCell } = require('../utils/sanitize');
const { parsePagination, buildSearchOr } = require('./mediaAssetService');

const buildContactFilter = ({ status, isRead, startDate, endDate, search } = {}) => {
  const filter = {};
  if (status && status !== 'all') {
    filter.status = status;
  }
  if (isRead === 'true') filter.isRead = true;
  if (isRead === 'false') filter.isRead = false;

  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  const orConditions = buildSearchOr(search, ['name', 'email', 'subject', 'message', 'phone']);
  if (orConditions) filter.$or = orConditions;

  return filter;
};

const createContactMessage = async (body = {}) => {
  const name = sanitizeString(body.name || '', 120);
  const email = sanitizeString(body.email || '', 120).toLowerCase();
  const phone = sanitizeString(body.phone || '', 40);
  const subject = sanitizeString(body.subject || '', 200);
  const message = sanitizeString(body.message || '', 5000);
  const category = sanitizeString(body.category || 'General', 80);

  if (!name || !email || !subject || !message) {
    throw new ApiError(400, 'Full name, email address, subject, and message are required');
  }

  return ContactMessage.create({
    name,
    email,
    phone,
    subject,
    message,
    category,
    status: 'New',
    isRead: false,
  });
};

const listContactMessages = async (query = {}) => {
  const filter = buildContactFilter(query);
  const { page, limit, skip } = parsePagination(query, 25, 100);

  const [items, total, unreadCount] = await Promise.all([
    ContactMessage.find(filter).select('-__v').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    ContactMessage.countDocuments(filter),
    ContactMessage.countDocuments({ isRead: false }),
  ]);

  return { items, total, unreadCount, page, limit };
};

const updateContactMessage = async (id, body = {}) => {
  const existing = await ContactMessage.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Message not found');
  }

  if (body.status !== undefined) existing.status = body.status;
  if (body.isRead !== undefined) existing.isRead = Boolean(body.isRead);
  if (body.adminNotes !== undefined) {
    existing.adminNotes = sanitizeString(body.adminNotes, 2000);
  }

  await existing.save();
  return existing;
};

const deleteContactMessage = async (id) => {
  const existing = await ContactMessage.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Message not found');
  }
  await existing.deleteOne();
  return existing;
};

const exportContactMessagesCsv = async (query = {}) => {
  const filter = buildContactFilter(query);
  const messages = await ContactMessage.find(filter).sort({ createdAt: -1 }).lean();

  const headers = ['Date', 'Name', 'Email', 'Phone', 'Category', 'Subject', 'Message', 'Status', 'Read'];
  const rows = messages.map((m) =>
    [
      escapeCsvCell(new Date(m.createdAt).toISOString()),
      escapeCsvCell(m.name),
      escapeCsvCell(m.email),
      escapeCsvCell(m.phone),
      escapeCsvCell(m.category),
      escapeCsvCell(m.subject),
      escapeCsvCell(m.message),
      escapeCsvCell(m.status),
      escapeCsvCell(m.isRead ? 'Yes' : 'No'),
    ].join(',')
  );

  return [headers.join(','), ...rows].join('\n');
};

module.exports = {
  buildContactFilter,
  createContactMessage,
  listContactMessages,
  updateContactMessage,
  deleteContactMessage,
  exportContactMessagesCsv,
};
