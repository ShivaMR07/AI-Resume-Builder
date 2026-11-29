const Resume = require('../models/Resume');
const { resumeFields } = require('../config/constants');
const { sendError, isObjectId } = require('../middleware/auth');

function filterResumeBody(body) {
  return Object.fromEntries(
    Object.entries(body || {}).filter(([key]) => resumeFields.has(key)),
  );
}

// Get all resumes owned by authenticated user
async function getResumes(req, res) {
  try {
    const resumes = await Resume.find({ userId: req.user._id }).sort({ updatedAt: -1 });
    return res.json({ resumes });
  } catch (error) {
    console.error('Resume list error:', error.message);
    return res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Could not load resumes.' } });
  }
}

// Create a new resume
async function createResume(req, res) {
  try {
    const payload = filterResumeBody(req.body);
    const resume = await Resume.create({
      ...payload,
      userId: req.user._id,
      name: payload.name || 'Untitled resume',
      fullName: payload.fullName || '',
    });
    return res.status(201).json({ resume });
  } catch (error) {
    console.error('Resume create error:', error.message);
    return res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Could not create resume.' } });
  }
}

// Get a single resume by ID
async function getResumeById(req, res) {
  if (!isObjectId(req.params.id)) return sendError(res, 400, 'INVALID_ID', 'Invalid resume ID.');
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resume) return sendError(res, 404, 'RESUME_NOT_FOUND', 'Resume not found.');
    return res.json({ resume });
  } catch (error) {
    console.error('Resume get error:', error.message);
    return res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Could not load resume.' } });
  }
}

// Update resume details
async function updateResume(req, res) {
  if (!isObjectId(req.params.id)) return sendError(res, 400, 'INVALID_ID', 'Invalid resume ID.');
  try {
    const updates = filterResumeBody(req.body);
    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: updates },
      { returnDocument: 'after', runValidators: true },
    );
    if (!resume) return sendError(res, 404, 'RESUME_NOT_FOUND', 'Resume not found.');
    return res.json({ resume });
  } catch (error) {
    console.error('Resume update error:', error.message);
    return res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Could not update resume.' } });
  }
}

// Delete resume
async function deleteResume(req, res) {
  if (!isObjectId(req.params.id)) return sendError(res, 400, 'INVALID_ID', 'Invalid resume ID.');
  try {
    const deleted = await Resume.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!deleted) return sendError(res, 404, 'RESUME_NOT_FOUND', 'Resume not found.');
    return res.json({ success: true, id: req.params.id });
  } catch (error) {
    console.error('Resume delete error:', error.message);
    return res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Could not delete resume.' } });
  }
}

// Duplicate a resume
async function duplicateResume(req, res) {
  if (!isObjectId(req.params.id)) return sendError(res, 400, 'INVALID_ID', 'Invalid resume ID.');
  try {
    const source = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!source) return sendError(res, 404, 'RESUME_NOT_FOUND', 'Source resume not found.');

    const cloneData = source.toObject();
    delete cloneData._id;
    delete cloneData.createdAt;
    delete cloneData.updatedAt;
    cloneData.name = `Copy of ${source.name || 'Resume'}`;
    cloneData.userId = req.user._id;

    const duplicated = await Resume.create(cloneData);
    return res.status(201).json({ resume: duplicated });
  } catch (error) {
    console.error('Resume duplicate error:', error.message);
    return res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Could not duplicate resume.' } });
  }
}

// Plain Text Exporter
async function exportPlainText(req, res) {
  if (!isObjectId(req.params.id)) return sendError(res, 400, 'INVALID_ID', 'Invalid resume ID.');
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resume) return sendError(res, 404, 'RESUME_NOT_FOUND', 'Resume not found.');

    const lines = [];
    if (resume.fullName) lines.push(resume.fullName.toUpperCase());
    if (resume.title) lines.push(resume.title);
    const contacts = [resume.email, resume.phone, resume.location, resume.website].filter(Boolean).join(' | ');
    if (contacts) lines.push(contacts);
    lines.push('\n' + '='.repeat(60) + '\n');

    if (resume.summary) {
      lines.push('PROFESSIONAL SUMMARY');
      lines.push('-'.repeat(40));
      lines.push(resume.summary + '\n');
    }

    if (resume.skills?.length) {
      lines.push('CORE COMPETENCIES & TECHNICAL SKILLS');
      lines.push('-'.repeat(40));
      lines.push(resume.skills.join(' • ') + '\n');
    }

    if (resume.experience?.length) {
      lines.push('PROFESSIONAL EXPERIENCE');
      lines.push('-'.repeat(40));
      resume.experience.forEach((exp) => {
        lines.push(`${exp.role || ''} | ${exp.company || ''} (${exp.period || ''})`);
        if (exp.summary) lines.push(exp.summary);
        (exp.bullets || []).forEach((b) => lines.push(`* ${b}`));
        lines.push('');
      });
    }

    if (resume.projects?.length) {
      lines.push('KEY PROJECTS');
      lines.push('-'.repeat(40));
      resume.projects.forEach((p) => {
        lines.push(`${p.name || ''} ${p.impact ? `[Impact: ${p.impact}]` : ''}`);
        if (p.description) lines.push(p.description);
        lines.push('');
      });
    }

    if (resume.education?.length) {
      lines.push('EDUCATION');
      lines.push('-'.repeat(40));
      resume.education.forEach((edu) => {
        lines.push(`${edu.degree || ''} - ${edu.school || ''} (${edu.period || ''})`);
        if (edu.details) lines.push(edu.details);
      });
      lines.push('');
    }

    if (resume.certifications?.length) {
      lines.push('CERTIFICATIONS');
      lines.push('-'.repeat(40));
      lines.push(resume.certifications.join('\n') + '\n');
    }

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${(resume.name || 'resume').replace(/\s+/g, '_')}_ATS.txt"`);
    return res.send(lines.join('\n'));
  } catch (error) {
    console.error('Resume text export error:', error.message);
    return res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Could not export plain text resume.' } });
  }
}

// Word DOCX Exporter
const { generateDocxBuffer } = require('../services/docxExportService');

async function exportDocx(req, res) {
  if (!isObjectId(req.params.id)) return sendError(res, 400, 'INVALID_ID', 'Invalid resume ID.');
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resume) return sendError(res, 404, 'RESUME_NOT_FOUND', 'Resume not found.');

    const buffer = await generateDocxBuffer(resume);
    const cleanName = (resume.name || 'resume')
      .replace(/[<>:"/\\|?*]/g, '')
      .replace(/\s+/g, '_');

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="${cleanName}_Resume.docx"`);
    return res.send(buffer);
  } catch (error) {
    console.error('Resume DOCX export error:', error.message);
    return res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Could not export Word document.' } });
  }
}

// Upload and parse an existing resume (PDF / DOCX)
const { extractRawText, parseResumeText } = require('../services/resumeParser');

async function uploadResume(req, res) {
  try {
    if (!req.file) {
      return sendError(res, 400, 'NO_FILE_UPLOADED', 'Please upload a PDF or DOCX resume file.');
    }

    const { buffer, mimetype, originalname } = req.file;
    const rawText = await extractRawText(buffer, mimetype, originalname);

    if (!rawText || rawText.trim().length < 20) {
      return sendError(
        res,
        400,
        'UNREADABLE_RESUME',
        'Could not extract readable text from the uploaded document. Please ensure the file is not password-protected or empty.'
      );
    }

    const parsedData = parseResumeText(rawText, originalname);

    // If user has a name in profile and none was detected, fallback
    if (!parsedData.fullName && req.user.profile?.fullName) {
      parsedData.fullName = req.user.profile.fullName;
    }

    const resume = await Resume.create({
      ...parsedData,
      userId: req.user._id,
      name: parsedData.name || `Imported Resume (${new Date().toLocaleDateString()})`,
    });

    return res.status(201).json({
      message: 'Resume parsed and imported successfully.',
      resume,
      extractedCharacterCount: rawText.length,
    });
  } catch (error) {
    console.error('Resume upload/parse error:', error);
    return res.status(400).json({
      error: { code: 'PARSE_FAILED', message: error.message || 'Resume parsing failed.' },
    });
  }
}

module.exports = {
  getResumes,
  createResume,
  getResumeById,
  updateResume,
  deleteResume,
  duplicateResume,
  exportPlainText,
  exportDocx,
  uploadResume,
};
