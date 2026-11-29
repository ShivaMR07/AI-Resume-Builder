const mammoth = require('mammoth');

/**
 * Extracts raw text from uploaded PDF, DOCX, or text file buffer
 */
async function extractRawText(fileBuffer, mimeType, filename = '') {
  const lowerName = filename.toLowerCase();

  // 1. PDF Parser
  if (mimeType === 'application/pdf' || lowerName.endsWith('.pdf')) {
    try {
      const pdfModule = require('pdf-parse');
      // Support pdf-parse v1 (function)
      if (typeof pdfModule === 'function') {
        const pdfData = await pdfModule(fileBuffer);
        return pdfData.text || '';
      }
      // Support pdf-parse v2 (class export with PDFParse)
      if (pdfModule && pdfModule.PDFParse) {
        const parser = new pdfModule.PDFParse({ data: fileBuffer });
        try {
          const pdfData = await parser.getText();
          return pdfData.text || '';
        } finally {
          if (typeof parser.destroy === 'function') {
            await parser.destroy();
          }
        }
      }
      // Support ESM default function export
      if (pdfModule && typeof pdfModule.default === 'function') {
        const pdfData = await pdfModule.default(fileBuffer);
        return pdfData.text || '';
      }
      throw new Error('PDF parsing engine interface is unrecognized.');
    } catch (err) {
      console.error('PDF text extraction error:', err.message);
      throw new Error(`Failed to extract text from PDF: ${err.message}`);
    }
  }

  // 2. DOCX Parser
  if (
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    mimeType === 'application/msword' ||
    lowerName.endsWith('.docx') ||
    lowerName.endsWith('.doc')
  ) {
    try {
      const docxResult = await mammoth.extractRawText({ buffer: fileBuffer });
      return docxResult.value || '';
    } catch (err) {
      console.error('DOCX extraction error:', err.message);
      throw new Error(`Failed to extract text from Word document: ${err.message}`);
    }
  }

  // 3. Fallback text parsing
  return fileBuffer.toString('utf-8');
}

/**
 * Segments raw resume text and parses it into structured schema fields
 */
function parseResumeText(rawText = '', filename = '') {
  const cleanText = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = cleanText.split('\n').map((l) => l.trim()).filter(Boolean);

  const result = {
    name: filename
      ? `Imported: ${filename.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ')}`
      : 'Imported Resume',
    fullName: '',
    title: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    templateId: 'modern',
    summary: '',
    skills: [],
    experience: [],
    education: [],
    projects: [],
    certifications: [],
    achievements: [],
    formatting: {
      accentColor: '#6366f1',
      fontFamily: 'Inter',
      spacing: 'normal',
      visibleSections: {
        summary: true,
        experience: true,
        projects: true,
        education: true,
        skills: true,
        certifications: true,
        achievements: true,
      },
    },
  };

  if (lines.length === 0) {
    return result;
  }

  // -------------------------------------------------------------
  // 1. Extract Email, Phone, Website from full text
  // -------------------------------------------------------------
  const emailMatch = cleanText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  if (emailMatch) {
    result.email = emailMatch[0].trim();
  }

  const phoneMatch = cleanText.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}|\+\d{10,13}/);
  if (phoneMatch) {
    result.phone = phoneMatch[0].trim();
  }

  const webMatch = cleanText.match(/(?:https?:\/\/|www\.)[^\s,"]+|linkedin\.com\/in\/[a-zA-Z0-9_-]+|github\.com\/[a-zA-Z0-9_-]+/i);
  if (webMatch) {
    result.website = webMatch[0].startsWith('http') ? webMatch[0] : `https://${webMatch[0]}`;
  }

  // -------------------------------------------------------------
  // 2. Identify Candidate Name & Professional Title
  // -------------------------------------------------------------
  const headerBlock = lines.slice(0, 8);
  for (const line of headerBlock) {
    if (
      !result.fullName &&
      !line.includes('@') &&
      !line.match(/\d{3}/) &&
      !line.toLowerCase().includes('resume') &&
      !line.toLowerCase().includes('curriculum') &&
      line.length > 2 &&
      line.length < 45 &&
      /^[A-Za-z\s.'-]+$/.test(line)
    ) {
      result.fullName = line;
      continue;
    }

    if (
      result.fullName &&
      !result.title &&
      line !== result.fullName &&
      !line.includes('@') &&
      !line.match(/\d{3}/) &&
      line.length < 60
    ) {
      if (
        /engineer|developer|manager|lead|director|consultant|analyst|designer|specialist|officer|scientist|administrator|intern/i.test(
          line
        )
      ) {
        result.title = line;
      }
    }

    // Try finding location (City, State / Country)
    if (!result.location && /(?:[A-Z][a-zA-Z]+(?:[\s-][A-Z][a-zA-Z]+)*,\s*(?:[A-Z]{2}|[A-Z][a-zA-Z]+))|Remote/i.test(line)) {
      const locMatch = line.match(/(?:[A-Za-z\s]+,\s*(?:[A-Z]{2}|[A-Za-z]+))|Remote/);
      if (locMatch) {
        result.location = locMatch[0].trim();
      }
    }
  }

  if (result.fullName) {
    result.name = `${result.fullName} - Resume`;
  }

  // -------------------------------------------------------------
  // 3. Segment by Canonical Section Headers
  // -------------------------------------------------------------
  const SECTION_KEYWORDS = {
    summary: /^(?:professional\s+)?(?:summary|profile|about\s+me|executive\s+summary|overview|objective)$/i,
    experience: /^(?:work\s+)?(?:experience|employment|work\s+history|professional\s+experience|career\s+history)$/i,
    education: /^(?:education|academic\s+background|qualifications|academic\s+history)$/i,
    skills: /^(?:skills|technical\s+skills|core\s+competencies|technologies|skills\s+&\s+tools|expertise)$/i,
    projects: /^(?:projects|key\s+projects|featured\s+projects|personal\s+projects|academic\s+projects)$/i,
    certifications: /^(?:certifications|certificates|licenses|credentials|training)$/i,
    achievements: /^(?:achievements|awards|honors|accomplishments|publications)$/i,
  };

  const sections = {
    summary: [],
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    achievements: [],
    other: [],
  };

  let currentSection = 'other';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const stripped = line.replace(/[:\-–—]/g, '').trim();

    let matched = false;
    for (const [secKey, regex] of Object.entries(SECTION_KEYWORDS)) {
      if (regex.test(stripped)) {
        currentSection = secKey;
        matched = true;
        break;
      }
    }

    if (!matched) {
      sections[currentSection].push(line);
    }
  }

  // -------------------------------------------------------------
  // 4. Parse Summary
  // -------------------------------------------------------------
  if (sections.summary.length > 0) {
    result.summary = sections.summary.join(' ').replace(/\s+/g, ' ').trim();
  }

  // -------------------------------------------------------------
  // 5. Parse Skills
  // -------------------------------------------------------------
  if (sections.skills.length > 0) {
    const rawSkillsText = sections.skills.join(', ');
    const tokens = rawSkillsText
      .split(/[,|•·;\n\t/]/)
      .map((s) => s.replace(/^[-*•\s]+/, '').trim())
      .filter((s) => s.length > 1 && s.length < 35 && !/skills|competencies|technologies/i.test(s));

    const skillSet = new Set();
    tokens.forEach((s) => skillSet.add(s));
    result.skills = Array.from(skillSet).slice(0, 30);
  }

  // -------------------------------------------------------------
  // 6. Parse Work Experience
  // -------------------------------------------------------------
  if (sections.experience.length > 0) {
    const expLines = sections.experience;
    const dateRegex = /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|January|February|March|April|June|July|August|September|October|November|December)?\s*(?:19|20)\d{2}\s*(?:-|–|—|to)\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|January|February|March|April|June|July|August|September|October|November|December)?\s*(?:19|20)\d{2}|Present|Current)/i;

    let currentExp = null;

    for (let i = 0; i < expLines.length; i++) {
      const line = expLines[i];
      const hasDate = dateRegex.test(line);

      if (hasDate || (!currentExp && line.length < 60)) {
        if (currentExp && (currentExp.role || currentExp.company)) {
          result.experience.push(currentExp);
        }

        const dateMatch = line.match(dateRegex);
        const period = dateMatch ? dateMatch[0].trim() : '';
        const withoutDate = line.replace(dateRegex, '').replace(/[|•–—,-]+$/, '').trim();

        // Split "Senior Engineer at Google" or "Google | Senior Engineer"
        let role = '';
        let company = '';
        if (withoutDate.includes(' at ')) {
          const parts = withoutDate.split(' at ');
          role = parts[0].trim();
          company = parts[1].trim();
        } else if (withoutDate.includes(' - ')) {
          const parts = withoutDate.split(' - ');
          company = parts[0].trim();
          role = parts[1].trim();
        } else if (withoutDate.includes(' | ')) {
          const parts = withoutDate.split(' | ');
          company = parts[0].trim();
          role = parts[1].trim();
        } else {
          role = withoutDate || 'Position';
        }

        currentExp = {
          role: role || 'Software Engineer',
          company: company || 'Company',
          period: period || 'Recent',
          summary: '',
          bullets: [],
        };
      } else if (currentExp) {
        if (line.startsWith('•') || line.startsWith('-') || line.startsWith('*')) {
          const cleanBullet = line.replace(/^[-*•\s]+/, '').trim();
          if (cleanBullet.length > 6) {
            currentExp.bullets.push(cleanBullet);
          }
        } else if (line.length > 15) {
          if (currentExp.bullets.length === 0 && !currentExp.summary) {
            currentExp.summary = line;
          } else {
            currentExp.bullets.push(line);
          }
        }
      }
    }

    if (currentExp && (currentExp.role || currentExp.company)) {
      result.experience.push(currentExp);
    }
  }

  // -------------------------------------------------------------
  // 7. Parse Education
  // -------------------------------------------------------------
  if (sections.education.length > 0) {
    const eduLines = sections.education;
    let currentEdu = null;

    for (let i = 0; i < eduLines.length; i++) {
      const line = eduLines[i];
      const isDegree = /(?:Bachelor|Master|B\.S\.|B\.A\.|M\.S\.|M\.A\.|B\.Tech|M\.Tech|Ph\.D\.|Associate|Degree|Diploma)/i.test(line);
      const isSchool = /(?:University|College|Institute|School|Academy)/i.test(line);

      if (isDegree || isSchool || !currentEdu) {
        if (currentEdu && (currentEdu.school || currentEdu.degree)) {
          result.education.push(currentEdu);
        }

        const dateMatch = line.match(/(?:19|20)\d{2}\s*(?:-|–|—|to)\s*(?:(?:19|20)\d{2}|Present|Current)|(?:19|20)\d{2}/i);
        const period = dateMatch ? dateMatch[0].trim() : '';
        const cleanLine = line.replace(dateMatch ? dateMatch[0] : '', '').trim();

        currentEdu = {
          school: isSchool ? cleanLine : 'University',
          degree: isDegree ? cleanLine : 'Degree Program',
          period: period || 'Recent',
          details: '',
        };
      } else if (currentEdu) {
        currentEdu.details = (currentEdu.details + ' ' + line).trim();
      }
    }

    if (currentEdu && (currentEdu.school || currentEdu.degree)) {
      result.education.push(currentEdu);
    }
  }

  // -------------------------------------------------------------
  // 8. Parse Projects
  // -------------------------------------------------------------
  if (sections.projects.length > 0) {
    const projLines = sections.projects;
    let currentProj = null;

    for (let i = 0; i < projLines.length; i++) {
      const line = projLines[i];
      if (line.length < 50 && !line.startsWith('•') && !line.startsWith('-')) {
        if (currentProj) result.projects.push(currentProj);
        currentProj = {
          name: line.replace(/[:\-–—]+$/, '').trim(),
          description: '',
          impact: '',
        };
      } else if (currentProj) {
        const cleanLine = line.replace(/^[-*•\s]+/, '').trim();
        if (/impact|metric|downloads|users|volume|\$|\%/i.test(cleanLine)) {
          currentProj.impact = cleanLine;
        } else {
          currentProj.description = (currentProj.description + ' ' + cleanLine).trim();
        }
      }
    }
    if (currentProj) result.projects.push(currentProj);
  }

  // -------------------------------------------------------------
  // 9. Parse Certifications & Achievements
  // -------------------------------------------------------------
  if (sections.certifications.length > 0) {
    result.certifications = sections.certifications
      .map((c) => c.replace(/^[-*•\s]+/, '').trim())
      .filter((c) => c.length > 3 && c.length < 80);
  }

  if (sections.achievements.length > 0) {
    result.achievements = sections.achievements
      .map((a) => a.replace(/^[-*•\s]+/, '').trim())
      .filter((a) => a.length > 3 && a.length < 100);
  }

  return result;
}

module.exports = {
  extractRawText,
  parseResumeText,
};
