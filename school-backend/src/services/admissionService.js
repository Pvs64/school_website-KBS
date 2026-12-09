const crypto = require('crypto');
const AdmissionEnquiry = require('../models/AdmissionEnquiry');
const AdmissionContent = require('../models/AdmissionContent');
const { ApiError } = require('../middleware/errorMiddleware');
const { sanitizeString } = require('../utils/sanitize');
const { parsePagination, buildSearchOr } = require('./mediaAssetService');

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

const submitAdmissionEnquiry = async (body = {}) => {
  const studentName = sanitizeString(body.studentName || '', 120);
  const gradeApplying = sanitizeString(body.gradeApplying || '', 60);
  const parentName = sanitizeString(body.parentName || '', 120);
  const phone = sanitizeString(body.phone || '', 40);

  if (!studentName || !gradeApplying || !parentName || !phone) {
    throw new ApiError(
      400,
      'Student name, class applying for, parent name, and contact phone are required'
    );
  }

  const content = await AdmissionContent.findOne({ key: 'main' }).lean();
  const applicationNumber = await generateApplicationNumber();

  return AdmissionEnquiry.create({
    applicationNumber,
    studentName,
    dob: sanitizeString(body.dob || '', 40),
    gender: body.gender || 'Not Specified',
    gradeApplying,
    academicYear: sanitizeString(body.academicYear || content?.academicYear || '2026-27', 30),
    parentName,
    parentRelation: sanitizeString(body.parentRelation || 'Parent', 40),
    email: sanitizeString(body.email || '', 120).toLowerCase(),
    phone,
    address: sanitizeString(body.address || '', 400),
    city: sanitizeString(body.city || '', 80),
    state: sanitizeString(body.state || '', 80),
    previousSchool: sanitizeString(body.previousSchool || 'N/A', 160),
    transportRequired: Boolean(body.transportRequired),
    status: 'Under Review',
    notes: 'Application submitted online via school portal.',
  });
};

const listAdmissionEnquiries = async (query = {}) => {
  const { status, grade, search } = query;
  const filter = {};

  if (status && status !== 'all') filter.status = status;
  if (grade && grade !== 'all') filter.gradeApplying = grade;

  const orConditions = buildSearchOr(search, [
    'applicationNumber',
    'studentName',
    'parentName',
    'phone',
    'email',
  ]);
  if (orConditions) filter.$or = orConditions;

  const { page, limit, skip } = parsePagination(query, 25, 100);

  const [items, total] = await Promise.all([
    AdmissionEnquiry.find(filter).select('-__v').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    AdmissionEnquiry.countDocuments(filter),
  ]);

  return { items, total, page, limit };
};

const updateAdmissionEnquiry = async (id, body = {}) => {
  const existing = await AdmissionEnquiry.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Admission enquiry not found');
  }

  if (body.status !== undefined) existing.status = body.status;
  if (body.notes !== undefined) existing.notes = sanitizeString(body.notes, 2000);

  await existing.save();
  return existing;
};

const deleteAdmissionEnquiry = async (id) => {
  const existing = await AdmissionEnquiry.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Admission enquiry not found');
  }

  await existing.deleteOne();
  return existing;
};

module.exports = {
  submitAdmissionEnquiry,
  listAdmissionEnquiries,
  updateAdmissionEnquiry,
  deleteAdmissionEnquiry,
};
