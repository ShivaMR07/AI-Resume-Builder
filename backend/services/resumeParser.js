const mammoth = require('mammoth');

/**
 * Ensures browser geometry/canvas globals expected by PDF.js / pdf-parse exist in
 * Node.js and Vercel serverless environments without throwing ReferenceError.
 */
function ensurePdfRuntimeCompatibility() {
  try {
    const canvasPkg = require('@napi-rs/canvas');
    if (typeof globalThis.DOMMatrix === 'undefined' && canvasPkg.DOMMatrix) {
      globalThis.DOMMatrix = canvasPkg.DOMMatrix;
    }
    if (typeof globalThis.ImageData === 'undefined' && canvasPkg.ImageData) {
      globalThis.ImageData = canvasPkg.ImageData;
    }
    if (typeof globalThis.Path2D === 'undefined' && canvasPkg.Path2D) {
      globalThis.Path2D = canvasPkg.Path2D;
    }
  } catch (err) {
    // Native canvas bindings are optional; fall back to minimal pure-JS shims below.
    if (process.env.NODE_ENV !== 'test') {
      console.warn('Optional @napi-rs/canvas polyfill unavailable, using minimal JS shims:', err.message);
    }
  }

  if (typeof globalThis.DOMMatrix === 'undefined') {
    globalThis.DOMMatrix = class DOMMatrix {
      constructor(init) {
        const vals = Array.isArray(init) && init.length >= 6 ? init : [1, 0, 0, 1, 0, 0];
        this.a = vals[0];
        this.b = vals[1];
        this.c = vals[2];
        this.d = vals[3];
        this.e = vals[4];
        this.f = vals[5];
      }
      multiply() { return new globalThis.DOMMatrix([this.a, this.b, this.c, this.d, this.e, this.f]); }
      translate(tx = 0, ty = 0) { return new globalThis.DOMMatrix([this.a, this.b, this.c, this.d, this.e + tx, this.f + ty]); }
      scale(sx = 1, sy = sx) { return new globalThis.DOMMatrix([this.a * sx, this.b, this.c, this.d * sy, this.e, this.f]); }
    };
  }

  if (typeof globalThis.ImageData === 'undefined') {
    globalThis.ImageData = class ImageData {
      constructor(width, height) {
        this.width = width;
        this.height = height;
        this.data = new Uint8ClampedArray((width || 0) * (height || 0) * 4);
      }
    };
  }

  if (typeof globalThis.Path2D === 'undefined') {
    globalThis.Path2D = class Path2D {
      moveTo() {}
      lineTo() {}
      bezierCurveTo() {}
      quadraticCurveTo() {}
      closePath() {}
      rect() {}
      addPath() {}
    };
  }
}

/**
 * Configures PDF worker behavior safely for serverless / Node environments
 * and provides a static require hint for Vercel's file tracer.
 */
function configurePdfParserRuntime(pdfModule) {
  // Static hint so serverless bundlers (Vercel NFT) retain pdf-parse v1's pdf.js build
  try {
    const legacyPdfJs = require('pdf-parse/lib/pdf.js/v1.10.100/build/pdf.js');
    if (legacyPdfJs) {
      legacyPdfJs.disableWorker = true;
    }
  } catch {
    // Only applies to pdf-parse v1.x bundled pdf.js path
  }

  if (pdfModule && pdfModule.PDFParse && typeof pdfModule.PDFParse.setWorker === 'function') {
    try {
      const workerPath = require.resolve('pdfjs-dist/legacy/build/pdf.worker.mjs');
      pdfModule.PDFParse.setWorker(workerPath);
    } catch {
      try {
        const workerPath = require.resolve('pdfjs-dist/build/pdf.worker.mjs');
        pdfModule.PDFParse.setWorker(workerPath);
      } catch {
        // Ignore if pdfjs-dist worker is not present (e.g., pdf-parse v1.x)
      }
    }
  }
}

/**
 * Decode common HTML entities from mammoth HTML output
 */
function decodeHtmlEntities(str = '') {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

/**
 * Extracts raw text from uploaded PDF, DOCX, or text file buffer
 * Preserves Word list bullets (<li> -> "• ") so bullet structure is retained.
 */
async function extractRawText(fileBuffer, mimeType, filename = '') {
  const lowerName = filename.toLowerCase();

  // 1. PDF Parser
  if (mimeType === 'application/pdf' || lowerName.endsWith('.pdf')) {
    try {
      ensurePdfRuntimeCompatibility();
      const pdfModule = require('pdf-parse');
      configurePdfParserRuntime(pdfModule);

      if (typeof pdfModule === 'function') {
        const pdfData = await pdfModule(fileBuffer, { version: 'v1.10.100', max: 0 });
        return pdfData.text || '';
      }
      if (pdfModule && pdfModule.PDFParse) {
        const parser = new pdfModule.PDFParse({ data: fileBuffer, verbosity: 0 });
        try {
          const pdfData = await parser.getText();
          return pdfData.text || '';
        } finally {
          if (typeof parser.destroy === 'function') {
            await parser.destroy();
          }
        }
      }
      if (pdfModule && typeof pdfModule.default === 'function') {
        const pdfData = await pdfModule.default(fileBuffer, { version: 'v1.10.100', max: 0 });
        return pdfData.text || '';
      }
      throw new Error('PDF parsing engine interface is unrecognized.');
    } catch (err) {
      console.error('PDF text extraction error:', err.message);
      throw new Error(`Failed to extract text from PDF: ${err.message}`);
    }
  }

  // 2. DOCX Parser (preserve bullet lists via HTML conversion, fallback to extractRawText)
  if (
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    mimeType === 'application/msword' ||
    lowerName.endsWith('.docx') ||
    lowerName.endsWith('.doc')
  ) {
    try {
      const htmlResult = await mammoth.convertToHtml({ buffer: fileBuffer });
      if (htmlResult && htmlResult.value && htmlResult.value.trim()) {
        const textWithBullets = htmlResult.value
          .replace(/<li[^>]*>/gi, '\n• ')
          .replace(/<\/li>/gi, '\n')
          .replace(/<\/(?:p|h[1-6]|div|tr)>/gi, '\n')
          .replace(/<br\s*\/?>/gi, '\n')
          .replace(/<[^>]+>/g, '');
        return decodeHtmlEntities(textWithBullets)
          .replace(/\n{3,}/g, '\n\n')
          .trim();
      }
      const docxResult = await mammoth.extractRawText({ buffer: fileBuffer });
      return docxResult.value || '';
    } catch (err) {
      try {
        const docxResult = await mammoth.extractRawText({ buffer: fileBuffer });
        return docxResult.value || '';
      } catch (fallbackErr) {
        console.error('DOCX extraction error:', fallbackErr.message);
        throw new Error(`Failed to extract text from Word document: ${fallbackErr.message}`);
      }
    }
  }

  // 3. Fallback text parsing
  return fileBuffer.toString('utf-8');
}

const SECTION_KEYWORDS = {
  summary: /^(?:professional\s+)?(?:summary|profile|about\s+me|executive\s+summary|overview|objective|career\s+summary)$/i,
  experience: /^(?:work\s+)?(?:experience|employment|work\s+history|professional\s+experience|career\s+history|relevant\s+experience)$/i,
  education: /^(?:education|academic\s+background|qualifications|academic\s+history|education\s+&\s+training)$/i,
  skills: /^(?:skills|technical\s+skills|core\s+competencies|core\s+competencies\s*&\s*skills|skills\s*&\s*competencies|technologies|skills\s*&\s*tools|technical\s+proficiencies|expertise)$/i,
  projects: /^(?:projects|key\s+projects|featured\s+projects|personal\s+projects|academic\s+projects|selected\s+projects)$/i,
  certifications: /^(?:certifications|certificates|licenses|credentials|training|licenses\s*&\s*certifications)$/i,
  achievements: /^(?:achievements|awards|honors|accomplishments|awards\s*&\s*honors)$/i,
};

const KNOWN_CUSTOM_HEADINGS = /^(?:languages|volunteering|volunteer\s+experience|community\s+involvement|publications|research|interests|hobbies|references|affiliations|conferences|speaking|patents)$/i;

const DEGREE_REGEX = /\b(?:Bachelor(?:'s)?|Master(?:'s)?|Doctor(?:ate)?|Associate(?:'s)?|B\.?S\.?|B\.?A\.?|B\.?Sc\.?|B\.?Tech\.?|B\.?E\.?|M\.?S\.?|M\.?A\.?|M\.?Sc\.?|M\.?Tech\.?|M\.?E\.?|M\.?B\.?A\.?|Ph\.?D\.?|Diploma|Degree)\b/i;
const SCHOOL_REGEX = /\b(?:University|College|Institute|School|Academy|Polytechnic)\b/i;

/**
 * Segments raw resume text and parses it into structured schema fields
 */
function parseResumeText(rawText = '', filename = '') {
  const cleanText = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = cleanText.split('\n').map((l) => l.trim()).filter(Boolean);
  const warnings = [];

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
    customSections: [],
    warnings: [],
    formatting: {
      accentColor: '#6366f1',
      fontFamily: 'Inter',
      spacing: 'normal',
      fontSize: 'medium',
      margins: 'normal',
      lineHeight: 'normal',
      sectionOrder: [
        'summary',
        'experience',
        'projects',
        'education',
        'skills',
        'certifications',
        'achievements',
      ],
      sectionTitles: {},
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
    result.warnings.push('No readable text could be extracted from this file.');
    return result;
  }

  // -------------------------------------------------------------
  // 1. Extract Email, Phone, Website from full text
  // -------------------------------------------------------------
  const emailMatch = cleanText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  if (emailMatch) {
    result.email = emailMatch[0].trim();
  } else {
    warnings.push('Email address was not detected automatically.');
  }

  const phoneMatch = cleanText.match(/(?:\+\d{1,3}[-.\s]?)?(?:\(\d{3}\)|\d{3})[-.\s]?\d{3}[-.\s]?\d{4}|\+\d{10,14}/);
  if (phoneMatch) {
    result.phone = phoneMatch[0].trim();
  }

  const webMatch = cleanText.match(/(?:https?:\/\/|www\.)[^\s,"•|]+|linkedin\.com\/in\/[a-zA-Z0-9_-]+|github\.com\/[a-zA-Z0-9_-]+/i);
  if (webMatch) {
    result.website = webMatch[0].startsWith('http') ? webMatch[0] : `https://${webMatch[0]}`;
  }

  // -------------------------------------------------------------
  // 2. Identify Candidate Name, Title & Location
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
      line.length < 70
    ) {
      if (
        /engineer|developer|manager|lead|director|consultant|analyst|designer|specialist|officer|scientist|administrator|architect|intern/i.test(
          line
        )
      ) {
        result.title = line;
      }
    }

    if (!result.location) {
      // Check contact line parts separated by • or |
      const contactSegments = line.split(/[•|]/).map((s) => s.trim());
      for (const seg of contactSegments) {
        if (seg.includes('@') || /\d{3}[-.\s]?\d{4}/.test(seg) || /http|linkedin|github/i.test(seg)) continue;
        const locMatch = seg.match(/^(?:[A-Z][a-zA-Z]+(?:[\s-][A-Z][a-zA-Z]+)*,\s*(?:[A-Z]{2}|[A-Za-z\s]+)|Remote)$/i);
        if (locMatch) {
          result.location = locMatch[0].trim();
          break;
        }
      }
    }
  }

  if (result.fullName) {
    result.name = `${result.fullName} - Resume`;
  } else {
    warnings.push('Candidate full name was not detected automatically.');
  }

  // -------------------------------------------------------------
  // 3. Segment by Canonical & Custom Section Headers
  // -------------------------------------------------------------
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
  const customBuckets = new Map();
  const detectedOrder = [];
  const detectedTitles = {};

  let currentSection = 'other';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const stripped = line.replace(/[:\-–—_]+$/g, '').replace(/^[:\-–—_]+/g, '').trim();

    let matchedKey = null;
    for (const [secKey, regex] of Object.entries(SECTION_KEYWORDS)) {
      if (regex.test(stripped)) {
        matchedKey = secKey;
        break;
      }
    }

    if (matchedKey) {
      currentSection = matchedKey;
      if (!detectedOrder.includes(matchedKey)) {
        detectedOrder.push(matchedKey);
        detectedTitles[matchedKey] = stripped;
      }
      continue;
    }

    if (KNOWN_CUSTOM_HEADINGS.test(stripped) && stripped.length < 40) {
      const customId = `custom-${stripped.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      currentSection = customId;
      if (!customBuckets.has(customId)) {
        customBuckets.set(customId, { id: customId, title: stripped, lines: [] });
        detectedOrder.push(customId);
      }
      continue;
    }

    if (customBuckets.has(currentSection)) {
      customBuckets.get(currentSection).lines.push(line);
    } else {
      sections[currentSection].push(line);
    }
  }

  // Preserve original section order + append any missing standard sections at the end
  if (detectedOrder.length > 0) {
    const standardKeys = ['summary', 'experience', 'projects', 'education', 'skills', 'certifications', 'achievements'];
    const remaining = standardKeys.filter((k) => !detectedOrder.includes(k));
    result.formatting.sectionOrder = [...detectedOrder, ...remaining];
    result.formatting.sectionTitles = detectedTitles;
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
      .split(/[,|•·;\n\t]/)
      .map((s) => s.replace(/^[-*•\s]+/, '').trim())
      .filter((s) => s.length > 1 && s.length < 45 && !/^(?:skills|competencies|technologies)$/i.test(s));

    const skillSet = new Set();
    tokens.forEach((s) => skillSet.add(s));
    result.skills = Array.from(skillSet).slice(0, 40);
  }

  // -------------------------------------------------------------
  // 6. Parse Work Experience (supports bulleted & unbulleted PDFs)
  // -------------------------------------------------------------
  if (sections.experience.length > 0) {
    const expLines = sections.experience;
    const dateRegex = /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|January|February|March|April|June|July|August|September|October|November|December)?\s*(?:19|20)\d{2}\s*(?:-|–|—|to)\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|January|February|March|April|June|July|August|September|October|November|December)?\s*(?:19|20)\d{2}|Present|Current)/i;

    let currentExp = null;

    for (let i = 0; i < expLines.length; i++) {
      const line = expLines[i];
      const isExplicitBullet = /^[•\-*▪◦‣]/.test(line);
      const hasDate = !isExplicitBullet && dateRegex.test(line);

      if (hasDate || (!currentExp && !isExplicitBullet && line.length < 75)) {
        if (currentExp && (currentExp.role || currentExp.company)) {
          result.experience.push(currentExp);
        }

        const dateMatch = line.match(dateRegex);
        const period = dateMatch ? dateMatch[0].trim() : '';
        const withoutDate = line
          .replace(dateRegex, '')
          .replace(/\(\s*\)/g, '')
          .replace(/[|•–—,-]+$/, '')
          .trim();

        let role = '';
        let company = '';
        if (/\s+at\s+/i.test(withoutDate)) {
          const parts = withoutDate.split(/\s+at\s+/i);
          role = parts[0].trim();
          company = parts.slice(1).join(' at ').trim();
        } else if (withoutDate.includes(' — ')) {
          const parts = withoutDate.split(' — ');
          role = parts[0].trim();
          company = parts.slice(1).join(' — ').trim();
        } else if (withoutDate.includes(' – ')) {
          const parts = withoutDate.split(' – ');
          role = parts[0].trim();
          company = parts.slice(1).join(' – ').trim();
        } else if (withoutDate.includes(' - ')) {
          const parts = withoutDate.split(' - ');
          role = parts[0].trim();
          company = parts.slice(1).join(' - ').trim();
        } else if (withoutDate.includes(' | ')) {
          const parts = withoutDate.split(' | ');
          role = parts[0].trim();
          company = parts.slice(1).join(' | ').trim();
        } else {
          role = withoutDate;
        }

        // If next line looks like a short company/role line (no bullet, no date, < 60 chars), pair it
        if (!company && i + 1 < expLines.length) {
          const nextLine = expLines[i + 1];
          if (!/^[•\-*▪◦‣]/.test(nextLine) && !dateRegex.test(nextLine) && nextLine.length < 60 && !/[.!?]$/.test(nextLine)) {
            company = nextLine.trim();
            i++;
          }
        }

        currentExp = {
          role: role || 'Position',
          company: company || '',
          period: period || '',
          summary: '',
          bullets: [],
        };
      } else if (currentExp) {
        const cleanBullet = line.replace(/^[•\-*▪◦‣\s]+/, '').trim();
        if (isExplicitBullet) {
          if (cleanBullet.length > 3) {
            currentExp.bullets.push(cleanBullet);
          }
        } else if (cleanBullet.length > 15) {
          // PDFs often drop bullet markers; treat action-sentence lines as bullets
          currentExp.bullets.push(cleanBullet);
        }
      }
    }

    if (currentExp && (currentExp.role || currentExp.company)) {
      result.experience.push(currentExp);
    }
  }

  // -------------------------------------------------------------
  // 7. Parse Education (handles "University of Texas, Austin" + "BS" properly)
  // -------------------------------------------------------------
  if (sections.education.length > 0) {
    const eduLines = sections.education;
    let currentEdu = null;

    for (let i = 0; i < eduLines.length; i++) {
      const line = eduLines[i];
      const isDegree = DEGREE_REGEX.test(line);
      const isSchool = SCHOOL_REGEX.test(line);

      const dateMatch = line.match(/(?:19|20)\d{2}\s*(?:-|–|—|to)\s*(?:(?:19|20)\d{2}|Present|Current)|(?:19|20)\d{2}/i);
      const period = dateMatch ? dateMatch[0].trim() : '';
      const cleanLine = line
        .replace(dateMatch ? dateMatch[0] : '', '')
        .replace(/\(\s*\)/g, '')
        .replace(/[|•–—,-]+$/, '')
        .trim();

      // Case A: Both school and degree on the same line (separated by —, –, |, or -)
      if (isSchool && isDegree) {
        if (currentEdu) result.education.push(currentEdu);
        const parts = cleanLine.split(/\s*(?:—|–|\|| - )\s*/);
        let school = '';
        let degree = '';
        for (const p of parts) {
          if (SCHOOL_REGEX.test(p) && !school) school = p.trim();
          else if (DEGREE_REGEX.test(p) && !degree) degree = p.trim();
        }
        currentEdu = {
          school: school || cleanLine,
          degree: degree || '',
          period,
          details: '',
        };
      } else if (isSchool) {
        // If currentEdu has a degree but no school yet, attach school to it
        if (currentEdu && !currentEdu.school && currentEdu.degree) {
          currentEdu.school = cleanLine;
          if (period && !currentEdu.period) currentEdu.period = period;
        } else {
          if (currentEdu) result.education.push(currentEdu);
          currentEdu = {
            school: cleanLine,
            degree: '',
            period,
            details: '',
          };
        }
      } else if (isDegree) {
        // If currentEdu has a school but no degree yet, attach degree to it
        if (currentEdu && currentEdu.school && !currentEdu.degree) {
          currentEdu.degree = cleanLine;
          if (period && !currentEdu.period) currentEdu.period = period;
        } else {
          if (currentEdu) result.education.push(currentEdu);
          currentEdu = {
            school: '',
            degree: cleanLine,
            period,
            details: '',
          };
        }
      } else if (currentEdu) {
        currentEdu.details = (currentEdu.details + ' ' + cleanLine).trim();
      } else {
        currentEdu = {
          school: cleanLine,
          degree: '',
          period,
          details: '',
        };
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
      if (line.length < 55 && !/^[•\-*]/.test(line)) {
        if (currentProj) result.projects.push(currentProj);
        currentProj = {
          name: line.replace(/[:\-–—]+$/, '').trim(),
          description: '',
          impact: '',
        };
      } else if (currentProj) {
        const cleanLine = line.replace(/^[-*•\s]+/, '').trim();
        if (/impact|metric|downloads|users|volume|\$|%/i.test(cleanLine) && !currentProj.impact) {
          currentProj.impact = cleanLine;
        } else {
          currentProj.description = (currentProj.description + ' ' + cleanLine).trim();
        }
      }
    }
    if (currentProj) result.projects.push(currentProj);
  }

  // -------------------------------------------------------------
  // 9. Parse Certifications, Achievements & Custom Sections
  // -------------------------------------------------------------
  if (sections.certifications.length > 0) {
    result.certifications = sections.certifications
      .map((c) => c.replace(/^[-*•\s]+/, '').trim())
      .filter((c) => c.length > 2 && c.length < 120);
  }

  if (sections.achievements.length > 0) {
    result.achievements = sections.achievements
      .map((a) => a.replace(/^[-*•\s]+/, '').trim())
      .filter((a) => a.length > 2 && a.length < 150);
  }

  for (const bucket of customBuckets.values()) {
    const items = bucket.lines
      .map((l) => l.replace(/^[-*•\s]+/, '').trim())
      .filter(Boolean)
      .map((text) => ({ title: text, subtitle: '', date: '', description: '' }));
    if (items.length > 0) {
      result.customSections.push({
        id: bucket.id,
        title: bucket.title,
        items,
      });
    }
  }

  result.warnings = warnings;
  return result;
}

module.exports = {
  extractRawText,
  parseResumeText,
};
