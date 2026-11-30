const aiService = require('../aiService');
const Resume = require('../models/Resume');
const { sendError, cleanText, isObjectId } = require('../middleware/auth');

async function improveBullet(req, res) {
  const bullet = cleanText(req.body?.bullet);
  const role = cleanText(req.body?.role);
  const company = cleanText(req.body?.company);
  const targetRole = cleanText(req.body?.targetRole);
  const userApiKey = req.body?.userApiKey || req.user.profile?.byokApiKey || '';

  if (!bullet) return sendError(res, 400, 'VALIDATION_FAILED', 'Bullet point text is required.');

  try {
    const result = await aiService.improveBulletPoint({
      bullet,
      role,
      company,
      targetRole,
      userApiKey,
    });
    return res.json(result);
  } catch (error) {
    console.error('AI bullet improvement error:', error.message);
    return res.status(500).json({ error: { code: 'AI_ERROR', message: error.message } });
  }
}

async function generateSummary(req, res) {
  const resume = req.body?.resume || {};
  const targetRole = cleanText(req.body?.targetRole || resume.title || req.user.profile?.targetRole);
  const targetCompany = cleanText(req.body?.targetCompany);
  const userApiKey = req.body?.userApiKey || req.user.profile?.byokApiKey || '';

  try {
    const result = await aiService.generateSummary({
      resume,
      targetRole,
      targetCompany,
      userApiKey,
    });
    return res.json(result);
  } catch (error) {
    console.error('AI summary generation error:', error.message);
    return res.status(500).json({ error: { code: 'AI_ERROR', message: error.message } });
  }
}

async function suggestSkills(req, res) {
  const currentSkills = Array.isArray(req.body?.currentSkills) ? req.body.currentSkills : [];
  const role = cleanText(req.body?.role);
  const jobDescription = cleanText(req.body?.jobDescription);
  const userApiKey = req.body?.userApiKey || req.user.profile?.byokApiKey || '';

  try {
    const result = await aiService.suggestSkills({
      currentSkills,
      role,
      jobDescription,
      userApiKey,
    });
    return res.json(result);
  } catch (error) {
    console.error('AI skill suggestions error:', error.message);
    return res.status(500).json({ error: { code: 'AI_ERROR', message: error.message } });
  }
}

async function analyzeJd(req, res) {
  const resume = req.body?.resume;
  const jobDescription = cleanText(req.body?.jobDescription);
  const targetRole = cleanText(req.body?.targetRole);
  const userApiKey = req.body?.userApiKey || req.user.profile?.byokApiKey || '';

  if (!resume || typeof resume !== 'object') {
    return sendError(res, 400, 'VALIDATION_FAILED', 'Resume data is required for ATS analysis.');
  }
  if (!jobDescription || jobDescription.length < 20) {
    return sendError(res, 400, 'VALIDATION_FAILED', 'Please provide a job description of at least 20 characters.');
  }

  try {
    const analysis = await aiService.analyzeJobDescription({
      resume,
      jobDescription,
      targetRole,
      userApiKey,
    });

    if (resume.id && isObjectId(resume.id)) {
      await Resume.findOneAndUpdate(
        { _id: resume.id, userId: req.user._id },
        {
          $set: {
            atsScore: {
              ...analysis,
              lastAnalyzedAt: new Date(),
            },
            jobDescription,
          },
        },
      );
    }

    return res.json({ analysis });
  } catch (error) {
    console.error('AI JD analysis error:', error.message);
    return res.status(500).json({ error: { code: 'AI_ERROR', message: error.message } });
  }
}

async function rewriteText(req, res) {
  const text = cleanText(req.body?.text);
  const tone = cleanText(req.body?.tone) || 'impactful';
  const targetRole = cleanText(req.body?.targetRole);
  const userApiKey = req.body?.userApiKey || req.user.profile?.byokApiKey || '';

  if (!text) {
    return sendError(res, 400, 'VALIDATION_FAILED', 'Text to rewrite is required.');
  }

  try {
    const result = await aiService.rewriteContent({
      text,
      tone,
      targetRole,
      userApiKey,
    });
    return res.json(result);
  } catch (error) {
    console.error('AI rewrite error:', error.message);
    return res.status(500).json({ error: { code: 'AI_ERROR', message: error.message } });
  }
}

async function checkGrammarHandler(req, res) {
  const resume = req.body?.resume || {};
  const text = cleanText(req.body?.text);
  const userApiKey = req.body?.userApiKey || req.user.profile?.byokApiKey || '';

  try {
    const result = await aiService.checkGrammar({
      resume,
      text,
      userApiKey,
    });
    return res.json(result);
  } catch (error) {
    console.error('AI grammar check error:', error.message);
    return res.status(500).json({ error: { code: 'AI_ERROR', message: error.message } });
  }
}

module.exports = {
  improveBullet,
  generateSummary,
  suggestSkills,
  analyzeJd,
  rewriteText,
  checkGrammarHandler,
};
