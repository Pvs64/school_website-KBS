const crypto = require('crypto');
const AdmissionEnquiry = require('../models/AdmissionEnquiry');
const AdmissionContent = require('../models/AdmissionContent');
const { ApiError, asyncHandler } = require('../middleware/errorMiddleware');
const { sanitizeString, escapeRegex } = require('../utils/sanitize');
const { logActivity } = require('../utils/activityLogger');

const generateApplicationNumber = async () => {
  const year = new Date().getFullYear();
  for (let i = 0; i < 5; i += 1) {
    const code = crypto.randomInt(1000, 9999);
    const appNum = `KBS-${year}-${code}`;
    const exists = await AdmissionEnquiry.exists({ applicationNumber: appNum });
    if (!exists) return appNum;
  }
  return `KBS-${year}-${Date.now().toString().slice(-5)}`;
};

const submitAdmissionEnquiry = asyncHandler(async (req, res) => {
  const studentName = sanitizeString(req.body.studentName || '', 120);
  const gradeApplying = sanitizeString(req.body.gradeApplying || '', 60);
  const parentName = sanitizeString(req.body.parentName || '', 120);
  const phone = sanitizeString(req.body.phone || '', 40);

  if (!studentName || !gradeApplying || !parentName || !phone) {
    throw new ApiError(
      400,
      'Student name, class applying for, parent name, and contact phone are required'
    );
  }

  const content = await AdmissionContent.findOne({ key: 'main' }).lean();
  const applicationNumber = await generateApplicationNumber();

  const created = await AdmissionEnquiry.create({
    applicationNumber,
    studentName,
    dob: sanitizeString(req.body.dob || '', 40),
    gender: req.body.gender || 'Not Specified',
    gradeApplying,
    academicYear: sanitizeString(req.body.academicYear || content?.academicYear || '2026-27', 30),
    parentName,
    parentRelation: sanitizeString(req.body.parentRelation || 'Parent', 40),
    email: sanitizeString(req.body.email || '', 120).toLowerCase(),
    phone,
    address: sanitizeString(req.body.address || '', 400),
    city: sanitizeString(req.body.city || '', 80),
    state: sanitizeString(req.body.state || '', 80),
    previousSchool: sanitizeString(req.body.previousSchool || 'N/A', 160),
    transportRequired: Boolean(req.body.transportRequired),
    status: 'Under Review',
    notes: 'Application submitted online via school portal.',
  });

  res.status(201).json({
    success: true,
    message: 'Admission enquiry submitted successfully! Please save your application number.',
    applicationNumber: created.applicationNumber,
    data: created,
  });
});

const getAdmissionEnquiries = asyncHandler(async (req, res) => {
  const { status, grade, search, page = 1, limit = 25 } = req.query;
  const filter = {};

  if (status && status !== 'all') filter.status = status;
  if (grade && grade !== 'all') filter.gradeApplying = grade;
  if (search) {
    const regex = new RegExp(escapeRegex(sanitizeString(search, 100)), 'i');
    filter.$or = [
      { applicationNumber: regex },
      { studentName: regex },
      { parentName: regex },
      { phone: regex },
      { email: regex },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));

  const [items, total] = await Promise.all([
    AdmissionEnquiry.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    AdmissionEnquiry.countDocuments(filter),
  ]);

  res.json({
    success: true,
    count: items.length,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum) || 1,
    data: items,
  });
});

const updateAdmissionEnquiry = asyncHandler(async (req, res) => {
  const existing = await AdmissionEnquiry.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, 'Admission enquiry not found');
  }

  if (req.body.status !== undefined) existing.status = req.body.status;
  if (req.body.notes !== undefined) existing.notes = sanitizeString(req.body.notes, 2000);

  await existing.save();

  await logActivity({
    req,
    action: 'UPDATE',
    resource: 'AdmissionEnquiry',
    resourceId: existing._id,
    summary: `Updated enquiry ${existing.applicationNumber} status to ${existing.status}`,
  });

  res.json({ success: true, data: existing });
});

const deleteAdmissionEnquiry = asyncHandler(async (req, res) => {
  const existing = await AdmissionEnquiry.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, 'Admission enquiry not found');
  }

  await existing.deleteOne();

  await logActivity({
    req,
    action: 'DELETE',
    resource: 'AdmissionEnquiry',
    resourceId: req.params.id,
    summary: `Deleted admission enquiry ${existing.applicationNumber}`,
  });

  res.json({ success: true, message: 'Admission enquiry deleted' });
});

module.exports = {
  submitAdmissionEnquiry,
  getAdmissionEnquiries,
  updateAdmissionEnquiry,
  deleteAdmissionEnquiry,
};
