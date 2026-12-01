import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';
import AppError from '../utilities/AppError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(new AppError('Only JPG, PNG, and WEBP image files are allowed.', 400));
    }
    return cb(null, true);
  },
});

export const uploadSingleImage = upload.single('image');

const MIME_EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

/**
 * Upload an image buffer to Cloudinary when configured, or store locally in backend/uploads/.
 */
export async function saveUploadedImage(file, req) {
  if (!file) {
    return { imageUrl: null, imagePublicId: null };
  }

  if (isCloudinaryConfigured) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'findback/items',
          resource_type: 'image',
        },
        (err, uploaded) => {
          if (err) return reject(err);
          return resolve(uploaded);
        }
      );
      stream.end(file.buffer);
    });

    return {
      imageUrl: result.secure_url,
      imagePublicId: result.public_id,
    };
  }

  // Local fallback for development when Cloudinary credentials are not set
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  const ext = MIME_EXT[file.mimetype] || '.jpg';
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  await fs.writeFile(path.join(UPLOADS_DIR, filename), file.buffer);

  const origin = req ? `${req.protocol}://${req.get('host')}` : '';
  return {
    imageUrl: `${origin}/uploads/${filename}`,
    imagePublicId: `local:${filename}`,
  };
}

export async function deleteUploadedImage(imagePublicId) {
  if (!imagePublicId) return;

  if (imagePublicId.startsWith('local:')) {
    const filename = imagePublicId.slice(6);
    const filePath = path.join(UPLOADS_DIR, path.basename(filename));
    await fs.unlink(filePath).catch(() => {});
    return;
  }

  if (isCloudinaryConfigured) {
    await cloudinary.uploader.destroy(imagePublicId).catch(() => {});
  }
}
