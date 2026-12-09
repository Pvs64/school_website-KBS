const { slugify, sanitizeString, escapeRegex } = require('../utils/sanitize');
const { uploadToStorage, deleteFromStorage } = require('../middleware/uploadMiddleware');

const ensureUniqueSlug = async (Model, baseTitle, excludeId = null) => {
  const baseSlug = slugify(baseTitle);
  let candidate = baseSlug;
  let suffix = 1;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const query = excludeId
      ? { slug: candidate, _id: { $ne: excludeId } }
      : { slug: candidate };
    const exists = await Model.exists(query);
    if (!exists) return candidate;
    suffix += 1;
    candidate = `${baseSlug}-${suffix}`;
  }
};

const parsePagination = (query = {}, defaultLimit = 0, maxLimit = 100) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const rawLimit = query.limit !== undefined ? parseInt(query.limit, 10) : defaultLimit;
  const limit = rawLimit > 0 ? Math.min(maxLimit, Math.max(1, rawLimit)) : 0;
  const skip = limit > 0 ? (page - 1) * limit : 0;
  return { page, limit, skip };
};

const buildSearchOr = (search, fields = []) => {
  if (!search || !fields.length) return null;
  const regex = new RegExp(escapeRegex(sanitizeString(search, 100)), 'i');
  return fields.map((field) => ({ [field]: regex }));
};

const runWithUploadedMedia = async ({ file, folder, extraFields = {}, task }) => {
  let uploaded = null;
  if (file) {
    const media = await uploadToStorage(file, folder);
    uploaded = { ...media, ...extraFields };
  }
  try {
    return await task(uploaded);
  } catch (err) {
    if (uploaded?.publicId) {
      await deleteFromStorage(uploaded.publicId);
    }
    throw err;
  }
};

const updateWithMediaReplacement = async ({
  file,
  folder,
  shouldRemove = false,
  oldPublicId,
  extraFields = {},
  task,
}) => {
  let uploaded = null;
  if (file) {
    const media = await uploadToStorage(file, folder);
    uploaded = { ...media, ...extraFields };
  }

  try {
    const result = await task(uploaded);
    if (
      oldPublicId &&
      ((uploaded && uploaded.publicId !== oldPublicId) || shouldRemove)
    ) {
      await deleteFromStorage(oldPublicId);
    }
    return result;
  } catch (err) {
    if (uploaded?.publicId) {
      await deleteFromStorage(uploaded.publicId);
    }
    throw err;
  }
};

module.exports = {
  ensureUniqueSlug,
  parsePagination,
  buildSearchOr,
  runWithUploadedMedia,
  updateWithMediaReplacement,
  deleteFromStorage,
};
