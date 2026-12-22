const fs = require('fs');
const path = require('path');
const multer = require('multer');
const AppError = require('../utils/AppError');

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = (Number(process.env.MAX_FILE_SIZE_MB) || 3) * 1024 * 1024;

const createImageUploader = (subFolder) => {
  const destinationDir = path.resolve(process.cwd(), 'uploads', subFolder);

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      fs.mkdirSync(destinationDir, { recursive: true });
      cb(null, destinationDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const safeName = `${subFolder}-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
      cb(null, safeName);
    },
  });

  const fileFilter = (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return cb(
        new AppError('Format file tidak didukung. Gunakan JPG, PNG, atau WEBP.', 400),
        false
      );
    }
    return cb(null, true);
  };

  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: MAX_FILE_SIZE,
    },
  });
};

const deleteFileIfExists = (relativeUrlPath) => {
  if (!relativeUrlPath || !relativeUrlPath.startsWith('/uploads/')) {
    return;
  }
  const fullPath = path.resolve(process.cwd(), relativeUrlPath.replace(/^\//, ''));
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, () => {});
  }
};

const uploadAvatar = createImageUploader('avatars').single('avatar');
const uploadCover = createImageUploader('covers').single('cover');
const uploadScreenshot = createImageUploader('screenshots').single('screenshot');

module.exports = {
  uploadAvatar,
  uploadCover,
  uploadScreenshot,
  deleteFileIfExists,
};
