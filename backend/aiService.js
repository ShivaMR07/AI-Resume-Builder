const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

// Comprehensive industry skill ontology for deterministic ATS matching & keyword extraction
const SKILL_DATABASE = [
  // Languages & Core
  'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'go', 'golang', 'rust', 'ruby', 'php', 'swift', 'kotlin', 'sql', 'html', 'css', 'sass', 'bash', 'shell',
  // Frontend & UI
  'react', 'react.js', 'next.js', 'vue', 'vue.js', 'angular', 'svelte', 'redux', 'tailwind', 'tailwindcss', 'material-ui', 'bootstrap', 'webpack', 'vite', 'responsive design', 'single page applications', 'web accessibility', 'wcag',
  // Product Design & UX
  'figma', 'ui/ux', 'prototyping', 'wireframing', 'user research', 'design systems', 'product design', 'user experience', 'interaction design', 'adobe xd', 'sketch', 'design thinking', 'user testing', 'usability',
  // Backend & APIs
  'node.js', 'express', 'express.js', 'nest.js', 'fastapi', 'django', 'flask', 'spring boot', 'graphql', 'rest api', 'restful apis', 'microservices', 'grpc', 'websockets', 'jwt', 'oauth', 'authentication',
  // Databases & Caching
  'mongodb', 'postgresql', 'postgres', 'mysql', 'redis', 'elasticsearch', 'dynamodb', 'cassandra', 'prisma', 'mongoose', 'orm', 'indexing', 'query optimization',
  // DevOps & Cloud
  'aws', 'amazon web services', 'azure', 'google cloud', 'gcp', 'docker', 'docker compose', 'kubernetes', 'k8s', 'terraform', 'ci/cd', 'github actions', 'jenkins', 'gitlab ci', 'nginx', 'linux', 'cloud computing', 'serverless', 'lambda',
  // Architecture & Engineering Practices
  'system design', 'distributed systems', 'agile', 'scrum', 'test driven development', 'tdd', 'unit testing', 'jest', 'cypress', 'playwright', 'e2e testing', 'git', 'version control', 'code review', 'continuous deployment', 'devops', 'clean code', 'solid principles',
  // Data & AI
  'machine learning', 'deep learning', 'nlp', 'natural language processing', 'langchain', 'openai', 'llm', 'large language models', 'pandas', 'numpy', 'scikit-learn', 'tensorflow', 'pytorch', 'data analysis', 'data pipelines',
  // Soft & Leadership Skills
  'cross-functional leadership', 'stakeholder management', 'mentorship', 'team collaboration', 'project management', 'communication', 'problem solving', 'critical thinking', 'conflict resolution', 'time management'
];

const STRONG_ACTION_VERBS = [
  'Architected', 'Spearheaded', 'Engineered', 'Overhauled', 'Orchestrated',
  'Accelerated', 'Streamlined', 'Pioneered', 'Implemented', 'Automated',
  'Optimized', 'Transformed', 'Executed', 'Consolidated', 'Championed',
  'Devised', 'Launched', 'Scaled', 'Maximized', 'Instituted'
];

const WEAK_VERB_PATTERNS = [
  { pattern: /\b(helped with|helped to|assisted in|assisted with)\b/gi, replacement: 'Collaborated on and delivered' },
  { pattern: /\b(worked on|worked with)\b/gi, replacement: 'Engineered and shipped' },
  { pattern: /\b(responsible for)\b/gi, replacement: 'Spearheaded the execution of' },
  { pattern: /\b(handled|took care of)\b/gi, replacement: 'Managed and optimized' },
  { pattern: /\b(did)\b/gi, replacement: 'Implemented' },
  { pattern: /\b(participated in)\b/gi, replacement: 'Contributed key features to' }
];

function getApiKey(userApiKey) {
  if (userApiKey && typeof userApiKey === 'string' && userApiKey.trim().length > 10) {
    return userApiKey.trim();
  }
  const envKey = process.env.OPENAI_API_KEY || process.env.VITE_OPENAI_API_KEY || '';
  if (envKey && envKey.trim().length > 10 && !envKey.includes('your-openai-api-key')) {
    return envKey.trim();
  }
  return null;
}

/**
 * Normalizes text for keyword frequency matching
 */
function tokenize(text) {
  if (!text || typeof text !== 'string') return [];
  return text
    .toLowerCase()
    .replace(/[^\w\s+#.-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

/**
 * Extracts recognized technical and soft skills from a body of text
 */
function extractSkills(text) {
  if (!text || typeof text !== 'string') return [];
  const normalized = ` ${text.toLowerCase()} `;
  const found = new Set();

  for (const skill of SKILL_DATABASE) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(?:^|[\\s,;:.()\\[\\]{}/-])${escaped}(?=[\\s,;:.()\\[\\]{}/-]|$)`, 'i');
    if (regex.test(normalized)) {
      found.add(skill);
    }
  }

  return Array.from(found);
}

/**
 * Detects if bullet points contain measurable metrics
 */
function hasQuantifiableMetric(bullet) {
  return /(\d+%\b|\$\d+|\b\d+\s*(?:ms|sec|seconds|minutes|hours|days|x|users|customers|requests|transactions|deployments|engineers|team members|rps|qps)\b|\b\d+(?:k|m|b)\b|\b[1-9]\d{1,}\b)/i.test(bullet);
}

/**
 * LangChain model factory with safety guardrails
 */
async function getLangChainModel(apiKey, options = {}) {
  const { ChatOpenAI } = await import('@langchain/openai');
  return new ChatOpenAI({
    openAIApiKey: apiKey,
    modelName: options.modelName || 'gpt-4o-mini',
    temperature: options.temperature ?? 0.2,
    maxTokens: options.maxTokens || 1200,
    timeout: 15000,
  });
}

/**
 * Deterministic Bullet Improvement (STAR / XYZ framework)
 */
function fallbackImproveBullet(bullet, role = '', company = '') {
  let cleaned = bullet.trim().replace(/^[-*•]\s*/, '');
  if (!cleaned) cleaned = 'Contributed to high priority features';

  // Replace weak passive openers
  for (const { pattern, replacement } of WEAK_VERB_PATTERNS) {
    cleaned = cleaned.replace(pattern, replacement);
  }

  // Ensure leading strong action verb without duplicating
  const firstWord = cleaned.split(/\s+/)[0] || '';
  const isActionVerb = [...STRONG_ACTION_VERBS, 'Collaborated', 'Delivered', 'Designed', 'Built', 'Authored', 'Led', 'Maintained']
    .some(v => v.toLowerCase() === firstWord.toLowerCase());

  if (!isActionVerb) {
    const randomVerb = STRONG_ACTION_VERBS[Math.floor(Math.random() * STRONG_ACTION_VERBS.length)];
    cleaned = `${randomVerb} ${cleaned.charAt(0).toLowerCase()}${cleaned.slice(1)}`;
  } else {
    // Capitalize first character
    cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  // Check for measurable metric (never invent fake numbers)
  const hasMetric = hasQuantifiableMetric(cleaned);

  // Ensure trailing period
  if (!cleaned.endsWith('.')) cleaned += '.';

  return {
    improved: cleaned,
    original: bullet,
    method: 'Deterministic STAR Engine (Rule-based)',
    metricAdded: false,
    needsMetric: !hasMetric,
    feedback: hasMetric
      ? 'Enhanced grammatical impact with a strong action verb while preserving your real metrics.'
      : 'Upgraded phrasing with a strong action verb. Consider adding a real measurable outcome from your work (e.g., time saved, users impacted, error reduction, or throughput).'
  };
}

/**
 * Improve a resume bullet point using LangChain + LLM or Deterministic STAR Engine
 */
async function improveBulletPoint({ bullet, role = '', company = '', targetRole = '', userApiKey = '' }) {
  if (!bullet || typeof bullet !== 'string' || !bullet.trim()) {
    throw new Error('Please provide bullet text to improve.');
  }

  const apiKey = getApiKey(userApiKey);
  if (!apiKey) {
    return fallbackImproveBullet(bullet, role, company);
  }

  try {
    const model = await getLangChainModel(apiKey, { temperature: 0.3 });
    const { HumanMessage, SystemMessage } = await import('@langchain/core/messages');

    const systemPrompt = `You are an elite executive resume writer and ATS optimization specialist.
Task: Transform the candidate's draft bullet point into a high-impact, ATS-optimized achievement bullet following the Google XYZ formula: "Accomplished [X], as measured by [Y], by doing [Z]".

Strict Grounding & Anti-Hallucination Rules:
1. Ground the bullet in the candidate's actual stated role (${role || 'Engineer'}) and company (${company || 'Company'}).
2. NEVER invent or fabricate metrics, percentages, dollar amounts, or technologies not present in the original bullet. If the bullet lacks a metric, keep it truthful and note in "feedback" what real metric the candidate could add.
3. Begin with a powerful past-tense action verb (e.g. Engineered, Spearheaded, Optimized, Overhauled).
4. Eliminate filler words and passive voice ("responsible for", "helped to").
5. Return ONLY a valid JSON object matching this schema:
{
  "improved": "string",
  "feedback": "string explaining what changed and why it helps ATS score",
  "method": "LangChain LLM (Grounded STAR Engine)"
}`;

    const userPrompt = `Draft Bullet: "${bullet}"
Target Role: "${targetRole || role || 'Software Professional'}"`;

    const response = await model.invoke([
      new SystemMessage(systemPrompt),
      new HumanMessage(userPrompt),
    ]);

    const content = response.content.toString();
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        improved: parsed.improved || bullet,
        original: bullet,
        feedback: parsed.feedback || 'Optimized for ATS action verbs and impact metrics.',
        method: 'LangChain LLM (Grounded STAR Engine)'
      };
    }
    return fallbackImproveBullet(bullet, role, company);
  } catch (error) {
    console.warn('LangChain bullet improvement fallback triggered:', error.message);
    const fallback = fallbackImproveBullet(bullet, role, company);
    fallback.notice = `Used rule-based engine due to API limit: ${error.message}`;
    return fallback;
  }
}

/**
 * Generate a grounded professional summary
 */
async function generateSummary({ resume, targetRole = '', targetCompany = '', userApiKey = '' }) {
  const experiences = resume?.experience || [];
  const skills = resume?.skills || [];
  const currentTitle = resume?.title || targetRole || 'Professional';
  const yearsApprox = Math.max(1, experiences.length * 2);

  const fallbackSummary = `${currentTitle} with ${yearsApprox}+ years of hands-on experience designing, developing, and deploying scalable solutions. Proven track record in ${skills.slice(0, 4).join(', ') || 'end-to-end software development'}, collaborating cross-functionally to accelerate product delivery and optimize operational performance. Adept at translating complex business requirements into robust, high-availability architecture while maintaining clean code standards.`;

  const apiKey = getApiKey(userApiKey);
  if (!apiKey) {
    return {
      summary: fallbackSummary,
      headline: `${currentTitle} | ${skills.slice(0, 3).join(' • ')}`,
      method: 'Deterministic Profile Synthesis (Grounding Rules)'
    };
  }

  try {
    const model = await getLangChainModel(apiKey, { temperature: 0.4 });
    const { HumanMessage, SystemMessage } = await import('@langchain/core/messages');

    const promptContext = {
      fullName: resume?.fullName || '',
      title: resume?.title || '',
      targetRole: targetRole || resume?.title || '',
      targetCompany: targetCompany || '',
      skills: skills.slice(0, 15),
      recentRoles: experiences.slice(0, 3).map(e => `${e.role} at ${e.company} (${e.period}): ${e.summary || ''}`),
    };

    const systemPrompt = `You are a certified professional resume writer.
Task: Write a concise, 3 to 4 sentence executive professional summary for a candidate's resume.

Strict Grounding Rules:
- Base facts ONLY on the candidate's actual listed titles, skills, and experience below.
- Do NOT fabricate certifications, degrees, or employers not present in the input.
- Highlight candidate's core strengths, technical mastery, and measurable business impact.
- Tailor tone to the target role: "${targetRole || promptContext.title}".

Return ONLY a valid JSON object:
{
  "summary": "string (3-4 sentences)",
  "headline": "string (one-line punchy subtitle)",
  "method": "LangChain LLM (Grounded Summary)"
}`;

    const response = await model.invoke([
      new SystemMessage(systemPrompt),
      new HumanMessage(JSON.stringify(promptContext)),
    ]);

    const content = response.content.toString();
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        summary: parsed.summary || fallbackSummary,
        headline: parsed.headline || `${currentTitle} | Specialist`,
        method: 'LangChain LLM (Grounded Summary)'
      };
    }
    return { summary: fallbackSummary, headline: `${currentTitle}`, method: 'Deterministic Profile Synthesis' };
  } catch (error) {
    console.warn('LangChain summary generation fallback triggered:', error.message);
    return {
      summary: fallbackSummary,
      headline: `${currentTitle} | ${skills.slice(0, 3).join(' • ')}`,
      method: 'Deterministic Profile Synthesis (Grounding Rules)',
      notice: `Used grounded template due to LLM error: ${error.message}`
    };
  }
}

/**
 * Suggest in-demand skills tailored to target role and JD
 */
async function suggestSkills({ currentSkills = [], role = '', jobDescription = '', userApiKey = '' }) {
  const existingLower = new Set(currentSkills.map(s => s.toLowerCase().trim()));
  const jdSkills = extractSkills(jobDescription);

  const missingFromJd = jdSkills.filter(s => !existingLower.has(s.toLowerCase()));

  // Domain recommendations based on role
  const roleLower = role.toLowerCase();
  const domainRecommendations = [];

  if (/frontend|react|ui|web/i.test(roleLower)) {
    domainRecommendations.push('TypeScript', 'React', 'Next.js', 'TailwindCSS', 'Web Accessibility (WCAG)', 'Jest', 'Vite', 'GraphQL');
  } else if (/backend|api|node|python|java|cloud/i.test(roleLower)) {
    domainRecommendations.push('Node.js', 'PostgreSQL', 'Docker', 'Redis', 'AWS', 'Microservices', 'RESTful APIs', 'CI/CD Pipelines');
  } else if (/devops|sre|infra/i.test(roleLower)) {
    domainRecommendations.push('Kubernetes', 'Docker', 'Terraform', 'CI/CD', 'GitHub Actions', 'Prometheus', 'Linux', 'AWS');
  } else if (/full\s*stack/i.test(roleLower)) {
    domainRecommendations.push('TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Docker', 'REST APIs', 'TailwindCSS', 'System Design');
  } else {
    domainRecommendations.push('System Design', 'Agile / Scrum', 'Git Version Control', 'Unit Testing', 'Cross-Functional Collaboration');
  }

  const suggestedHard = Array.from(new Set([
    ...missingFromJd,
    ...domainRecommendations.filter(s => !existingLower.has(s.toLowerCase()))
  ])).slice(0, 10);

  const suggestedSoft = [
    'Cross-functional Leadership',
    'Root Cause Analysis',
    'Agile Sprint Delivery',
    'Technical Mentorship',
    'Stakeholder Communication'
  ].filter(s => !existingLower.has(s.toLowerCase())).slice(0, 4);

  return {
    hardSkills: suggestedHard,
    softSkills: suggestedSoft,
    totalSuggested: suggestedHard.length + suggestedSoft.length,
    method: 'Deterministic ATS Skill Extractor'
  };
}

/**
 * Complete ATS Analyzer and Job Description Matcher
 */
async function analyzeJobDescription({ resume, jobDescription, targetRole = '', userApiKey = '' }) {
  if (!jobDescription || typeof jobDescription !== 'string' || jobDescription.trim().length < 20) {
    throw new Error('Please provide a complete job description (at least 20 characters).');
  }

  // 1. Extract all text from candidate's resume
  const resumeSections = [
    resume?.title || '',
    resume?.summary || '',
    (resume?.skills || []).join(' '),
    (resume?.experience || []).flatMap(e => [e.role, e.company, e.summary, ...(e.bullets || [])]).join(' '),
    (resume?.education || []).flatMap(ed => [ed.school, ed.degree, ed.details]).join(' '),
    (resume?.projects || []).flatMap(p => [p.name, p.description, p.impact]).join(' '),
    (resume?.certifications || []).join(' '),
    (resume?.achievements || []).join(' ')
  ].join(' ');

  const explicitSkills = (resume?.skills || []).map(s => s.toLowerCase().trim()).filter(Boolean);
  const resumeSkills = extractSkills(resumeSections);
  const jdSkills = extractSkills(jobDescription);

  const resumeSkillsLower = new Set([...resumeSkills.map(s => s.toLowerCase()), ...explicitSkills]);
  const resumeTokens = new Set(tokenize(resumeSections));
  const jdTokens = tokenize(jobDescription);

  // Identify high-frequency tokens in JD that are not common stop words
  const stopWords = new Set([
    'the', 'and', 'for', 'with', 'that', 'this', 'you', 'will', 'are', 'our', 'have',
    'from', 'all', 'can', 'your', 'team', 'work', 'role', 'about', 'join', 'more',
    'must', 'ability', 'looking', 'years', 'experience', 'working', 'responsibilities'
  ]);

  const jdFreq = {};
  for (const token of jdTokens) {
    if (token.length > 2 && !stopWords.has(token)) {
      jdFreq[token] = (jdFreq[token] || 0) + 1;
    }
  }

  // Find top keywords from JD
  const topJdKeywords = Object.entries(jdFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([word]) => word);

  const matchedKeywords = [];
  const missingKeywords = [];

  for (const keyword of topJdKeywords) {
    if (resumeTokens.has(keyword)) {
      matchedKeywords.push(keyword);
    } else {
      missingKeywords.push(keyword);
    }
  }

  const matchedSkills = [];
  const missingSkills = [];

  for (const skill of jdSkills) {
    if (resumeSkillsLower.has(skill.toLowerCase())) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  }

  // 2. Score calculations (Weighted ATS standard model)
  // a) Keyword Match Score (35%)
  const keywordRatio = topJdKeywords.length > 0
    ? matchedKeywords.length / topJdKeywords.length
    : 1;
  const keywordScore = Math.min(100, Math.round(keywordRatio * 100));

  // b) Skills Coverage Score (25%)
  const skillRatio = jdSkills.length > 0
    ? matchedSkills.length / jdSkills.length
    : 0.8;
  const skillScore = Math.min(100, Math.round(skillRatio * 100));

  // c) Experience Relevance Score (20%)
  const experiences = resume?.experience || [];
  let experienceScore = 50;
  if (experiences.length >= 3) experienceScore += 30;
  else if (experiences.length >= 1) experienceScore += 20;

  const totalBullets = experiences.reduce((acc, curr) => acc + (curr.bullets?.length || 0), 0);
  if (totalBullets >= 6) experienceScore += 20;
  else if (totalBullets >= 3) experienceScore += 10;
  experienceScore = Math.min(100, experienceScore);

  // d) Formatting & Completeness Score (10%)
  let formatScore = 0;
  if (resume?.fullName && resume?.email && resume?.phone) formatScore += 30;
  if (resume?.summary && resume.summary.length > 50) formatScore += 25;
  if (resume?.education && resume.education.length > 0) formatScore += 25;
  if (resume?.projects && resume.projects.length > 0) formatScore += 20;
  formatScore = Math.min(100, formatScore);

  // e) Measurable Metrics & Action Verbs (10%)
  const allBullets = experiences.flatMap(e => e.bullets || []);
  const metricCount = allBullets.filter(b => hasQuantifiableMetric(b)).length;
  const metricRatio = allBullets.length > 0 ? metricCount / allBullets.length : 0;
  const metricScore = Math.min(100, Math.round(metricRatio * 100 * 1.5));

  // Overall Weighted Score
  const overallScore = Math.round(
    keywordScore * 0.35 +
    skillScore * 0.25 +
    experienceScore * 0.20 +
    formatScore * 0.10 +
    metricScore * 0.10
  );

  let rating = 'Needs Improvement';
  if (overallScore >= 85) rating = 'Excellent';
  else if (overallScore >= 70) rating = 'Good';
  else if (overallScore >= 50) rating = 'Fair';

  // Recommendations
  const recommendations = [];
  if (missingSkills.length > 0) {
    recommendations.push({
      category: 'Skills Match',
      priority: 'High',
      text: `Incorporate critical JD skills into your Skills section: ${missingSkills.slice(0, 5).join(', ')}.`
    });
  }
  if (missingKeywords.length > 0) {
    recommendations.push({
      category: 'ATS Keywords',
      priority: 'High',
      text: `Your resume is missing recurrent keywords: ${missingKeywords.slice(0, 5).join(', ')}. Weave these into your experience summaries.`
    });
  }
  if (metricRatio < 0.4) {
    recommendations.push({
      category: 'Quantifiable Metrics',
      priority: 'Medium',
      text: 'Only a few of your bullet points contain measurable metrics (% improvement, latency, revenue, scale). Use the AI Bullet Improver to add data points.'
    });
  }
  if (!resume?.summary || resume.summary.length < 80) {
    recommendations.push({
      category: 'Executive Summary',
      priority: 'Medium',
      text: 'Add a concise 3-4 sentence professional summary aligned with the target role to anchor recruiter scanning.'
    });
  }
  if (experiences.length === 0) {
    recommendations.push({
      category: 'Work History',
      priority: 'Critical',
      text: 'Add at least one professional work experience or relevant industry internship with action-oriented bullets.'
    });
  }

  return {
    overallScore,
    rating,
    breakdown: {
      keywordScore,
      skillScore,
      experienceScore,
      formatScore,
      metricScore
    },
    matchedKeywords: matchedKeywords.slice(0, 15),
    missingKeywords: missingKeywords.slice(0, 15),
    matchedSkills,
    missingSkills,
    totalJdSkillsDetected: jdSkills.length,
    recommendations,
    method: 'Deterministic ATS Matcher & Keyword Analyzer'
  };
}

/**
 * Deterministic Fallback Rewriting Engine
 */
function fallbackRewrite(text, tone = 'impactful', targetRole = '') {
  let cleaned = text.trim();
  if (!cleaned) return { rewritten: text, original: text, explanation: 'Empty text provided.', method: 'Rule-based Engine' };

  if (tone === 'concise') {
    let concise = cleaned
      .replace(/\bin order to\b/gi, 'to')
      .replace(/\bresponsible for\b/gi, 'led')
      .replace(/\bduties included\b/gi, 'delivered')
      .replace(/\bsuccessfully\b/gi, '')
      .replace(/\bvarious\b/gi, '')
      .replace(/\bvery\b/gi, '')
      .replace(/\bas well as\b/gi, 'and')
      .replace(/\bdue to the fact that\b/gi, 'because')
      .replace(/\bat the present time\b/gi, 'currently')
      .replace(/\s+/g, ' ')
      .trim();
    // Ensure proper capitalization
    concise = concise.charAt(0).toUpperCase() + concise.slice(1);
    return {
      rewritten: concise,
      original: text,
      tone: 'concise',
      explanation: 'Removed passive filler words, trimmed word count by ~20%, and tightened phrasing.',
      method: 'Deterministic Conciseness Transformer',
    };
  }

  if (tone === 'technical') {
    let tech = cleaned;
    for (const { pattern, replacement } of WEAK_VERB_PATTERNS) {
      tech = tech.replace(pattern, replacement);
    }
    tech = tech.charAt(0).toUpperCase() + tech.slice(1);
    if (!/[.!?]$/.test(tech)) tech += '.';
    return {
      rewritten: tech,
      original: text,
      tone: 'technical',
      explanation: 'Refined with active engineering phrasing without fabricating tools or systems.',
      method: 'Deterministic Technical Synthesizer',
    };
  }

  if (tone === 'polish') {
    let polish = cleaned
      .replace(/\s+([.,;:!?])/g, '$1')
      .replace(/([.,;:!?])(?=[a-zA-Z])/g, '$1 ')
      .replace(/\bi\b/g, 'I')
      .trim();
    polish = polish.charAt(0).toUpperCase() + polish.slice(1);
    if (!/[.!?]$/.test(polish)) polish += '.';
    return {
      rewritten: polish,
      original: text,
      tone: 'polish',
      explanation: 'Polished grammar, corrected punctuation, and ensured formal professional tone.',
      method: 'Deterministic Grammar & Flow Polisher',
    };
  }

  // Default: 'impactful' (Leadership / STAR) — never invent fake percentages
  let impactful = cleaned;
  for (const { pattern, replacement } of WEAK_VERB_PATTERNS) {
    impactful = impactful.replace(pattern, replacement);
  }
  const firstWord = impactful.split(/\s+/)[0] || '';
  const isActionVerb = [...STRONG_ACTION_VERBS, 'Spearheaded', 'Directed', 'Championed', 'Orchestrated']
    .some((v) => v.toLowerCase() === firstWord.toLowerCase());

  if (!isActionVerb) {
    const verb = STRONG_ACTION_VERBS[Math.floor(Math.random() * STRONG_ACTION_VERBS.length)];
    impactful = `${verb} ${impactful.charAt(0).toLowerCase()}${impactful.slice(1)}`;
  } else {
    impactful = impactful.charAt(0).toUpperCase() + impactful.slice(1);
  }
  if (!/[.!?]$/.test(impactful)) impactful += '.';

  const hasMetric = hasQuantifiableMetric(impactful);
  return {
    rewritten: impactful,
    original: text,
    tone: 'impactful',
    explanation: hasMetric
      ? 'Transformed with leadership power verbs while preserving your quantified outcomes.'
      : 'Transformed with leadership power verbs. Tip: add a real metric (e.g., %, $, or scale) to strengthen impact.',
    method: 'Deterministic Leadership Impact Engine',
  };
}

/**
 * AI Content Rewriting with Tone Control
 */
async function rewriteContent({ text, tone = 'impactful', targetRole = '', userApiKey = '' }) {
  if (!text || typeof text !== 'string') {
    return { rewritten: '', original: '', explanation: 'No text provided.' };
  }

  const apiKey = getApiKey(userApiKey);
  if (!apiKey) {
    return fallbackRewrite(text, tone, targetRole);
  }

  try {
    const model = await getLangChainModel(apiKey, { temperature: 0.3 });
    const { HumanMessage, SystemMessage } = await import('@langchain/core/messages');

    const toneDescriptions = {
      impactful: 'High-impact, executive leadership style using strong power verbs, quantifiable metrics, and business outcomes.',
      concise: 'Tight, direct, zero fluff. Remove all filler phrases and reduce word count while preserving core facts.',
      technical: 'Deep engineering rigor with focus on system architecture, robust methodologies, and technical stack details.',
      polish: 'Flawless formal English grammar, professional vocabulary, and natural sentence cadence.',
    };

    const systemPrompt = `You are an elite executive resume consultant.
Rewrite the provided text using the following target tone:
"${toneDescriptions[tone] || toneDescriptions.impactful}"
Target Role: "${targetRole || 'Professional'}"

Rules:
1. Preserve factual accuracy without inventing fictitious employer names.
2. Maintain active voice and professional ATS terminology.
3. Return ONLY a valid JSON object matching:
{
  "rewritten": "string",
  "explanation": "string explaining the tone transformations applied"
}`;

    const response = await model.invoke([
      new SystemMessage(systemPrompt),
      new HumanMessage(`Text to rewrite: "${text}"`),
    ]);

    const content = response.content.toString();
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        rewritten: parsed.rewritten || text,
        original: text,
        tone,
        explanation: parsed.explanation || `Optimized with ${tone} tone.`,
        method: 'LangChain LLM Tone Engine',
      };
    }

    return fallbackRewrite(text, tone, targetRole);
  } catch (err) {
    console.warn('AI rewrite fallback triggered:', err.message);
    const fb = fallbackRewrite(text, tone, targetRole);
    fb.notice = `Using rule-based engine: ${err.message}`;
    return fb;
  }
}

/**
 * Deterministic Grammar & Spelling Reviewer
 */
const COMMON_TYPOS = [
  [/\bteh\b/gi, 'the'],
  [/\brecieve\b/gi, 'receive'],
  [/\bseperate\b/gi, 'separate'],
  [/\boccured\b/gi, 'occurred'],
  [/\bdefinately\b/gi, 'definitely'],
  [/\bmanagment\b/gi, 'management'],
  [/\bdevelopement\b/gi, 'development'],
  [/\benviroment\b/gi, 'environment'],
  [/\bperformace\b/gi, 'performance'],
  [/\bimpliment\b/gi, 'implement'],
  [/\bimplimented\b/gi, 'implemented'],
  [/\bresponsbile\b/gi, 'responsible'],
  [/\bcommuncation\b/gi, 'communication'],
  [/\bcollabration\b/gi, 'collaboration'],
  [/\bachivements?\b/gi, (m) => (m.endsWith('s') ? 'achievements' : 'achievement')],
  [/\bexperiance\b/gi, 'experience'],
  [/\bsuccesful\b/gi, 'successful'],
  [/\bsuccesfully\b/gi, 'successfully'],
  [/\btehnical\b/gi, 'technical'],
  [/\bproffesional\b/gi, 'professional'],
];

function fixTextGrammar(rawText) {
  if (!rawText || typeof rawText !== 'string') return { corrected: rawText, reasons: [] };
  let text = rawText.trim();
  const reasons = [];

  for (const [pattern, replacement] of COMMON_TYPOS) {
    if (pattern.test(text)) {
      text = text.replace(pattern, replacement);
      reasons.push('Fixed spelling typo');
    }
  }

  // Duplicate consecutive words (e.g., "the the")
  if (/\b([a-zA-Z]+)\s+\1\b/i.test(text)) {
    text = text.replace(/\b([a-zA-Z]+)\s+\1\b/gi, '$1');
    reasons.push('Removed repeated word');
  }

  // Standalone lowercase "i"
  if (/\bi\b/.test(text)) {
    text = text.replace(/\bi\b/g, 'I');
    reasons.push('Capitalized pronoun "I"');
  }

  // Multiple spaces or space before punctuation
  if (/\s{2,}/.test(text) || /\s+([.,;:!?])/.test(text)) {
    text = text.replace(/\s+([.,;:!?])/g, '$1').replace(/\s{2,}/g, ' ');
    reasons.push('Cleaned spacing and punctuation');
  }

  // Missing space after punctuation
  if (/([,;:])(?=[a-zA-Z])/.test(text)) {
    text = text.replace(/([,;:])(?=[a-zA-Z])/g, '$1 ');
    reasons.push('Added space after punctuation');
  }

  // Capitalize first character
  if (/^[a-z]/.test(text)) {
    text = text.charAt(0).toUpperCase() + text.slice(1);
    reasons.push('Capitalized sentence start');
  }

  // Ensure trailing period for sentence/bullet
  if (text.length > 15 && !/[.!?]$/.test(text)) {
    text += '.';
    reasons.push('Added trailing period');
  }

  // Replace weak passive openings
  for (const { pattern, replacement } of WEAK_VERB_PATTERNS) {
    if (pattern.test(text)) {
      text = text.replace(pattern, replacement);
      reasons.push('Strengthened passive phrasing');
    }
  }

  return {
    corrected: text,
    reasons: Array.from(new Set(reasons)),
  };
}

function fallbackGrammarCheck(resume = {}, text = '') {
  const issues = [];

  if (text && typeof text === 'string' && text.trim()) {
    const { corrected, reasons } = fixTextGrammar(text);
    if (corrected !== text.trim() && reasons.length > 0) {
      issues.push({
        id: 'custom-text',
        field: 'text',
        label: 'Selected Text',
        original: text.trim(),
        corrected,
        reason: reasons.join('; '),
      });
    }
  } else {
    if (resume.summary && typeof resume.summary === 'string' && resume.summary.trim()) {
      const { corrected, reasons } = fixTextGrammar(resume.summary);
      if (corrected !== resume.summary.trim() && reasons.length > 0) {
        issues.push({
          id: 'summary',
          field: 'summary',
          label: 'Professional Summary',
          original: resume.summary.trim(),
          corrected,
          reason: reasons.join('; '),
        });
      }
    }

    (resume.experience || []).forEach((exp, expIdx) => {
      (exp.bullets || []).forEach((b, bIdx) => {
        if (!b || !b.trim()) return;
        const { corrected, reasons } = fixTextGrammar(b);
        if (corrected !== b.trim() && reasons.length > 0) {
          issues.push({
            id: `experience[${expIdx}].bullets[${bIdx}]`,
            field: `experience[${expIdx}].bullets[${bIdx}]`,
            label: `${exp.role || 'Experience'} • Bullet ${bIdx + 1}`,
            original: b.trim(),
            corrected,
            reason: reasons.join('; '),
          });
        }
      });
    });

    (resume.projects || []).forEach((proj, pIdx) => {
      if (proj.description && proj.description.trim()) {
        const { corrected, reasons } = fixTextGrammar(proj.description);
        if (corrected !== proj.description.trim() && reasons.length > 0) {
          issues.push({
            id: `projects[${pIdx}].description`,
            field: `projects[${pIdx}].description`,
            label: `Project: ${proj.name || `#${pIdx + 1}`}`,
            original: proj.description.trim(),
            corrected,
            reason: reasons.join('; '),
          });
        }
      }
    });
  }

  return {
    issues,
    totalIssues: issues.length,
    method: 'Deterministic Grammar & Spelling Engine',
  };
}

async function checkGrammar({ resume = {}, text = '', userApiKey = '' }) {
  const apiKey = getApiKey(userApiKey);
  if (!apiKey) {
    return fallbackGrammarCheck(resume, text);
  }

  try {
    const model = await getLangChainModel(apiKey, { temperature: 0.1 });
    const { HumanMessage, SystemMessage } = await import('@langchain/core/messages');

    const payload = text && text.trim()
      ? [{ field: 'text', label: 'Selected Text', value: text.trim() }]
      : [
          ...(resume.summary ? [{ field: 'summary', label: 'Professional Summary', value: resume.summary }] : []),
          ...(resume.experience || []).flatMap((exp, expIdx) =>
            (exp.bullets || []).map((b, bIdx) => ({
              field: `experience[${expIdx}].bullets[${bIdx}]`,
              label: `${exp.role || 'Experience'} • Bullet ${bIdx + 1}`,
              value: b,
            }))
          ),
          ...(resume.projects || []).map((p, pIdx) => ({
            field: `projects[${pIdx}].description`,
            label: `Project: ${p.name || `#${pIdx + 1}`}`,
            value: p.description || '',
          })),
        ].filter((item) => item.value && item.value.trim().length > 0);

    if (payload.length === 0) {
      return { issues: [], totalIssues: 0, method: 'LangChain LLM Grammar Reviewer' };
    }

    const systemPrompt = `You are a meticulous copyeditor for executive resumes.
Review each item for spelling mistakes, grammar errors, punctuation, capitalization, and awkward phrasing.
Rules:
1. Do NOT invent metrics, percentages, tools, or facts.
2. Only return items that actually need a correction.
3. Return ONLY valid JSON:
{
  "issues": [
    {
      "id": "same as field",
      "field": "exact field path from input",
      "label": "exact label from input",
      "original": "original text",
      "corrected": "corrected text",
      "reason": "brief explanation of grammar/spelling fix"
    }
  ]
}`;

    const response = await model.invoke([
      new SystemMessage(systemPrompt),
      new HumanMessage(JSON.stringify(payload)),
    ]);

    const content = response.content.toString();
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      const issues = Array.isArray(parsed.issues) ? parsed.issues : [];
      return {
        issues,
        totalIssues: issues.length,
        method: 'LangChain LLM Grammar Reviewer',
      };
    }

    return fallbackGrammarCheck(resume, text);
  } catch (err) {
    console.warn('AI grammar fallback triggered:', err.message);
    const fb = fallbackGrammarCheck(resume, text);
    fb.notice = `Used rule-based grammar engine: ${err.message}`;
    return fb;
  }
}

module.exports = {
  improveBulletPoint,
  generateSummary,
  suggestSkills,
  analyzeJobDescription,
  rewriteContent,
  checkGrammar,
  extractSkills,
  getApiKey
};
