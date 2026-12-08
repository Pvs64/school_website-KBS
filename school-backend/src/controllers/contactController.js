const ContactMessage = require('../models/ContactMessage');
const { ApiError, asyncHandler } = require('../middleware/errorMiddleware');
const { sanitizeString, escapeRegex, escapeCsvCell } = require('../utils/sanitize');
const { logActivity } = require('../utils/activityLogger');

const createContactMessage = asyncHandler(async (req, res) => {
  const name = sanitizeString(req.body.name || '', 120);
  const email = sanitizeString(req.body.email || '', 120).toLowerCase();
  const phone = sanitizeString(req.body.phone || '', 40);
  const subject = sanitizeString(req.body.subject || '', 200);
  const message = sanitizeString(req.body.message || '', 5000);
  const category = sanitizeString(req.body.category || 'General', 80);

  if (!name || !email || !subject || !message) {
    throw new ApiError(400, 'Full name, email address, subject, and message are required');
  }

  const created = await ContactMessage.create({
    name,
    email,
    phone,
    subject,
    message,
    category,
    status: 'New',
    isRead: false,
  });

  res.status(201).json({
    success: true,
    message: 'Thank you for reaching out. Our administration will contact you shortly.',
    data: { _id: created._id, createdAt: created.createdAt },
  });
});

const buildContactFilter = ({ status, isRead, startDate, endDate, search }) => {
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

  if (search) {
    const regex = new RegExp(escapeRegex(sanitizeString(search, 100)), 'i');
    filter.$or = [
      { name: regex },
      { email: regex },
      { subject: regex },
      { message: regex },
      { phone: regex },
    ];
  }
  return filter;
};

const getContactMessages = asyncHandler(async (req, res) => {
  const { page = 1, limit = 25 } = req.query;
  const filter = buildContactFilter(req.query);

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));

  const [messages, total, unreadCount] = await Promise.all([
    ContactMessage.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    ContactMessage.countDocuments(filter),
    ContactMessage.countDocuments({ isRead: false }),
  ]);

  res.json({
    success: true,
    count: messages.length,
    total,
    unreadCount,
    page: pageNum,
    pages: Math.ceil(total / limitNum) || 1,
    data: messages,
  });
});

const updateContactMessage = asyncHandler(async (req, res) => {
  const existing = await ContactMessage.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, 'Message not found');
  }

  if (req.body.status !== undefined) existing.status = req.body.status;
  if (req.body.isRead !== undefined) existing.isRead = Boolean(req.body.isRead);
  if (req.body.adminNotes !== undefined) {
    existing.adminNotes = sanitizeString(req.body.adminNotes, 2000);
  }

  await existing.save();

  await logActivity({
    req,
    action: 'UPDATE',
    resource: 'ContactMessage',
    resourceId: existing._id,
    summary: `Updated contact message from ${existing.name} (${existing.status})`,
  });

  res.json({ success: true, data: existing });
});

const deleteContactMessage = asyncHandler(async (req, res) => {
  const existing = await ContactMessage.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, 'Message not found');
  }
  await existing.deleteOne();

  await logActivity({
    req,
    action: 'DELETE',
    resource: 'ContactMessage',
    resourceId: req.params.id,
    summary: `Deleted contact message from ${existing.name}`,
  });

  res.json({ success: true, message: 'Contact message deleted' });
});

const exportContactMessagesCsv = asyncHandler(async (req, res) => {
  const filter = buildContactFilter(req.query);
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

  const csv = [headers.join(','), ...rows].join('\n');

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
