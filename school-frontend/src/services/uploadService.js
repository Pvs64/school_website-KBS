import API from './api';

export const uploadService = {
  uploadImage: (file, folder = 'general', onUploadProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    return API.post('/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    });
  },
  uploadImages: (files, folder = 'gallery', onUploadProgress) => {
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('files', file));
    formData.append('folder', folder);
    return API.post('/upload/images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    });
  },
  uploadDocument: (file, folder = 'documents', onUploadProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    return API.post('/upload/document', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    });
  },
  deleteMedia: (publicId) => API.delete('/upload', { data: { publicId } }),
};

export default uploadService;
