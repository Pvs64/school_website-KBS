const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const { ApiError } = require('./errorMiddleware');

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_DOC_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

const ALLOWED_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.pdf']);

const UPLOADS_ROOT = path.resolve(__dirname, '../../uploads');

const ensureUploadsDir = (folder = 'general') => {
  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '');
  const target = path.join(UPLOADS_ROOT, safeFolder);
  if (!fs.existsSync(target)) {
    fs.mkdirSync(target, { recursive: true });
  }
  return { target, safeFolder };
};

const createMulterUploader = ({ allowPdf = false, maxSizeMb = 5 } = {}) => {
  const allowedMimes = allowPdf ? ALLOWED_DOC_MIMES : ALLOWED_IMAGE_MIMES;

  return multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: maxSizeMb * 1024 * 1024,
      files: 20,
    },
    fileFilter: (req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      if (!allowedMimes.has(file.mimetype) || !ALLOWED_EXTS.has(ext)) {
        return cb(
          new ApiError(
            400,
            allowPdf
              ? 'Only JPEG, PNG, WebP images and PDF files are allowed'
              : 'Only JPEG, PNG, and WebP images are allowed'
          )
        );
      }
      return cb(null, true);
    },
  });
};

const uploadBufferToCloudinary = (buffer, { folder = 'kbs-school', resourceType = 'image' }) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
        transformation:
          resourceType === 'image'
            ? [{ width: 1600, height: 1600, crop: 'limit', quality: 'auto', fetch_format: 'auto' }]
            : undefined,
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );
    stream.end(buffer);
  });

const uploadToStorage = async (file, folder = 'general') => {
  if (!file || !file.buffer) {
    throw new ApiError(400, 'No file data received');
  }

  const isPdf = file.mimetype === 'application/pdf';

  if (isCloudinaryConfigured()) {
    try {
      return await uploadBufferToCloudinary(file.buffer, {
        folder: `kbs-school/${folder}`,
        resourceType: isPdf ? 'raw' : 'image',
      });
    } catch (err) {
      console.error('Cloudinary upload failed, falling back to local disk:', err.message);
    }
  }

  // Local disk fallback when Cloudinary secret is not configured
  const { target, safeFolder } = ensureUploadsDir(folder);
  const ext = path.extname(file.originalname || '').toLowerCase() || (isPdf ? '.pdf' : '.jpg');
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const fullPath = path.join(target, filename);
  await fs.promises.writeFile(fullPath, file.buffer);

  return {
    url: `/uploads/${safeFolder}/${filename}`,
    publicId: `local:${safeFolder}/${filename}`,
  };
};

const deleteFromStorage = async (publicId) => {
  if (!publicId) return;

  if (publicId.startsWith('local:')) {
    const relPath = publicId.slice('local:'.length);
    const resolved = path.resolve(UPLOADS_ROOT, relPath);
    if (resolved.startsWith(UPLOADS_ROOT) && fs.existsSync(resolved)) {
      await fs.promises.unlink(resolved).catch(() => {});
    }
    return;
  }

  if (isCloudinaryConfigured()) {
    await cloudinary.uploader.destroy(publicId).catch((err) => {
      console.error('Cloudinary destroy error:', err.message);
    });
  }
};

module.exports = {
  uploadImage: createMulterUploader({ allowPdf: false, maxSizeMb: 5 }),
  uploadDocument: createMulterUploader({ allowPdf: true, maxSizeMb: 10 }),
  uploadToStorage,
  deleteFromStorage,
};
