const { ApiError } = require('../middleware/errorMiddleware');
const { uploadToStorage, deleteFromStorage } = require('../middleware/uploadMiddleware');

const uploadSingleAsset = async (file, folder = 'general') => {
  if (!file) {
    throw new ApiError(400, 'Please select a file to upload');
  }
  return uploadToStorage(file, folder);
};

const uploadMultipleAssets = async (files, folder = 'gallery') => {
  if (!files || files.length === 0) {
    throw new ApiError(400, 'Please select one or more image files to upload');
  }

  const uploaded = [];
  try {
    for (const file of files) {
      const item = await uploadToStorage(file, folder);
      uploaded.push(item);
    }
    return uploaded;
  } catch (err) {
    await Promise.all(uploaded.map((item) => deleteFromStorage(item.publicId)));
    throw err;
  }
};

const deleteAsset = async (publicId) => {
  if (!publicId) {
    throw new ApiError(400, 'publicId is required');
  }
  await deleteFromStorage(publicId);
};

module.exports = {
  uploadSingleAsset,
  uploadMultipleAssets,
  deleteAsset,
};
