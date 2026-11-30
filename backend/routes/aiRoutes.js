const express = require('express');
const {
  improveBullet,
  generateSummary,
  suggestSkills,
  analyzeJd,
  rewriteText,
  checkGrammarHandler,
} = require('../controllers/aiController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

router.post('/improve-bullet', improveBullet);
router.post('/generate-summary', generateSummary);
router.post('/suggest-skills', suggestSkills);
router.post('/analyze-jd', analyzeJd);
router.post('/rewrite', rewriteText);
router.post('/grammar', checkGrammarHandler);

module.exports = router;
