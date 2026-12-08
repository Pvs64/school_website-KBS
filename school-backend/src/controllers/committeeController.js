const Committee = require('../models/Committee');
const { ApiError, asyncHandler } = require('../middleware/errorMiddleware');
const { sanitizeString, parseStringArray } = require('../utils/sanitize');
const { logActivity } = require('../utils/activityLogger');

const getCommittees = asyncHandler(async (req, res) => {
  const isAdmin = req.user?.role === 'admin' && req.query.includeAll === 'true';
  const filter = isAdmin ? {} : { isActive: true };
  const items = await Committee.find(filter).sort({ displayOrder: 1, createdAt: 1 }).lean();

  res.json({ success: true, count: items.length, data: items });
});

const createCommittee = asyncHandler(async (req, res) => {
  const name = sanitizeString(req.body.name || '', 160);
  const purpose = sanitizeString(req.body.purpose || '', 1000);
  if (!name || !purpose) {
    throw new ApiError(400, 'Committee name and purpose are required');
  }

  const created = await Committee.create({
    name,
    purpose,
    teachers: parseStringArray(req.body.teachers),
    responsibilities: parseStringArray(req.body.responsibilities),
    features: parseStringArray(req.body.features),
    scope: sanitizeString(req.body.scope || '', 500),
    iconKey: req.body.iconKey || 'shield-check',
    colorKey: req.body.colorKey || 'blue',
    displayOrder: Number(req.body.displayOrder) || 0,
    isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true,
  });

  await logActivity({
    req,
    action: 'CREATE',
    resource: 'Committee',
    resourceId: created._id,
    summary: `Created committee "${created.name}"`,
  });

  res.status(201).json({ success: true, data: created });
});

const updateCommittee = asyncHandler(async (req, res) => {
  const existing = await Committee.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, 'Committee not found');
  }

  if (req.body.name !== undefined) existing.name = sanitizeString(req.body.name, 160);
  if (req.body.purpose !== undefined) existing.purpose = sanitizeString(req.body.purpose, 1000);
  if (req.body.teachers !== undefined) existing.teachers = parseStringArray(req.body.teachers);
  if (req.body.responsibilities !== undefined) {
    existing.responsibilities = Array.isArray(req.body.responsibilities)
      ? req.body.responsibilities.map((r) => sanitizeString(String(r), 400)).filter(Boolean)
      : parseStringArray(req.body.responsibilities);
  }
  if (req.body.features !== undefined) {
    existing.features = Array.isArray(req.body.features)
      ? req.body.features.map((f) => sanitizeString(String(f), 400)).filter(Boolean)
      : parseStringArray(req.body.features);
  }
  if (req.body.scope !== undefined) existing.scope = sanitizeString(req.body.scope, 500);
  if (req.body.iconKey !== undefined) existing.iconKey = req.body.iconKey;
  if (req.body.colorKey !== undefined) existing.colorKey = req.body.colorKey;
  if (req.body.displayOrder !== undefined) existing.displayOrder = Number(req.body.displayOrder) || 0;
  if (req.body.isActive !== undefined) existing.isActive = Boolean(req.body.isActive);

  await existing.save();

  await logActivity({
    req,
    action: 'UPDATE',
    resource: 'Committee',
    resourceId: existing._id,
    summary: `Updated committee "${existing.name}"`,
  });

  res.json({ success: true, data: existing });
});

const deleteCommittee = asyncHandler(async (req, res) => {
  const existing = await Committee.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, 'Committee not found');
  }
  await existing.deleteOne();

  await logActivity({
    req,
    action: 'DELETE',
    resource: 'Committee',
    resourceId: req.params.id,
    summary: `Deleted committee "${existing.name}"`,
  });

  res.json({ success: true, message: 'Committee deleted successfully' });
});

module.exports = {
  getCommittees,
  createCommittee,
  updateCommittee,
  deleteCommittee,
};
