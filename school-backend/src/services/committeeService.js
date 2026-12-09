const Committee = require('../models/Committee');
const { ApiError } = require('../middleware/errorMiddleware');
const { sanitizeString, parseStringArray } = require('../utils/sanitize');

const listCommittees = async (isAdminUser = false) => {
  const filter = isAdminUser ? {} : { isActive: true };
  return Committee.find(filter).sort({ displayOrder: 1, createdAt: 1 }).lean();
};

const createCommittee = async (body = {}) => {
  const name = sanitizeString(body.name || '', 160);
  const purpose = sanitizeString(body.purpose || '', 1000);
  if (!name || !purpose) {
    throw new ApiError(400, 'Committee name and purpose are required');
  }

  return Committee.create({
    name,
    purpose,
    teachers: parseStringArray(body.teachers),
    responsibilities: parseStringArray(body.responsibilities),
    features: parseStringArray(body.features),
    scope: sanitizeString(body.scope || '', 500),
    iconKey: body.iconKey || 'shield-check',
    colorKey: body.colorKey || 'blue',
    displayOrder: Number(body.displayOrder) || 0,
    isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
  });
};

const updateCommittee = async (id, body = {}) => {
  const existing = await Committee.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Committee not found');
  }

  if (body.name !== undefined) existing.name = sanitizeString(body.name, 160);
  if (body.purpose !== undefined) existing.purpose = sanitizeString(body.purpose, 1000);
  if (body.teachers !== undefined) existing.teachers = parseStringArray(body.teachers);
  if (body.responsibilities !== undefined) {
    existing.responsibilities = Array.isArray(body.responsibilities)
      ? body.responsibilities.map((r) => sanitizeString(String(r), 400)).filter(Boolean)
      : parseStringArray(body.responsibilities);
  }
  if (body.features !== undefined) {
    existing.features = Array.isArray(body.features)
      ? body.features.map((f) => sanitizeString(String(f), 400)).filter(Boolean)
      : parseStringArray(body.features);
  }
  if (body.scope !== undefined) existing.scope = sanitizeString(body.scope, 500);
  if (body.iconKey !== undefined) existing.iconKey = body.iconKey;
  if (body.colorKey !== undefined) existing.colorKey = body.colorKey;
  if (body.displayOrder !== undefined) existing.displayOrder = Number(body.displayOrder) || 0;
  if (body.isActive !== undefined) existing.isActive = Boolean(body.isActive);

  await existing.save();
  return existing;
};

const deleteCommittee = async (id) => {
  const existing = await Committee.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Committee not found');
  }
  await existing.deleteOne();
  return existing;
};

module.exports = {
  listCommittees,
  createCommittee,
  updateCommittee,
  deleteCommittee,
};
