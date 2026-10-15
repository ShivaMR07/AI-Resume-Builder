const express = require('express');
const {
  improveBullet,
  generateSummary,
  suggestSkills,
  analyzeJd,
} = require('../controllers/aiController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

router.post('/improve-bullet', improveBullet);
router.post('/generate-summary', generateSummary);
router.post('/suggest-skills', suggestSkills);
router.post('/analyze-jd', analyzeJd);

module.exports = router;
