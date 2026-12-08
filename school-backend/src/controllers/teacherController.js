const Teacher = require('../models/Teacher');
const { ApiError, asyncHandler } = require('../middleware/errorMiddleware');
const { uploadToStorage, deleteFromStorage } = require('../middleware/uploadMiddleware');
const { parseStringArray, sanitizeString, escapeRegex } = require('../utils/sanitize');
const { logActivity } = require('../utils/activityLogger');

const getTeachers = asyncHandler(async (req, res) => {
  const { section, search, sortBy = 'order', includeAll, page, limit } = req.query;
  const isAdmin = req.user?.role === 'admin' && includeAll === 'true';

  const filter = isAdmin ? {} : { isActive: true, isArchived: false };

  if (section && section !== 'All') {
    filter.section = section;
  }

  if (search) {
    const regex = new RegExp(escapeRegex(sanitizeString(search, 100)), 'i');
    filter.$or = [
      { name: regex },
      { designation: regex },
      { qualification: regex },
      { subjects: regex },
    ];
  }

  let sort = { displayOrder: 1, name: 1 };
  if (sortBy === 'experience') sort = { experience: -1, displayOrder: 1 };
  else if (sortBy === 'name') sort = { name: 1 };
  else if (sortBy === 'section') sort = { section: 1, displayOrder: 1 };

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = limit ? Math.min(100, Math.max(1, parseInt(limit, 10))) : 0;

  let query = Teacher.find(filter).sort(sort);
  if (limitNum > 0) {
    query = query.skip((pageNum - 1) * limitNum).limit(limitNum);
  }

  const [teachers, total] = await Promise.all([
    query.lean(),
    Teacher.countDocuments(filter),
  ]);

  res.json({
    success: true,
    count: teachers.length,
    total,
    page: pageNum,
    pages: limitNum > 0 ? Math.ceil(total / limitNum) : 1,
    data: teachers,
  });
});

const getTeacherById = asyncHandler(async (req, res) => {
  const teacher = await Teacher.findById(req.params.id).lean();
  if (!teacher || (req.user?.role !== 'admin' && (!teacher.isActive || teacher.isArchived))) {
    throw new ApiError(404, 'Teacher not found');
  }
  res.json({ success: true, data: teacher });
});

const buildTeacherPayload = (body) => {
  const qualifications = parseStringArray(body.qualification);
  const subjects = parseStringArray(body.subjects);

  const payload = {};
  if (body.name !== undefined) payload.name = sanitizeString(body.name, 120);
  if (body.designation !== undefined) payload.designation = sanitizeString(body.designation, 120);
  if (body.qualification !== undefined) payload.qualification = qualifications;
  if (body.subjects !== undefined) payload.subjects = subjects;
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

const createTeacher = asyncHandler(async (req, res) => {
  const payload = buildTeacherPayload(req.body);
  if (!payload.name || !payload.designation || !payload.qualification?.length) {
    throw new ApiError(400, 'Name, designation, and at least one qualification are required');
  }

  let uploadedPhoto = null;
  if (req.file) {
    uploadedPhoto = await uploadToStorage(req.file, 'teachers');
    payload.photo = uploadedPhoto;
  } else if (req.body.photo?.url) {
    payload.photo = {
      url: sanitizeString(req.body.photo.url, 500),
      publicId: sanitizeString(req.body.photo.publicId || '', 300),
    };
  }

  try {
    const teacher = await Teacher.create(payload);
    await logActivity({
      req,
      action: 'CREATE',
      resource: 'Teacher',
      resourceId: teacher._id,
      summary: `Added teacher ${teacher.name}`,
    });
    res.status(201).json({ success: true, data: teacher });
  } catch (err) {
    if (uploadedPhoto?.publicId) {
      await deleteFromStorage(uploadedPhoto.publicId);
    }
    throw err;
  }
});

const updateTeacher = asyncHandler(async (req, res) => {
  const existing = await Teacher.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, 'Teacher not found');
  }

  const payload = buildTeacherPayload(req.body);
  let newPhoto = null;
  const oldPublicId = existing.photo?.publicId;

  if (req.file) {
    newPhoto = await uploadToStorage(req.file, 'teachers');
    payload.photo = newPhoto;
  } else if (req.body.removePhoto === true || req.body.removePhoto === 'true') {
    payload.photo = { url: '', publicId: '' };
  } else if (req.body.photo && typeof req.body.photo === 'object') {
    payload.photo = {
      url: sanitizeString(req.body.photo.url || '', 500),
      publicId: sanitizeString(req.body.photo.publicId || '', 300),
    };
  }

  try {
    Object.assign(existing, payload);
    await existing.save();

    const shouldDeleteOld =
      oldPublicId &&
      ((newPhoto && newPhoto.publicId !== oldPublicId) ||
        req.body.removePhoto === true ||
        req.body.removePhoto === 'true' ||
        (payload.photo && payload.photo.publicId !== oldPublicId));

    if (shouldDeleteOld) {
      await deleteFromStorage(oldPublicId);
    }

    await logActivity({
      req,
      action: 'UPDATE',
      resource: 'Teacher',
      resourceId: existing._id,
      summary: `Updated teacher ${existing.name}`,
    });

    res.json({ success: true, data: existing });
  } catch (err) {
    if (newPhoto?.publicId) {
      await deleteFromStorage(newPhoto.publicId);
    }
    throw err;
  }
});

const deleteTeacher = asyncHandler(async (req, res) => {
  const teacher = await Teacher.findById(req.params.id);
  if (!teacher) {
    throw new ApiError(404, 'Teacher not found');
  }

  if (teacher.photo?.publicId) {
    await deleteFromStorage(teacher.photo.publicId);
  }

  await teacher.deleteOne();

  await logActivity({
    req,
    action: 'DELETE',
    resource: 'Teacher',
    resourceId: req.params.id,
    summary: `Deleted teacher ${teacher.name}`,
  });

  res.json({ success: true, message: 'Teacher deleted successfully' });
});

module.exports = {
  getTeachers,
  getTeacherById,
  createTeacher,
  updateTeacher,
  deleteTeacher,
};
