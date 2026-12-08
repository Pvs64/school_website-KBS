const { ApiError, asyncHandler } = require('../middleware/errorMiddleware');
const { uploadToStorage, deleteFromStorage } = require('../middleware/uploadMiddleware');
const { logActivity } = require('../utils/activityLogger');

const uploadSingleImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select an image file to upload');
  }

  const folder = req.body.folder || 'general';
  const uploaded = await uploadToStorage(req.file, folder);

  await logActivity({
    req,
    action: 'UPLOAD',
    resource: 'Media',
    resourceId: uploaded.publicId,
    summary: `Uploaded image (${folder})`,
  });

  res.status(201).json({
    success: true,
    data: uploaded,
  });
});

const uploadMultipleImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new ApiError(400, 'Please select one or more image files to upload');
  }

  const folder = req.body.folder || 'gallery';
  const uploaded = [];

  try {
    for (const file of req.files) {
      const item = await uploadToStorage(file, folder);
      uploaded.push(item);
    }
  } catch (err) {
    // Cleanup partial uploads to prevent orphaned files
    await Promise.all(uploaded.map((item) => deleteFromStorage(item.publicId)));
    throw err;
  }

  await logActivity({
    req,
    action: 'UPLOAD',
    resource: 'Media',
    summary: `Uploaded ${uploaded.length} image(s) to ${folder}`,
  });

  res.status(201).json({
    success: true,
    count: uploaded.length,
    data: uploaded,
  });
});

const uploadSingleDocument = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select a document or image file to upload');
  }

  const folder = req.body.folder || 'documents';
  const uploaded = await uploadToStorage(req.file, folder);

  await logActivity({
    req,
    action: 'UPLOAD',
    resource: 'Document',
    resourceId: uploaded.publicId,
    summary: `Uploaded file ${req.file.originalname}`,
  });

  res.status(201).json({
    success: true,
    data: {
      ...uploaded,
      name: req.file.originalname,
    },
  });
});

const deleteUploadedMedia = asyncHandler(async (req, res) => {
  const { publicId } = req.body;
  if (!publicId) {
    throw new ApiError(400, 'publicId is required');
  }
  await deleteFromStorage(publicId);
  res.json({ success: true, message: 'Media deleted' });
});

module.exports = {
  uploadSingleImage,
  uploadMultipleImages,
  uploadSingleDocument,
  deleteUploadedMedia,
};
