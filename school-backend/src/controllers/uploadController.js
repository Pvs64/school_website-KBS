const uploadService = require('../services/uploadService');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { sendSuccess, sendCreated } = require('../utils/apiResponse');
const { logActivity } = require('../utils/activityLogger');

const uploadSingleImage = asyncHandler(async (req, res) => {
  const folder = req.body.folder || 'general';
  const uploaded = await uploadService.uploadSingleAsset(req.file, folder);

  await logActivity({
    req,
    action: 'UPLOAD',
    resource: 'Media',
    resourceId: uploaded.publicId,
    summary: `Uploaded image (${folder})`,
  });

  return sendCreated(res, uploaded);
});

const uploadMultipleImages = asyncHandler(async (req, res) => {
  const folder = req.body.folder || 'gallery';
  const uploaded = await uploadService.uploadMultipleAssets(req.files, folder);

  await logActivity({
    req,
    action: 'UPLOAD',
    resource: 'Media',
    summary: `Uploaded ${uploaded.length} image(s) to ${folder}`,
  });

  return sendCreated(res, uploaded, undefined, { count: uploaded.length });
});

const uploadSingleDocument = asyncHandler(async (req, res) => {
  const folder = req.body.folder || 'documents';
  const uploaded = await uploadService.uploadSingleAsset(req.file, folder);

  await logActivity({
    req,
    action: 'UPLOAD',
    resource: 'Document',
    resourceId: uploaded.publicId,
    summary: `Uploaded file ${req.file.originalname}`,
  });

  return sendCreated(res, {
    ...uploaded,
    name: req.file.originalname,
  });
});

const deleteUploadedMedia = asyncHandler(async (req, res) => {
  await uploadService.deleteAsset(req.body.publicId);
  return sendSuccess(res, undefined, { message: 'Media deleted' });
});

module.exports = {
  uploadSingleImage,
  uploadMultipleImages,
  uploadSingleDocument,
  deleteUploadedMedia,
};
