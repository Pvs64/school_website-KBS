const admissionService = require('../services/admissionService');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { sendSuccess, sendCreated, sendPaginated } = require('../utils/apiResponse');
const { logActivity } = require('../utils/activityLogger');

const submitAdmissionEnquiry = asyncHandler(async (req, res) => {
  const created = await admissionService.submitAdmissionEnquiry(req.body);
  return sendCreated(
    res,
    created,
    'Admission enquiry submitted successfully! Please save your application number.',
    { applicationNumber: created.applicationNumber }
  );
});

const getAdmissionEnquiries = asyncHandler(async (req, res) => {
  const result = await admissionService.listAdmissionEnquiries(req.query);
  return sendPaginated(res, result.items, {
    total: result.total,
    page: result.page,
    limit: result.limit,
  });
});

const updateAdmissionEnquiry = asyncHandler(async (req, res) => {
  const updated = await admissionService.updateAdmissionEnquiry(req.params.id, req.body);
  await logActivity({
    req,
    action: 'UPDATE',
    resource: 'AdmissionEnquiry',
    resourceId: updated._id,
    summary: `Updated enquiry ${updated.applicationNumber} status to ${updated.status}`,
  });
  return sendSuccess(res, updated);
});

const deleteAdmissionEnquiry = asyncHandler(async (req, res) => {
  const deleted = await admissionService.deleteAdmissionEnquiry(req.params.id);
  await logActivity({
    req,
    action: 'DELETE',
    resource: 'AdmissionEnquiry',
    resourceId: req.params.id,
    summary: `Deleted admission enquiry ${deleted.applicationNumber}`,
  });
  return sendSuccess(res, undefined, { message: 'Admission enquiry deleted' });
});

module.exports = {
  submitAdmissionEnquiry,
  getAdmissionEnquiries,
  updateAdmissionEnquiry,
  deleteAdmissionEnquiry,
};
