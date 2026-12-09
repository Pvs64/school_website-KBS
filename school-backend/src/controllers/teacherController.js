const teacherService = require('../services/teacherService');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { sendSuccess, sendCreated, sendPaginated } = require('../utils/apiResponse');
const { logActivity } = require('../utils/activityLogger');

const getTeachers = asyncHandler(async (req, res) => {
  const isAdmin = req.user?.role === 'admin' && req.query.includeAll === 'true';
  const result = await teacherService.listTeachers(req.query, isAdmin);
  return sendPaginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
  });
});

const getTeacherById = asyncHandler(async (req, res) => {
  const isAdmin = req.user?.role === 'admin';
  const teacher = await teacherService.getTeacher(req.params.id, isAdmin);
  return sendSuccess(res, teacher);
});

const createTeacher = asyncHandler(async (req, res) => {
  const teacher = await teacherService.createTeacher(req.body, req.file);
  await logActivity({
    req,
    action: 'CREATE',
    resource: 'Teacher',
    resourceId: teacher._id,
    summary: `Added teacher ${teacher.name} (${teacher.designation})`,
  });
  return sendCreated(res, teacher);
});

const updateTeacher = asyncHandler(async (req, res) => {
  const updated = await teacherService.updateTeacher(req.params.id, req.body, req.file);
  await logActivity({
    req,
    action: 'UPDATE',
    resource: 'Teacher',
    resourceId: updated._id,
    summary: `Updated teacher ${updated.name}`,
  });
  return sendSuccess(res, updated);
});

const deleteTeacher = asyncHandler(async (req, res) => {
  const deleted = await teacherService.deleteTeacher(req.params.id);
  await logActivity({
    req,
    action: 'DELETE',
    resource: 'Teacher',
    resourceId: req.params.id,
    summary: `Deleted teacher ${deleted.name}`,
  });
  return sendSuccess(res, undefined, { message: 'Teacher deleted successfully' });
});

module.exports = {
  getTeachers,
  getTeacherById,
  createTeacher,
  updateTeacher,
  deleteTeacher,
};
