const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

const uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const IMAGE_MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/avif': '.avif',
};

const IMAGE_ALLOWED_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);

const AUDIO_MIME_TO_EXT = {
  'audio/webm': '.webm',
  'video/webm': '.webm',
  'audio/ogg': '.ogg',
  'audio/mpeg': '.mp3',
  'audio/mp3': '.mp3',
  'audio/wav': '.wav',
  'audio/wave': '.wav',
  'audio/mp4': '.m4a',
  'audio/x-m4a': '.m4a',
  'audio/aac': '.aac',
};

const AUDIO_ALLOWED_EXTS = new Set(['.webm', '.ogg', '.mp3', '.wav', '.m4a', '.aac']);

const makeFilename = (prefix, originalName, fallbackExt, allowedExts, mimeMap, mimeType) => {
  const rawName = originalName || `${prefix}${fallbackExt}`;
  const extFromName = path.extname(rawName).toLowerCase();
  const baseMime = (mimeType || '').split(';')[0].trim().toLowerCase();
  const ext = allowedExts.has(extFromName)
    ? extFromName
    : mimeMap[baseMime] || fallbackExt;

  const baseName =
    path
      .basename(rawName, extFromName)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 40) || prefix;

  return `${Date.now()}-${baseName}${ext}`;
};

const imageUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      fs.mkdirSync(uploadDir, { recursive: true });
      cb(null, uploadDir);
    },
    filename: (_req, file, cb) => {
      cb(
        null,
        makeFilename('image', file.originalname, '.jpg', IMAGE_ALLOWED_EXTS, IMAGE_MIME_TO_EXT, file.mimetype)
      );
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const baseMime = (file.mimetype || '').split(';')[0].trim().toLowerCase();
    if (!IMAGE_MIME_TO_EXT[baseMime] && !IMAGE_ALLOWED_EXTS.has(ext)) {
      return cb(new Error('Unsupported image format. Use JPG, PNG, WebP, or AVIF.'));
    }
    cb(null, true);
  },
});

const voiceUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      fs.mkdirSync(uploadDir, { recursive: true });
      cb(null, uploadDir);
    },
    filename: (_req, file, cb) => {
      cb(
        null,
        makeFilename('voice', file.originalname, '.webm', AUDIO_ALLOWED_EXTS, AUDIO_MIME_TO_EXT, file.mimetype)
      );
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const baseMime = (file.mimetype || '').split(';')[0].trim().toLowerCase();
    if (!AUDIO_MIME_TO_EXT[baseMime] && !AUDIO_ALLOWED_EXTS.has(ext)) {
      return cb(new Error('Unsupported audio format. Use WebM, OGG, MP3, WAV, or M4A.'));
    }
    cb(null, true);
  },
});

const handleMulterUpload = (middleware, emptyMessage) => (req, res) => {
  middleware(req, res, (err) => {
    if (err) {
      const message =
        err.code === 'LIMIT_FILE_SIZE'
          ? 'File size exceeds the allowed limit'
          : err.message || 'Upload failed';
      return res.status(400).json({ success: false, message });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: emptyMessage });
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    return res.status(201).json({
      success: true,
      url: `${baseUrl}/uploads/${req.file.filename}`,
    });
  });
};

router.post('/', protect, adminOnly, handleMulterUpload(imageUpload.single('file'), 'Please select an image file'));
router.post('/voice', protect, handleMulterUpload(voiceUpload.single('file'), 'Please record or attach an audio clip'));

module.exports = router;
