import React from 'react';
import { TEMPLATES, TEMPLATE_CATEGORIES } from '../../constants/templates';

export default function EditorSections({
  editorSection,
  setEditorSection,
  draft,
  updateDraft,
  updateFormatting,
  addItem,
  updateItem,
  removeItem,
  addSkillTag,
  removeSkillTag,
  aiLoading,
  onAiGenerateSummary,
  onAiImproveBullet,
  onAiSuggestSkills,
}) {
  return (
    <div className="editor-panel">
      {/* SECTION NAVIGATION TABS */}
      <div className="section-tabs" role="tablist">
        {[
          ['contact', 'Contact & Basics'],
          ['summary', 'Summary'],
          ['experience', 'Experience'],
          ['skills', 'Skills'],
          ['education', 'Education'],
          ['projects', 'Projects'],
          ['design', 'Design & Layout'],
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

      {/* SECTION: CONTACT & BASICS */}
      {editorSection === 'contact' && (
        <div className="editor-section-body">
          <div className="section-title-wrap">
            <h3>Personal &amp; Contact Details</h3>
            <p className="field-help">Your core contact information formatted for ATS indexing and recruiter outreach.</p>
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
              Portfolio / LinkedIn
              <input
                value={draft.website || ''}
                onChange={(e) => updateDraft('website', e.target.value)}
                placeholder="https://linkedin.com/in/alex"
              />
            </label>
          </div>
          <div className="field-row">
            <label>
              Target Role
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
                placeholder="e.g. Stripe, Google, Fast-Growth Startup"
              />
            </label>
          </div>
        </div>
      )}

      {/* SECTION: SUMMARY */}
      {editorSection === 'summary' && (
        <div className="editor-section-body">
          <div className="section-header-row">
            <div>
              <h3>Executive Professional Summary</h3>
              <p className="field-help">A concise 3-4 sentence overview highlighting your career impact and core strengths.</p>
            </div>
            <button
              className="button ai-sparkle-btn"
              type="button"
              disabled={aiLoading === 'summary'}
              onClick={onAiGenerateSummary}
            >
              {aiLoading === 'summary' ? 'Generating…' : '✨ Generate with AI'}
            </button>
          </div>
          <textarea
            rows="6"
            value={draft.summary || ''}
            onChange={(e) => updateDraft('summary', e.target.value)}
            placeholder="Write or generate a grounded professional summary..."
          />
        </div>
      )}

      {/* SECTION: EXPERIENCE */}
      {editorSection === 'experience' && (
        <div className="editor-section-body">
          <div className="section-header-row">
            <div>
              <h3>Work Experience ({(draft.experience || []).length})</h3>
              <p className="field-help">Highlight key achievements using metrics and the Google XYZ / STAR formula.</p>
            </div>
            <button
              className="button secondary"
              type="button"
              onClick={() =>
                addItem('experience', {
                  role: '',
                  company: '',
                  period: '',
                  summary: '',
                  bullets: ['Accomplished [X] as measured by [Y] by doing [Z]'],
                })
              }
            >
              + Add Position
            </button>
          </div>

          {(draft.experience || []).map((item, expIndex) => (
            <div className="item-editor" key={`exp-${expIndex}`}>
              <div className="item-editor-header">
                <strong>
                  Position {expIndex + 1}: {item.role || 'New Role'}
                </strong>
                <button
                  className="text-button text-danger"
                  type="button"
                  onClick={() => removeItem('experience', expIndex)}
                >
                  Remove
                </button>
              </div>

              <div className="field-row">
                <label>
                  Job Title / Role
                  <input
                    value={item.role || ''}
                    onChange={(e) => updateItem('experience', expIndex, 'role', e.target.value)}
                    placeholder="Senior Software Engineer"
                  />
                </label>
                <label>
                  Company / Organization
                  <input
                    value={item.company || ''}
                    onChange={(e) => updateItem('experience', expIndex, 'company', e.target.value)}
                    placeholder="Tech Corp"
                  />
                </label>
              </div>
              <label>
                Employment Dates
                <input
                  value={item.period || ''}
                  onChange={(e) => updateItem('experience', expIndex, 'period', e.target.value)}
                  placeholder="2021 — Present"
                />
              </label>
              <label>
                Scope Overview (optional)
                <textarea
                  rows="2"
                  value={item.summary || ''}
                  onChange={(e) => updateItem('experience', expIndex, 'summary', e.target.value)}
                  placeholder="High-level description of team and responsibilities..."
                />
              </label>

              <div className="bullets-section">
                <div className="bullets-header">
                  <label>Achievement Bullets (STAR Formula)</label>
                  <button
                    className="text-button text-accent"
                    type="button"
                    onClick={() => {
                      const newBullets = [...(item.bullets || []), ''];
                      updateItem('experience', expIndex, 'bullets', newBullets);
                    }}
                  >
                    + Add Bullet
                  </button>
                </div>

                {(item.bullets || []).map((bullet, bulletIndex) => (
                  <div className="bullet-row" key={`bullet-${expIndex}-${bulletIndex}`}>
                    <textarea
                      rows="2"
                      value={bullet}
                      placeholder="Accomplished [X], as measured by [Y], by doing [Z]..."
                      onChange={(e) => {
                        const newBullets = [...item.bullets];
                        newBullets[bulletIndex] = e.target.value;
                        updateItem('experience', expIndex, 'bullets', newBullets);
                      }}
                    />
                    <div className="bullet-actions">
                      <button
                        className="button ai-sparkle-btn small-btn"
                        type="button"
                        title="Polish with Google XYZ / STAR formula"
                        disabled={aiLoading === `bullet-${expIndex}-${bulletIndex}`}
                        onClick={() =>
                          onAiImproveBullet(expIndex, bulletIndex, bullet, item.role, item.company)
                        }
                      >
                        {aiLoading === `bullet-${expIndex}-${bulletIndex}` ? 'Polishing…' : '✨ Polish'}
                      </button>
                      <button
                        className="text-button text-muted"
                        type="button"
                        title="Remove bullet"
                        onClick={() => {
                          const newBullets = item.bullets.filter((_, bIdx) => bIdx !== bulletIndex);
                          updateItem('experience', expIndex, 'bullets', newBullets);
                        }}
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
      )}

      {/* SECTION: SKILLS */}
      {editorSection === 'skills' && (
        <div className="editor-section-body">
          <div className="section-header-row">
            <div>
              <h3>Core Technical &amp; Soft Skills</h3>
              <p className="field-help">Add high-frequency keywords that match your target job description.</p>
            </div>
            <button
              className="button ai-sparkle-btn"
              type="button"
              disabled={aiLoading === 'skills'}
              onClick={onAiSuggestSkills}
            >
              {aiLoading === 'skills' ? 'Searching…' : '✨ Suggest In-Demand Skills'}
            </button>
          </div>

          <div className="skill-tags-container">
            {(draft.skills || []).map((skill, sIdx) => (
              <span className="skill-chip" key={sIdx}>
                {skill}
                <button type="button" onClick={() => removeSkillTag(sIdx)} aria-label={`Remove ${skill}`}>
                  ✕
                </button>
              </span>
            ))}
          </div>

          <div className="add-skill-bar">
            <input
              id="skill-input"
              placeholder="Type a skill (e.g. TypeScript, Docker, System Design) and press Enter"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkillTag(e.currentTarget.value);
                  e.currentTarget.value = '';
                }
              }}
            />
            <button
              className="button secondary"
              type="button"
              onClick={() => {
                const input = document.getElementById('skill-input');
                if (input) {
                  addSkillTag(input.value);
                  input.value = '';
                }
              }}
            >
              Add
            </button>
          </div>
        </div>
      )}

      {/* SECTION: EDUCATION */}
      {editorSection === 'education' && (
        <div className="editor-section-body">
          <div className="section-header-row">
            <div>
              <h3>Education &amp; Credentials</h3>
              <p className="field-help">List degrees, institutions, graduation dates, and academic honors.</p>
            </div>
            <button
              className="button secondary"
              type="button"
              onClick={() =>
                addItem('education', { school: '', degree: '', period: '', details: '' })
              }
            >
              + Add Education
            </button>
          </div>

          {(draft.education || []).map((item, index) => (
            <div className="item-editor" key={`edu-${index}`}>
              <div className="item-editor-header">
                <strong>Institution {index + 1}: {item.school || 'New Institution'}</strong>
                <button
                  className="text-button text-danger"
                  type="button"
                  onClick={() => removeItem('education', index)}
                >
                  Remove
                </button>
              </div>
              <div className="field-row">
                <label>
                  School / University
                  <input
                    value={item.school || ''}
                    onChange={(e) => updateItem('education', index, 'school', e.target.value)}
                    placeholder="University Name"
                  />
                </label>
                <label>
                  Degree / Major
                  <input
                    value={item.degree || ''}
                    onChange={(e) => updateItem('education', index, 'degree', e.target.value)}
                    placeholder="B.S. in Computer Science"
                  />
                </label>
              </div>
              <label>
                Years / Graduation
                <input
                  value={item.period || ''}
                  onChange={(e) => updateItem('education', index, 'period', e.target.value)}
                  placeholder="2017 — 2021"
                />
              </label>
              <label>
                Honors &amp; Details
                <textarea
                  rows="2"
                  value={item.details || ''}
                  onChange={(e) => updateItem('education', index, 'details', e.target.value)}
                  placeholder="Dean's List, relevant coursework..."
                />
              </label>
            </div>
          ))}
        </div>
      )}

      {/* SECTION: PROJECTS */}
      {editorSection === 'projects' && (
        <div className="editor-section-body">
          <div className="section-header-row">
            <div>
              <h3>Featured Projects</h3>
              <p className="field-help">Highlight relevant technical, leadership, or open-source initiatives.</p>
            </div>
            <button
              className="button secondary"
              type="button"
              onClick={() =>
                addItem('projects', { name: '', description: '', impact: '' })
              }
            >
              + Add Project
            </button>
          </div>

          {(draft.projects || []).map((item, index) => (
            <div className="item-editor" key={`proj-${index}`}>
              <div className="item-editor-header">
                <strong>Project {index + 1}: {item.name || 'New Project'}</strong>
                <button
                  className="text-button text-danger"
                  type="button"
                  onClick={() => removeItem('projects', index)}
                >
                  Remove
                </button>
              </div>
              <label>
                Project Name
                <input
                  value={item.name || ''}
                  onChange={(e) => updateItem('projects', index, 'name', e.target.value)}
                  placeholder="Open Source Distributed Scheduler"
                />
              </label>
              <label>
                Description &amp; Tech Stack
                <textarea
                  rows="2"
                  value={item.description || ''}
                  onChange={(e) => updateItem('projects', index, 'description', e.target.value)}
                  placeholder="Engineered high throughput job runner in Go & Redis..."
                />
              </label>
              <label>
                Measurable Impact / Metric
                <input
                  value={item.impact || ''}
                  onChange={(e) => updateItem('projects', index, 'impact', e.target.value)}
                  placeholder="50K+ Monthly Downloads"
                />
              </label>
            </div>
          ))}
        </div>
      )}

      {/* SECTION: DESIGN & LAYOUT */}
      {editorSection === 'design' && (
        <div className="editor-section-body">
          <div className="section-title-wrap">
            <h3>Template &amp; Visual Styling</h3>
            <p className="field-help">Fine-tune visual aesthetics, typography, palette, and page density.</p>
          </div>

          <label>
            Template Layout
            <select
              value={draft.templateId || 'modern'}
              onChange={(e) => {
                const nextId = e.target.value;
                updateDraft('templateId', nextId);
                const selectedTmpl = TEMPLATES.find((t) => t.id === nextId);
                if (selectedTmpl?.accent) {
                  updateFormatting('accentColor', selectedTmpl.accent);
                }
                if (selectedTmpl?.font) {
                  updateFormatting('fontFamily', selectedTmpl.font);
                }
              }}
            >
              {TEMPLATE_CATEGORIES.filter((c) => c !== 'All').map((category) => {
                const categoryTemplates = TEMPLATES.filter((t) => t.category === category);
                if (!categoryTemplates.length) return null;
                return (
                  <optgroup key={category} label={`— ${category.toUpperCase()} —`}>
                    {categoryTemplates.map((tmpl) => (
                      <option key={tmpl.id} value={tmpl.id}>
                        {tmpl.name} ({tmpl.tag})
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
          </label>

          <div className="field-row">
            <label>
              Accent Color
              <div className="color-palette-row">
                {['#6366f1', '#2563eb', '#0f766e', '#ea580c', '#0f172a', '#dc2626', '#7c3aed'].map(
                  (color) => (
                    <button
                      key={color}
                      type="button"
                      className={`color-swatch ${(draft.formatting?.accentColor || '#6366f1') === color ? 'active' : ''}`}
                      style={{ backgroundColor: color }}
                      onClick={() => updateFormatting('accentColor', color)}
                      aria-label={`Select accent color ${color}`}
                    />
                  )
                )}
              </div>
            </label>

            <label>
              Font Family
              <select
                value={draft.formatting?.fontFamily || 'Inter'}
                onChange={(e) => updateFormatting('fontFamily', e.target.value)}
              >
                <option value="Inter">Inter (Clean Modern Sans)</option>
                <option value="Outfit">Outfit (Geometric Tech)</option>
                <option value="Merriweather">Merriweather (Classic Editorial Serif)</option>
                <option value="JetBrains Mono">JetBrains Mono (Developer Monospace)</option>
              </select>
            </label>
          </div>

          <label>
            Content Spacing Density
            <select
              value={draft.formatting?.spacing || 'normal'}
              onChange={(e) => updateFormatting('spacing', e.target.value)}
            >
              <option value="compact">Compact (Fit maximum content onto 1 page)</option>
              <option value="normal">Normal (Balanced ATS readability)</option>
              <option value="relaxed">Relaxed (Spacious executive feel)</option>
            </select>
          </label>
        </div>
      )}
    </div>
  );
}
