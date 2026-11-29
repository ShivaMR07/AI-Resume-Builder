const express = require('express');
const multer = require('multer');
const {
  getResumes,
  createResume,
  getResumeById,
  updateResume,
  deleteResume,
  duplicateResume,
  exportPlainText,
  exportDocx,
  uploadResume,
} = require('../controllers/resumeController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Multer memory storage configuration for PDF / DOCX upload
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const name = file.originalname.toLowerCase();
    const isAllowed =
      name.endsWith('.pdf') ||
      name.endsWith('.docx') ||
      name.endsWith('.doc') ||
      name.endsWith('.txt') ||
      file.mimetype.includes('pdf') ||
      file.mimetype.includes('word') ||
      file.mimetype.includes('officedocument') ||
      file.mimetype.includes('text');

    if (isAllowed) {
      cb(null, true);
    } else {
      cb(new Error('Please upload a valid PDF or DOCX file.'));
    }
  },
});

const uploadMiddleware = (req, res, next) => {
  upload.any()(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        error: { code: 'FILE_UPLOAD_ERROR', message: err.message || 'File upload error.' },
      });
    }
    if (req.files && req.files.length > 0) {
      req.file = req.files[0];
    }
    next();
  });
};

router.use(requireAuth);

router.get('/', getResumes);
router.post('/', createResume);
router.post('/upload', uploadMiddleware, uploadResume);
router.get('/:id', getResumeById);
router.patch('/:id', updateResume);
router.delete('/:id', deleteResume);
router.post('/:id/duplicate', duplicateResume);
router.get('/:id/export-text', exportPlainText);
router.get('/:id/export-docx', exportDocx);

module.exports = router;
