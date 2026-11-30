import React, { useState } from 'react';

const COLOR_PRESETS = [
  { name: 'Indigo Accent', hex: '#6366f1' },
  { name: 'Deep Slate', hex: '#1e293b' },
  { name: 'Corporate Blue', hex: '#2563eb' },
  { name: 'Cyan Nordic', hex: '#0891b2' },
  { name: 'Emerald Clean', hex: '#059669' },
  { name: 'Royal Violet', hex: '#7c3aed' },
  { name: 'Rose Creative', hex: '#db2777' },
  { name: 'Warm Amber', hex: '#d97706' },
  { name: 'Midnight Charcoal', hex: '#18181b' },
];

const FONT_OPTIONS = [
  { id: 'Inter', label: 'Inter (Modern Sans)', category: 'Sans-Serif' },
  { id: 'Outfit', label: 'Outfit (Geometric Clean)', category: 'Sans-Serif' },
  { id: 'Roboto', label: 'Roboto (Universal ATS)', category: 'Sans-Serif' },
  { id: 'Poppins', label: 'Poppins (Friendly Contemporary)', category: 'Sans-Serif' },
  { id: 'Merriweather', label: 'Merriweather (Executive Editorial)', category: 'Serif' },
  { id: 'Playfair Display', label: 'Playfair Display (Luxury Editorial)', category: 'Serif' },
  { id: 'JetBrains Mono', label: 'JetBrains Mono (Technical / Code)', category: 'Monospace' },
];

export default function EditorSections({
  editorSection,
  setEditorSection,
  draft,
  updateDraft,
  updateFormatting,
  addItem,
  updateItem,
  removeItem,
  duplicateItem,
  moveItem,
  addBullet,
  updateBullet,
  removeBullet,
  moveBullet,
  reorderSections,
  updateSectionTitle,
  toggleSectionVisibility,
  addCustomSection,
  updateCustomSection,
  removeCustomSection,
  addCustomItem,
  updateCustomItem,
  removeCustomItem,
  addSkillTag,
  removeSkillTag,
  aiLoading,
  onAiGenerateSummary,
  onAiImproveBullet,
  onAiSuggestSkills,
  onAiRewrite,
  onAiGrammarCheck,
  onDuplicateCustomSection,
}) {
  const [newSkillInput, setNewSkillInput] = useState('');
  const [newCustomTitle, setNewCustomTitle] = useState('');
  const [newCertInput, setNewCertInput] = useState('');
  const [newAwardInput, setNewAwardInput] = useState('');
  const [rewriteTone, setRewriteTone] = useState('impactful');
  const [rewriteTarget, setRewriteTarget] = useState('summary');
  const [rewriteInputText, setRewriteInputText] = useState('');
  const [dragIdx, setDragIdx] = useState(null);
  const [dragOverIdx, setDragOverIdx] = useState(null);

  const formatting = draft?.formatting || {};
  const visible = formatting.visibleSections || {};
  const isVisible = (secKey) => {
    if (visible instanceof Map) return visible.get(secKey) !== false;
    if (typeof visible === 'object' && visible !== null) return visible[secKey] !== false;
    return true;
  };

  const defaultOrder = [
    'summary',
    'experience',
    'projects',
    'education',
    'skills',
    'certifications',
    'achievements',
  ];
  const sectionOrder =
    Array.isArray(formatting.sectionOrder) && formatting.sectionOrder.length > 0
      ? formatting.sectionOrder
      : defaultOrder;

  const sectionTitles = formatting.sectionTitles || {};
  const getSectionTitle = (secKey, fallback) => {
    if (sectionTitles instanceof Map && sectionTitles.get(secKey)) {
      return sectionTitles.get(secKey);
    }
    if (typeof sectionTitles === 'object' && sectionTitles !== null && sectionTitles[secKey]) {
      return sectionTitles[secKey];
    }
    return fallback;
  };

  // Section labels for reorder manager
  const SECTION_LABELS = {
    summary: 'Professional Summary',
    experience: 'Work Experience',
    projects: 'Key Projects',
    education: 'Education',
    skills: 'Core Skills',
    certifications: 'Certifications',
    achievements: 'Achievements',
  };

  const handleMoveSection = (fromIndex, toIndex) => {
    if (toIndex < 0 || toIndex >= sectionOrder.length) return;
    const newOrder = [...sectionOrder];
    const [moved] = newOrder.splice(fromIndex, 1);
    newOrder.splice(toIndex, 0, moved);
    reorderSections(newOrder);
  };

  return (
    <div className="editor-panel">
      {/* SECTION NAVIGATION TABS */}
      <div className="section-tabs" role="tablist">
        {[
          ['contact', '👤 Contact'],
          ['summary', '📝 Summary'],
          ['experience', '💼 Experience'],
          ['skills', '⚡ Skills'],
          ['education', '🎓 Education'],
          ['projects', '🚀 Projects'],
          ['certs-awards', '🏆 Certs & Awards'],
          ['custom', '✨ Custom'],
          ['order', '☰ Reorder'],
          ['design', '🎨 Design'],
          ['ai-assistant', '🤖 AI Tools'],
        ].map(([secId, label]) => (
          <button
            key={secId}
            type="button"
            role="tab"
            aria-selected={editorSection === secId}
            className={`section-tab ${editorSection === secId ? 'active' : ''}`}
            onClick={() => setEditorSection(secId)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ========================================================= */}
      {/* 1. CONTACT & BASICS */}
      {/* ========================================================= */}
      {editorSection === 'contact' && (
        <div className="editor-section-body">
          <div className="section-title-wrap">
            <h3>Personal &amp; Contact Details</h3>
            <p className="field-help">
              Core contact information formatted for ATS indexing and recruiter outreach.
            </p>
          </div>
          <div className="field-row">
            <label>
              Full Name
              <input
                value={draft.fullName || ''}
                onChange={(e) => updateDraft('fullName', e.target.value)}
                placeholder="e.g. Alex Morgan"
              />
            </label>
            <label>
              Professional Title
              <input
                value={draft.title || ''}
                onChange={(e) => updateDraft('title', e.target.value)}
                placeholder="e.g. Senior Software Engineer"
              />
            </label>
          </div>
          <div className="field-row">
            <label>
              Email Address
              <input
                type="email"
                value={draft.email || ''}
                onChange={(e) => updateDraft('email', e.target.value)}
                placeholder="alex@example.com"
              />
            </label>
            <label>
              Phone Number
              <input
                type="tel"
                value={draft.phone || ''}
                onChange={(e) => updateDraft('phone', e.target.value)}
                placeholder="+1 (555) 000-0000"
              />
            </label>
          </div>
          <div className="field-row">
            <label>
              Location
              <input
                value={draft.location || ''}
                onChange={(e) => updateDraft('location', e.target.value)}
                placeholder="San Francisco, CA"
              />
            </label>
            <label>
              Portfolio / LinkedIn / GitHub
              <input
                value={draft.website || ''}
                onChange={(e) => updateDraft('website', e.target.value)}
                placeholder="https://linkedin.com/in/alex"
              />
            </label>
          </div>
          <div className="field-row">
            <label>
              Target Role (ATS Optimization)
              <input
                value={draft.targetRole || ''}
                onChange={(e) => updateDraft('targetRole', e.target.value)}
                placeholder="e.g. Staff Full Stack Engineer"
              />
            </label>
            <label>
              Target Company
              <input
                value={draft.targetCompany || ''}
                onChange={(e) => updateDraft('targetCompany', e.target.value)}
                placeholder="e.g. Stripe, Google, Startup"
              />
            </label>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. SUMMARY */}
      {/* ========================================================= */}
      {editorSection === 'summary' && (
        <div className="editor-section-body">
          <div className="section-header-row">
            <div>
              <h3>Executive Professional Summary</h3>
              <p className="field-help">
                A concise 3-4 sentence overview highlighting your career impact and core strengths.
              </p>
            </div>
            <div className="header-action-group">
              <button
                className="button ai-sparkle-btn"
                type="button"
                disabled={aiLoading === 'summary'}
                onClick={onAiGenerateSummary}
              >
                {aiLoading === 'summary' ? 'Synthesizing…' : '✨ AI Generate Summary'}
              </button>
              <button
                className="button secondary sm"
                type="button"
                onClick={() => {
                  setRewriteInputText(draft.summary || '');
                  setEditorSection('ai-assistant');
                }}
              >
                ⚡ Rewrite Tone
              </button>
            </div>
          </div>
          <label className="full-width-field">
            <textarea
              rows="6"
              value={draft.summary || ''}
              onChange={(e) => updateDraft('summary', e.target.value)}
              placeholder="e.g. Results-driven Software Engineer with 6+ years of experience architecting distributed cloud systems..."
            />
          </label>
        </div>
      )}

      {/* ========================================================= */}
      {/* 3. EXPERIENCE */}
      {/* ========================================================= */}
      {editorSection === 'experience' && (
        <div className="editor-section-body">
          <div className="section-header-row">
            <div>
              <h3>Work Experience</h3>
              <p className="field-help">
                Highlight role accomplishments, leadership impact, and quantifiable metrics using the Google XYZ formula.
              </p>
            </div>
            <button
              className="button primary sm"
              type="button"
              onClick={() =>
                addItem('experience', {
                  role: '',
                  company: '',
                  period: '',
                  summary: '',
                  bullets: [''],
                })
              }
            >
              + Add Position
            </button>
          </div>

          <div className="items-accordion-list">
            {(draft.experience || []).map((job, expIdx) => (
              <div key={job.id || expIdx} className="item-card">
                <div className="item-card-header">
                  <div className="item-card-title">
                    <span className="item-index-badge">{expIdx + 1}</span>
                    <strong>{job.role || 'Untitled Role'}</strong>
                    <span className="muted"> at {job.company || 'Company'}</span>
                  </div>
                  <div className="item-card-controls">
                    <button
                      type="button"
                      className="icon-btn-sm"
                      title="Move Up"
                      disabled={expIdx === 0}
                      onClick={() => moveItem('experience', expIdx, expIdx - 1)}
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      className="icon-btn-sm"
                      title="Move Down"
                      disabled={expIdx === (draft.experience || []).length - 1}
                      onClick={() => moveItem('experience', expIdx, expIdx + 1)}
                    >
                      ▼
                    </button>
                    <button
                      type="button"
                      className="icon-btn-sm"
                      title="Duplicate Role"
                      onClick={() => duplicateItem('experience', expIdx)}
                    >
                      📋
                    </button>
                    <button
                      type="button"
                      className="icon-btn-sm danger"
                      title="Remove Role"
                      onClick={() => removeItem('experience', expIdx)}
                    >
                      🗑
                    </button>
                  </div>
                </div>

                <div className="field-row">
                  <label>
                    Role / Title
                    <input
                      value={job.role || ''}
                      onChange={(e) => updateItem('experience', expIdx, 'role', e.target.value)}
                      placeholder="e.g. Senior Frontend Engineer"
                    />
                  </label>
                  <label>
                    Company Name
                    <input
                      value={job.company || ''}
                      onChange={(e) => updateItem('experience', expIdx, 'company', e.target.value)}
                      placeholder="e.g. Netflix, Stripe"
                    />
                  </label>
                  <label>
                    Period / Dates
                    <input
                      value={job.period || ''}
                      onChange={(e) => updateItem('experience', expIdx, 'period', e.target.value)}
                      placeholder="e.g. Jan 2022 - Present"
                    />
                  </label>
                </div>

                <label className="full-width-field mt-2">
                  Role Scope / Overview (Optional)
                  <input
                    value={job.summary || ''}
                    onChange={(e) => updateItem('experience', expIdx, 'summary', e.target.value)}
                    placeholder="Short 1-sentence overview of team and responsibilities..."
                  />
                </label>

                {/* Bullets List */}
                <div className="bullets-subgroup mt-3">
                  <div className="bullets-subgroup-header">
                    <span className="small bold">Accomplishment Bullets (Google STAR / XYZ):</span>
                    <button
                      type="button"
                      className="text-button small-btn"
                      onClick={() => addBullet(expIdx, 'Delivered scalable features accelerating product velocity.')}
                    >
                      + Add Bullet
                    </button>
                  </div>

                  {(job.bullets || []).map((bullet, bIdx) => (
                    <div key={bIdx} className="bullet-input-row">
                      <span className="bullet-dot">•</span>
                      <textarea
                        rows="2"
                        className="bullet-textarea"
                        value={bullet}
                        onChange={(e) => updateBullet(expIdx, bIdx, e.target.value)}
                        placeholder="Accomplished [X], as measured by [Y], by doing [Z]..."
                      />
                      <div className="bullet-actions">
                        <button
                          type="button"
                          className="button quiet small-btn ai-opt-btn"
                          disabled={aiLoading === `bullet-${expIdx}-${bIdx}`}
                          title="Optimize with Google XYZ formula"
                          onClick={() => onAiImproveBullet(expIdx, bIdx, bullet, job.role, job.company)}
                        >
                          {aiLoading === `bullet-${expIdx}-${bIdx}` ? '…' : '✨ AI'}
                        </button>
                        <button
                          type="button"
                          className="icon-btn-sm"
                          disabled={bIdx === 0}
                          title="Move bullet up"
                          onClick={() => moveBullet(expIdx, bIdx, bIdx - 1)}
                        >
                          ▲
                        </button>
                        <button
                          type="button"
                          className="icon-btn-sm"
                          disabled={bIdx === (job.bullets || []).length - 1}
                          title="Move bullet down"
                          onClick={() => moveBullet(expIdx, bIdx, bIdx + 1)}
                        >
                          ▼
                        </button>
                        <button
                          type="button"
                          className="icon-btn-sm danger"
                          title="Remove bullet"
                          onClick={() => removeBullet(expIdx, bIdx)}
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 4. SKILLS */}
      {/* ========================================================= */}
      {editorSection === 'skills' && (
        <div className="editor-section-body">
          <div className="section-header-row">
            <div>
              <h3>Core Skills &amp; Competencies</h3>
              <p className="field-help">
                Add relevant technical languages, frameworks, developer tools, and soft leadership skills.
              </p>
            </div>
            <button
              className="button ai-sparkle-btn"
              type="button"
              disabled={aiLoading === 'skills'}
              onClick={onAiSuggestSkills}
            >
              {aiLoading === 'skills' ? 'Analyzing…' : '✨ Suggest In-Demand Skills'}
            </button>
          </div>

          <div className="skills-input-row">
            <input
              value={newSkillInput}
              onChange={(e) => setNewSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkillTag(newSkillInput);
                  setNewSkillInput('');
                }
              }}
              placeholder="Type a skill and press Enter (e.g. React, TypeScript, AWS, System Design)..."
            />
            <button
              className="button primary sm"
              type="button"
              onClick={() => {
                addSkillTag(newSkillInput);
                setNewSkillInput('');
              }}
            >
              Add Skill
            </button>
          </div>

          <div className="skills-chip-container mt-3">
            {(draft.skills || []).map((skill, idx) => (
              <span key={idx} className="skill-chip">
                <span>{skill}</span>
                <button
                  type="button"
                  className="remove-chip-btn"
                  onClick={() => removeSkillTag(idx)}
                  title={`Remove ${skill}`}
                >
                  ✕
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 5. EDUCATION */}
      {/* ========================================================= */}
      {editorSection === 'education' && (
        <div className="editor-section-body">
          <div className="section-header-row">
            <div>
              <h3>Education &amp; Credentials</h3>
              <p className="field-help">Degrees, university details, honors, and relevant coursework.</p>
            </div>
            <button
              className="button primary sm"
              type="button"
              onClick={() =>
                addItem('education', {
                  school: '',
                  degree: '',
                  period: '',
                  details: '',
                })
              }
            >
              + Add Education
            </button>
          </div>

          <div className="items-accordion-list">
            {(draft.education || []).map((edu, idx) => (
              <div key={idx} className="item-card">
                <div className="item-card-header">
                  <div className="item-card-title">
                    <span className="item-index-badge">{idx + 1}</span>
                    <strong>{edu.degree || 'Degree'}</strong>
                    <span className="muted"> at {edu.school || 'School'}</span>
                  </div>
                  <div className="item-card-controls">
                    <button
                      type="button"
                      className="icon-btn-sm"
                      title="Move Up"
                      disabled={idx === 0}
                      onClick={() => moveItem('education', idx, idx - 1)}
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      className="icon-btn-sm"
                      title="Move Down"
                      disabled={idx === (draft.education || []).length - 1}
                      onClick={() => moveItem('education', idx, idx + 1)}
                    >
                      ▼
                    </button>
                    <button
                      type="button"
                      className="icon-btn-sm"
                      title="Duplicate"
                      onClick={() => duplicateItem('education', idx)}
                    >
                      📋
                    </button>
                    <button
                      type="button"
                      className="icon-btn-sm danger"
                      title="Remove"
                      onClick={() => removeItem('education', idx)}
                    >
                      🗑
                    </button>
                  </div>
                </div>

                <div className="field-row">
                  <label>
                    Degree &amp; Major
                    <input
                      value={edu.degree || ''}
                      onChange={(e) => updateItem('education', idx, 'degree', e.target.value)}
                      placeholder="e.g. B.S. in Computer Science"
                    />
                  </label>
                  <label>
                    Institution / University
                    <input
                      value={edu.school || ''}
                      onChange={(e) => updateItem('education', idx, 'school', e.target.value)}
                      placeholder="e.g. University of California, Berkeley"
                    />
                  </label>
                  <label>
                    Graduation Period
                    <input
                      value={edu.period || ''}
                      onChange={(e) => updateItem('education', idx, 'period', e.target.value)}
                      placeholder="e.g. 2018 - 2022"
                    />
                  </label>
                </div>

                <label className="full-width-field mt-2">
                  Honors, GPA &amp; Key Coursework
                  <input
                    value={edu.details || ''}
                    onChange={(e) => updateItem('education', idx, 'details', e.target.value)}
                    placeholder="e.g. Magna Cum Laude, Data Structures, Distributed Systems..."
                  />
                </label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 6. PROJECTS */}
      {/* ========================================================= */}
      {editorSection === 'projects' && (
        <div className="editor-section-body">
          <div className="section-header-row">
            <div>
              <h3>Key Projects</h3>
              <p className="field-help">Open source, capstone, enterprise applications, or side projects.</p>
            </div>
            <button
              className="button primary sm"
              type="button"
              onClick={() =>
                addItem('projects', {
                  name: '',
                  impact: '',
                  description: '',
                })
              }
            >
              + Add Project
            </button>
          </div>

          <div className="items-accordion-list">
            {(draft.projects || []).map((proj, idx) => (
              <div key={idx} className="item-card">
                <div className="item-card-header">
                  <div className="item-card-title">
                    <span className="item-index-badge">{idx + 1}</span>
                    <strong>{proj.name || 'Project'}</strong>
                    {proj.impact && <span className="item-impact-badge">{proj.impact}</span>}
                  </div>
                  <div className="item-card-controls">
                    <button
                      type="button"
                      className="icon-btn-sm"
                      title="Move Up"
                      disabled={idx === 0}
                      onClick={() => moveItem('projects', idx, idx - 1)}
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      className="icon-btn-sm"
                      title="Move Down"
                      disabled={idx === (draft.projects || []).length - 1}
                      onClick={() => moveItem('projects', idx, idx + 1)}
                    >
                      ▼
                    </button>
                    <button
                      type="button"
                      className="icon-btn-sm"
                      title="Duplicate"
                      onClick={() => duplicateItem('projects', idx)}
                    >
                      📋
                    </button>
                    <button
                      type="button"
                      className="icon-btn-sm danger"
                      title="Remove"
                      onClick={() => removeItem('projects', idx)}
                    >
                      🗑
                    </button>
                  </div>
                </div>

                <div className="field-row">
                  <label>
                    Project Title
                    <input
                      value={proj.name || ''}
                      onChange={(e) => updateItem('projects', idx, 'name', e.target.value)}
                      placeholder="e.g. Distributed Task Queue"
                    />
                  </label>
                  <label>
                    Tech Stack &amp; Key Impact
                    <input
                      value={proj.impact || ''}
                      onChange={(e) => updateItem('projects', idx, 'impact', e.target.value)}
                      placeholder="e.g. Golang, Redis | 50k RPS"
                    />
                  </label>
                </div>

                <label className="full-width-field mt-2">
                  Project Description &amp; Metrics
                  <textarea
                    rows="3"
                    value={proj.description || ''}
                    onChange={(e) => updateItem('projects', idx, 'description', e.target.value)}
                    placeholder="Describe problem solved, architecture, and quantifiable outcomes..."
                  />
                </label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 6b. CERTIFICATIONS & AWARDS */}
      {/* ========================================================= */}
      {editorSection === 'certs-awards' && (
        <div className="editor-section-body">
          <div className="section-title-wrap">
            <h3>Certifications &amp; Awards</h3>
            <p className="field-help">
              Add industry certifications, licenses, honors, or notable achievements.
            </p>
          </div>

          <div className="design-control-card">
            <h4>Certifications &amp; Licenses</h4>
            <div className="skills-input-row">
              <input
                value={newCertInput}
                onChange={(e) => setNewCertInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newCertInput.trim()) {
                    e.preventDefault();
                    updateDraft('certifications', [...(draft.certifications || []), newCertInput.trim()]);
                    setNewCertInput('');
                  }
                }}
                placeholder="e.g. AWS Certified Solutions Architect – Associate (2024)"
              />
              <button
                type="button"
                className="button primary compact"
                onClick={() => {
                  if (!newCertInput.trim()) return;
                  updateDraft('certifications', [...(draft.certifications || []), newCertInput.trim()]);
                  setNewCertInput('');
                }}
              >
                + Add
              </button>
            </div>
            <div className="items-accordion-list mt-2">
              {(draft.certifications || []).map((cert, idx) => (
                <div key={idx} className="bullet-input-row">
                  <input
                    className="section-rename-input"
                    value={cert}
                    onChange={(e) => {
                      const next = [...(draft.certifications || [])];
                      next[idx] = e.target.value;
                      updateDraft('certifications', next);
                    }}
                  />
                  <button
                    type="button"
                    className="icon-btn-sm danger"
                    title="Remove certification"
                    onClick={() => {
                      const next = (draft.certifications || []).filter((_, i) => i !== idx);
                      updateDraft('certifications', next);
                    }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="design-control-card mt-3">
            <h4>Awards &amp; Achievements</h4>
            <div className="skills-input-row">
              <input
                value={newAwardInput}
                onChange={(e) => setNewAwardInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newAwardInput.trim()) {
                    e.preventDefault();
                    updateDraft('achievements', [...(draft.achievements || []), newAwardInput.trim()]);
                    setNewAwardInput('');
                  }
                }}
                placeholder="e.g. Winner, Global FinTech Hackathon (2023)"
              />
              <button
                type="button"
                className="button primary compact"
                onClick={() => {
                  if (!newAwardInput.trim()) return;
                  updateDraft('achievements', [...(draft.achievements || []), newAwardInput.trim()]);
                  setNewAwardInput('');
                }}
              >
                + Add
              </button>
            </div>
            <div className="items-accordion-list mt-2">
              {(draft.achievements || []).map((ach, idx) => (
                <div key={idx} className="bullet-input-row">
                  <input
                    className="section-rename-input"
                    value={ach}
                    onChange={(e) => {
                      const next = [...(draft.achievements || [])];
                      next[idx] = e.target.value;
                      updateDraft('achievements', next);
                    }}
                  />
                  <button
                    type="button"
                    className="icon-btn-sm danger"
                    title="Remove achievement"
                    onClick={() => {
                      const next = (draft.achievements || []).filter((_, i) => i !== idx);
                      updateDraft('achievements', next);
                    }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 7. CUSTOM SECTIONS */}
      {/* ========================================================= */}
      {editorSection === 'custom' && (
        <div className="editor-section-body">
          <div className="section-header-row">
            <div>
              <h3>Custom Sections</h3>
              <p className="field-help">
                Create specialized sections like Publications, Volunteer Work, Languages, or Patents.
              </p>
            </div>
            <div className="custom-add-bar">
              <input
                value={newCustomTitle}
                onChange={(e) => setNewCustomTitle(e.target.value)}
                placeholder="e.g. Publications, Volunteer Work..."
                style={{ width: '220px' }}
              />
              <button
                className="button primary sm"
                type="button"
                onClick={() => {
                  if (newCustomTitle.trim()) {
                    addCustomSection(newCustomTitle.trim());
                    setNewCustomTitle('');
                  }
                }}
              >
                + Create Section
              </button>
            </div>
          </div>

          {(draft.customSections || []).length === 0 ? (
            <div className="empty-custom-banner">
              <p className="muted">
                No custom sections created yet. Add one above to showcase specialized achievements, speaking engagements, or volunteer experience.
              </p>
            </div>
          ) : (
            <div className="custom-sections-stack">
              {(draft.customSections || []).map((sec, secIdx) => (
                <div key={sec.id || secIdx} className="custom-section-box">
                  <div className="custom-section-header">
                    <input
                      className="custom-title-input"
                      value={sec.title || ''}
                      onChange={(e) => updateCustomSection(secIdx, 'title', e.target.value)}
                    />
                    <div className="custom-section-btns">
                      <button
                        className="button quiet sm"
                        type="button"
                        onClick={() => addCustomItem(secIdx)}
                      >
                        + Add Item
                      </button>
                      <button
                        className="icon-btn-sm danger"
                        type="button"
                        title="Delete entire custom section"
                        onClick={() => removeCustomSection(secIdx)}
                      >
                        🗑
                      </button>
                    </div>
                  </div>

                  <div className="custom-items-stack mt-2">
                    {(sec.items || []).map((item, itemIdx) => (
                      <div key={itemIdx} className="custom-item-card">
                        <div className="field-row">
                          <label>
                            Title
                            <input
                              value={item.title || ''}
                              onChange={(e) =>
                                updateCustomItem(secIdx, itemIdx, 'title', e.target.value)
                              }
                              placeholder="Title / Project / Role"
                            />
                          </label>
                          <label>
                            Subtitle / Org
                            <input
                              value={item.subtitle || ''}
                              onChange={(e) =>
                                updateCustomItem(secIdx, itemIdx, 'subtitle', e.target.value)
                              }
                              placeholder="Organization / Context"
                            />
                          </label>
                          <label>
                            Dates
                            <input
                              value={item.period || ''}
                              onChange={(e) =>
                                updateCustomItem(secIdx, itemIdx, 'period', e.target.value)
                              }
                              placeholder="e.g. 2024"
                            />
                          </label>
                          <button
                            type="button"
                            className="icon-btn-sm danger mt-4"
                            title="Remove item"
                            onClick={() => removeCustomItem(secIdx, itemIdx)}
                          >
                            ✕
                          </button>
                        </div>
                        <label className="full-width-field mt-1">
                          Description
                          <textarea
                            rows="2"
                            value={item.description || ''}
                            onChange={(e) =>
                              updateCustomItem(secIdx, itemIdx, 'description', e.target.value)
                            }
                            placeholder="Details or URL..."
                          />
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* 8. SECTIONS & LAYOUT REORDERING (FlowCV-like) */}
      {/* ========================================================= */}
      {editorSection === 'order' && (
        <div className="editor-section-body">
          <div className="section-title-wrap">
            <div className="field-row" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
              <h3>Drag &amp; Reorder Resume Sections</h3>
              <button
                type="button"
                className="button quiet compact"
                onClick={() => {
                  const customIds = (draft.customSections || []).map((s) => s.id);
                  reorderSections([...defaultOrder, ...customIds]);
                }}
              >
                ↺ Reset to Default Order
              </button>
            </div>
            <p className="field-help">
              Drag rows (or use ↑/↓ arrow keys or ▲▼ buttons) to reorder sections, rename headers, or toggle visibility.
            </p>
          </div>

          <div className="reorder-sections-list">
            {sectionOrder.map((secKey, idx) => {
              const isCustom = secKey.startsWith('custom_') || secKey.startsWith('custom-');
              const customIdx = isCustom
                ? (draft.customSections || []).findIndex((s) => s.id === secKey)
                : -1;
              const customSec = customIdx >= 0 ? draft.customSections[customIdx] : null;
              const displayName = isCustom
                ? customSec?.title || 'Custom Section'
                : getSectionTitle(secKey, SECTION_LABELS[secKey] || secKey);
              const visibleState = isVisible(secKey);

              return (
                <div
                  key={secKey}
                  draggable
                  tabIndex={0}
                  onDragStart={(e) => {
                    setDragIdx(idx);
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragOverIdx !== idx) setDragOverIdx(idx);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragIdx !== null && dragIdx !== idx) {
                      handleMoveSection(dragIdx, idx);
                    }
                    setDragIdx(null);
                    setDragOverIdx(null);
                  }}
                  onDragEnd={() => {
                    setDragIdx(null);
                    setDragOverIdx(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.target instanceof HTMLInputElement) return;
                    if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      handleMoveSection(idx, idx - 1);
                    } else if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      handleMoveSection(idx, idx + 1);
                    }
                  }}
                  className={`reorder-row ${!visibleState ? 'hidden-row' : ''} ${dragOverIdx === idx ? 'drag-over' : ''}`}
                >
                  <div className="reorder-left">
                    <span className="drag-handle" title="Drag to reorder">
                      ⋮⋮
                    </span>
                    <span className="reorder-index">{idx + 1}</span>
                    <input
                      className="section-rename-input"
                      value={displayName}
                      onChange={(e) => {
                        if (isCustom && customIdx >= 0) {
                          updateCustomSection(customIdx, 'title', e.target.value);
                        } else {
                          updateSectionTitle(secKey, e.target.value);
                        }
                      }}
                      title="Click to rename this section header"
                    />
                  </div>

                  <div className="reorder-actions">
                    <button
                      type="button"
                      className={`visibility-toggle-btn ${visibleState ? 'visible' : 'hidden'}`}
                      onClick={() => toggleSectionVisibility(secKey)}
                      title={visibleState ? 'Hide section from resume' : 'Show section on resume'}
                    >
                      {visibleState ? '👁 Shown' : '👁‍🗨 Hidden'}
                    </button>
                    <button
                      type="button"
                      className="icon-btn-sm"
                      disabled={idx === 0}
                      onClick={() => handleMoveSection(idx, idx - 1)}
                      title="Move Up"
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      className="icon-btn-sm"
                      disabled={idx === sectionOrder.length - 1}
                      onClick={() => handleMoveSection(idx, idx + 1)}
                      title="Move Down"
                    >
                      ▼
                    </button>
                    {isCustom && customIdx >= 0 && (
                      <>
                        {onDuplicateCustomSection && (
                          <button
                            type="button"
                            className="icon-btn-sm"
                            onClick={() => onDuplicateCustomSection(customIdx)}
                            title="Duplicate custom section"
                          >
                            ⧉
                          </button>
                        )}
                        <button
                          type="button"
                          className="icon-btn-sm danger"
                          onClick={() => removeCustomSection(customIdx)}
                          title="Delete custom section"
                        >
                          🗑
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 9. DESIGN & LAYOUT (FlowCV Styling Suite) */}
      {/* ========================================================= */}
      {editorSection === 'design' && (
        <div className="editor-section-body">
          <div className="section-title-wrap">
            <h3>Visual Design &amp; Layout Controls</h3>
            <p className="field-help">
              Tailor fonts, colors, spacing density, and margins to fit your career narrative cleanly onto the page.
            </p>
          </div>

          {/* Color Palette */}
          <div className="design-control-card">
            <h4>Accent Color</h4>
            <p className="small muted">Sets heading borders, initials, tags, and visual accents.</p>
            <div className="color-swatches-grid">
              {COLOR_PRESETS.map((color) => (
                <button
                  key={color.hex}
                  type="button"
                  className={`color-swatch-btn ${
                    formatting.accentColor === color.hex ? 'selected' : ''
                  }`}
                  style={{ backgroundColor: color.hex }}
                  onClick={() => updateFormatting('accentColor', color.hex)}
                  title={`${color.name} (${color.hex})`}
                />
              ))}
            </div>
            <div className="custom-hex-row mt-2">
              <span className="small">Custom Hex:</span>
              <input
                type="color"
                className="color-picker-input"
                value={formatting.accentColor || '#6366f1'}
                onChange={(e) => updateFormatting('accentColor', e.target.value)}
              />
              <input
                type="text"
                className="hex-text-input"
                value={formatting.accentColor || '#6366f1'}
                onChange={(e) => updateFormatting('accentColor', e.target.value)}
              />
            </div>
          </div>

          {/* Typography */}
          <div className="design-control-card mt-3">
            <h4>Typography Font Family</h4>
            <div className="font-options-grid">
              {FONT_OPTIONS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`font-choice-card ${
                    formatting.fontFamily === f.id ? 'active' : ''
                  }`}
                  onClick={() => updateFormatting('fontFamily', f.id)}
                >
                  <span className="font-name" style={{ fontFamily: f.id }}>
                    {f.label}
                  </span>
                  <span className="font-cat">{f.category}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Scale, Margins, Line Height & Section Spacing Sliders */}
          <div className="design-control-card mt-3">
            <h4>Dimensions &amp; Spacing Density</h4>
            <div className="sliders-grid">
              {(() => {
                const fontSizeNum = typeof formatting.fontSize === 'number'
                  ? formatting.fontSize
                  : formatting.fontSize === 'small' ? 9.5 : formatting.fontSize === 'large' ? 12 : 10.5;
                const lineHeightNum = typeof formatting.lineHeight === 'number'
                  ? formatting.lineHeight
                  : formatting.lineHeight === 'tight' || formatting.lineHeight === 'compact' ? 1.25 : formatting.lineHeight === 'relaxed' ? 1.65 : 1.45;
                const marginsNum = typeof formatting.margins === 'number'
                  ? formatting.margins
                  : formatting.margins === 'compact' ? 10 : formatting.margins === 'wide' || formatting.margins === 'spacious' ? 24 : 16;
                const spacingNum = typeof formatting.sectionSpacing === 'number'
                  ? formatting.sectionSpacing
                  : formatting.sectionSpacing === 'compact' ? 10 : formatting.sectionSpacing === 'relaxed' ? 24 : 16;

                return (
                  <>
                    <label className="slider-control-row">
                      <div className="slider-label-header">
                        <span>Font Size</span>
                        <span className="slider-value-badge">{fontSizeNum} pt</span>
                      </div>
                      <input
                        type="range"
                        min="9"
                        max="13"
                        step="0.5"
                        value={fontSizeNum}
                        onChange={(e) => updateFormatting('fontSize', parseFloat(e.target.value))}
                      />
                    </label>

                    <label className="slider-control-row">
                      <div className="slider-label-header">
                        <span>Line Height</span>
                        <span className="slider-value-badge">{lineHeightNum.toFixed(2)}×</span>
                      </div>
                      <input
                        type="range"
                        min="1.15"
                        max="1.85"
                        step="0.05"
                        value={lineHeightNum}
                        onChange={(e) => updateFormatting('lineHeight', parseFloat(e.target.value))}
                      />
                    </label>

                    <label className="slider-control-row">
                      <div className="slider-label-header">
                        <span>Page Margins</span>
                        <span className="slider-value-badge">{marginsNum} mm</span>
                      </div>
                      <input
                        type="range"
                        min="8"
                        max="28"
                        step="1"
                        value={marginsNum}
                        onChange={(e) => updateFormatting('margins', parseInt(e.target.value, 10))}
                      />
                    </label>

                    <label className="slider-control-row">
                      <div className="slider-label-header">
                        <span>Section Spacing</span>
                        <span className="slider-value-badge">{spacingNum} px</span>
                      </div>
                      <input
                        type="range"
                        min="8"
                        max="32"
                        step="2"
                        value={spacingNum}
                        onChange={(e) => updateFormatting('sectionSpacing', parseInt(e.target.value, 10))}
                      />
                    </label>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 10. AI ASSISTANT & TONE REWRITER */}
      {/* ========================================================= */}
      {editorSection === 'ai-assistant' && (
        <div className="editor-section-body">
          <div className="section-title-wrap">
            <h3>AI Writing Studio &amp; Tone Refinement</h3>
            <p className="field-help">
              Rewrite, polish, or elevate any section of your resume with certified executive phrasing and ATS keyword density.
            </p>
          </div>

          {/* Grammar & Spelling Review Card */}
          <div className="ai-tone-card">
            <div className="field-row" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h4>✍️ Grammar &amp; Spelling Review</h4>
                <p className="small muted">Scan your summary, experience bullets, and projects for typos, punctuation, and passive phrasing.</p>
              </div>
              <button
                className="button primary compact"
                type="button"
                disabled={aiLoading === 'grammar'}
                onClick={() => onAiGrammarCheck && onAiGrammarCheck()}
              >
                {aiLoading === 'grammar' ? 'Scanning…' : 'Check Grammar'}
              </button>
            </div>
          </div>

          <div className="ai-tone-card mt-3">
            <h4>Select AI Optimization Goal:</h4>
            <div className="tone-selector-grid">
              {[
                ['impactful', '🚀 Impact & Leadership', 'Executive power verbs & business outcomes without inventing metrics.'],
                ['concise', '✂️ Tight & Concise', 'Eliminates filler words and passive voice while preserving facts.'],
                ['technical', '⚙️ Technical Rigor', 'Refines engineering phrasing and clarity without fabricating tools.'],
                ['polish', '✍️ Grammar & Polish', 'Flawless syntax, elevated vocabulary, and professional cadence.'],
              ].map(([tKey, title, desc]) => (
                <button
                  key={tKey}
                  type="button"
                  className={`tone-card ${rewriteTone === tKey ? 'active selected' : ''}`}
                  onClick={() => setRewriteTone(tKey)}
                >
                  <strong>{title}</strong>
                  <p className="small muted">{desc}</p>
                </button>
              ))}
            </div>

            <div className="mt-3">
              <label>
                Target Field to Update:
                <select
                  value={rewriteTarget}
                  onChange={(e) => {
                    const val = e.target.value;
                    setRewriteTarget(val);
                    if (val === 'summary') {
                      setRewriteInputText(draft.summary || '');
                    } else if (val.startsWith('bullet:')) {
                      const [, eIdxStr, bIdxStr] = val.split(':');
                      const eIdx = parseInt(eIdxStr, 10);
                      const bIdx = parseInt(bIdxStr, 10);
                      setRewriteInputText(draft.experience?.[eIdx]?.bullets?.[bIdx] || '');
                    }
                  }}
                >
                  <option value="summary">Professional Summary</option>
                  {(draft.experience || []).flatMap((exp, eIdx) =>
                    (exp.bullets || []).map((_, bIdx) => (
                      <option key={`bullet:${eIdx}:${bIdx}`} value={`bullet:${eIdx}:${bIdx}`}>
                        {exp.role || `Role ${eIdx + 1}`} — Bullet #{bIdx + 1}
                      </option>
                    ))
                  )}
                </select>
              </label>

              <label className="mt-2">
                Text to Transform:
                <textarea
                  rows="4"
                  value={rewriteInputText}
                  onChange={(e) => setRewriteInputText(e.target.value)}
                  placeholder="Select a target above or paste text to transform..."
                />
              </label>

              <div className="tone-actions mt-2">
                <button
                  className="button quiet small-btn"
                  type="button"
                  onClick={() => {
                    if (rewriteTarget === 'summary') {
                      setRewriteInputText(draft.summary || '');
                    } else if (rewriteTarget.startsWith('bullet:')) {
                      const [, eIdxStr, bIdxStr] = rewriteTarget.split(':');
                      setRewriteInputText(
                        draft.experience?.[parseInt(eIdxStr, 10)]?.bullets?.[parseInt(bIdxStr, 10)] || ''
                      );
                    }
                  }}
                >
                  Load Selected Text
                </button>
                <button
                  className="button primary"
                  type="button"
                  disabled={aiLoading === 'rewrite' || !rewriteInputText.trim()}
                  onClick={() => {
                    if (rewriteTarget.startsWith('bullet:')) {
                      const [, eIdxStr, bIdxStr] = rewriteTarget.split(':');
                      onAiRewrite(rewriteInputText, rewriteTone, 'bullet', {
                        expIndex: parseInt(eIdxStr, 10),
                        bulletIndex: parseInt(bIdxStr, 10),
                      });
                    } else {
                      onAiRewrite(rewriteInputText, rewriteTone, 'summary');
                    }
                  }}
                >
                  {aiLoading === 'rewrite' ? 'Transforming…' : '✨ Transform with AI'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
