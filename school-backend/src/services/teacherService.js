const Teacher = require('../models/Teacher');
const { ApiError } = require('../middleware/errorMiddleware');
const { parseStringArray, sanitizeString, sanitizeUrl } = require('../utils/sanitize');
const {
  parsePagination,
  buildSearchOr,
  runWithUploadedMedia,
  updateWithMediaReplacement,
  deleteFromStorage,
} = require('./mediaAssetService');

const buildTeacherPayload = (body) => {
  const payload = {};
  if (body.name !== undefined) payload.name = sanitizeString(body.name, 120);
  if (body.designation !== undefined) payload.designation = sanitizeString(body.designation, 120);
  if (body.qualification !== undefined) payload.qualification = parseStringArray(body.qualification);
  if (body.subjects !== undefined) payload.subjects = parseStringArray(body.subjects);
  if (body.section !== undefined) payload.section = body.section;
  if (body.experience !== undefined) payload.experience = Math.max(0, Number(body.experience) || 0);
  if (body.email !== undefined) payload.email = sanitizeString(body.email, 120).toLowerCase();
  if (body.phone !== undefined) payload.phone = sanitizeString(body.phone, 40);
  if (body.bio !== undefined) payload.bio = sanitizeString(body.bio, 2000);
  if (body.achievements !== undefined) payload.achievements = sanitizeString(body.achievements, 1000);
  if (body.joiningDate !== undefined) {
    payload.joiningDate = body.joiningDate ? new Date(body.joiningDate) : null;
  }
  if (body.isActive !== undefined) {
    payload.isActive = body.isActive === true || body.isActive === 'true';
  }
  if (body.isArchived !== undefined) {
    payload.isArchived = body.isArchived === true || body.isArchived === 'true';
  }
  if (body.displayOrder !== undefined) {
    payload.displayOrder = Number(body.displayOrder) || 0;
  }
  return payload;
};

const listTeachers = async (query, isAdminUser = false) => {
  const { section, search, sortBy = 'order', includeAll } = query;
  const showAll = isAdminUser && includeAll === 'true';

  const filter = showAll ? {} : { isActive: true, isArchived: false };
  if (section && section !== 'All') filter.section = section;

  const searchOr = buildSearchOr(search, ['name', 'designation', 'qualification', 'subjects']);
  if (searchOr) filter.$or = searchOr;

  let sort = { displayOrder: 1, name: 1 };
  if (sortBy === 'experience') sort = { experience: -1, displayOrder: 1 };
  else if (sortBy === 'name') sort = { name: 1 };
  else if (sortBy === 'section') sort = { section: 1, displayOrder: 1 };

  const { page, limit, skip } = parsePagination(query, 0, 100);
  const projection = showAll
    ? '-__v'
    : 'name photo designation qualification subjects section experience email phone bio achievements joiningDate displayOrder isActive';

  let dbQuery = Teacher.find(filter).select(projection).sort(sort);
  if (limit > 0) dbQuery = dbQuery.skip(skip).limit(limit);

  const [items, total] = await Promise.all([dbQuery.lean(), Teacher.countDocuments(filter)]);
  return { items, total, page, limit };
};

const getTeacher = async (id, isAdminUser = false) => {
  const teacher = await Teacher.findById(id).select('-__v').lean();
  if (!teacher || (!isAdminUser && (!teacher.isActive || teacher.isArchived))) {
    throw new ApiError(404, 'Teacher not found');
  }
  return teacher;
};

const createTeacher = async (body, file) => {
  const payload = buildTeacherPayload(body);
  if (!payload.name || !payload.designation || !payload.qualification?.length) {
    throw new ApiError(400, 'Name, designation, and at least one qualification are required');
  }

  return runWithUploadedMedia({
    file,
    folder: 'teachers',
    task: async (uploaded) => {
      if (uploaded) {
        payload.photo = uploaded;
      } else if (body.photo?.url) {
        payload.photo = {
          url: sanitizeUrl(body.photo.url, 500),
          publicId: sanitizeString(body.photo.publicId || '', 300),
        };
      }
      return Teacher.create(payload);
    },
  });
};

const updateTeacher = async (id, body, file) => {
  const existing = await Teacher.findById(id);
  if (!existing) throw new ApiError(404, 'Teacher not found');

  const payload = buildTeacherPayload(body);
  const shouldRemove = body.removePhoto === true || body.removePhoto === 'true';

  return updateWithMediaReplacement({
    file,
    folder: 'teachers',
    shouldRemove,
    oldPublicId: existing.photo?.publicId,
    task: async (uploaded) => {
      if (uploaded) {
        payload.photo = uploaded;
      } else if (shouldRemove) {
        payload.photo = { url: '', publicId: '' };
      } else if (body.photo && typeof body.photo === 'object') {
        payload.photo = {
          url: sanitizeUrl(body.photo.url || '', 500),
          publicId: sanitizeString(body.photo.publicId || '', 300),
        };
      }
      Object.assign(existing, payload);
      await existing.save();
      return existing;
    },
  });
};

const deleteTeacher = async (id) => {
  const teacher = await Teacher.findById(id);
  if (!teacher) throw new ApiError(404, 'Teacher not found');
  if (teacher.photo?.publicId) {
    await deleteFromStorage(teacher.photo.publicId);
  }
  await teacher.deleteOne();
  return teacher;
};

module.exports = {
  listTeachers,
  getTeacher,
  createTeacher,
  updateTeacher,
  deleteTeacher,
};
