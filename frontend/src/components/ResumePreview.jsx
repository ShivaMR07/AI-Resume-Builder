import React from 'react';

/**
 * Helper for inline-editable text elements on canvas
 */
function InlineEditable({
  text,
  onSave,
  as: Tag = 'span',
  className = '',
  placeholder = 'Click to edit...',
  isInlineEditing = false,
  multiline = false,
  style = {},
  ...props
}) {
  if (!isInlineEditing) {
    return (
      <Tag className={className} style={style} {...props}>
        {text || placeholder}
      </Tag>
    );
  }

  const handleBlur = (e) => {
    const newVal = e.currentTarget.innerText.trim();
    if (newVal !== (text || '').trim()) {
      onSave(newVal);
    }
  };

  const handleKeyDown = (e) => {
    if (!multiline && e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.blur();
    }
  };

  return (
    <Tag
      className={`${className} inline-editable-active`}
      contentEditable
      suppressContentEditableWarning
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      title="Click to edit directly on resume"
      style={{
        ...style,
        outline: 'none',
        cursor: 'text',
      }}
      {...props}
    >
      {text || ''}
    </Tag>
  );
}

export default function ResumePreview({
  resume,
  previewRef,
  isInlineEditing = false,
  onInlineUpdate = () => {},
}) {
  const formatting = resume?.formatting || {};
  const accentColor = formatting.accentColor || '#6366f1';
  const fontFamily = formatting.fontFamily || 'Inter';
  const spacing = formatting.spacing || 'normal';
  const fontSize = formatting.fontSize || 'normal';
  const margins = formatting.margins || 'normal';
  const lineHeight = formatting.lineHeight || 'normal';

  const defaultOrder = [
    'summary',
    'experience',
    'projects',
    'education',
    'skills',
    'certifications',
    'achievements',
  ];

  let sectionOrder = formatting.sectionOrder;
  if (!Array.isArray(sectionOrder) || sectionOrder.length === 0) {
    sectionOrder = defaultOrder;
  }

  const visible = formatting.visibleSections || {};
  const isVisible = (secKey) => {
    if (visible instanceof Map) return visible.get(secKey) !== false;
    if (typeof visible === 'object' && visible !== null) return visible[secKey] !== false;
    return true;
  };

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

  const templateId = resume?.templateId || 'modern';
  const name = resume?.fullName || '';
  const title = resume?.title || '';
  const email = resume?.email || '';
  const phone = resume?.phone || '';
  const location = resume?.location || '';
  const website = resume?.website || '';

  const summary = resume?.summary || '';
  const skills = resume?.skills || [];
  const experience = resume?.experience || [];
  const education = resume?.education || [];
  const projects = resume?.projects || [];
  const certifications = resume?.certifications || [];
  const achievements = resume?.achievements || [];
  const customSections = resume?.customSections || [];

  const contactItems = [
    { key: 'email', icon: '✉', value: email, placeholder: 'email@example.com' },
    { key: 'phone', icon: '✆', value: phone, placeholder: '+1 (555) 000-0000' },
    { key: 'location', icon: '📍', value: location, placeholder: 'City, Country' },
    { key: 'website', icon: '🌐', value: website, placeholder: 'portfolio.com' },
  ].filter((item) => item.value || isInlineEditing);

  // Font family mapping
  const getFontFamilyCss = () => {
    switch (fontFamily) {
      case 'Merriweather':
        return '"Merriweather", Georgia, serif';
      case 'Outfit':
        return '"Outfit", "Segoe UI", sans-serif';
      case 'JetBrains Mono':
        return '"JetBrains Mono", monospace';
      case 'Roboto':
        return '"Roboto", sans-serif';
      case 'Poppins':
        return '"Poppins", sans-serif';
      case 'Playfair Display':
        return '"Playfair Display", Georgia, serif';
      default:
        return '"Inter", "Segoe UI", sans-serif';
    }
  };

  const fontSizePt = typeof fontSize === 'number'
    ? fontSize
    : fontSize === 'small' ? 9.5 : fontSize === 'large' ? 12 : 10.5;
  const marginsMm = typeof margins === 'number'
    ? margins
    : margins === 'compact' ? 10 : (margins === 'spacious' || margins === 'wide') ? 24 : 16;
  const lineHeightNum = typeof lineHeight === 'number'
    ? lineHeight
    : (lineHeight === 'compact' || lineHeight === 'tight') ? 1.25 : lineHeight === 'relaxed' ? 1.65 : 1.45;
  const sectionSpacingVal = formatting.sectionSpacing;
  const sectionGapPx = typeof sectionSpacingVal === 'number'
    ? sectionSpacingVal
    : sectionSpacingVal === 'compact' ? 10 : sectionSpacingVal === 'relaxed' ? 24 : 16;

  const fontStyle = {
    fontFamily: getFontFamilyCss(),
    fontSize: `${fontSizePt}pt`,
    lineHeight: lineHeightNum,
    '--resume-accent': accentColor,
    '--resume-font-scale': String((fontSizePt / 10.5).toFixed(3)),
    '--resume-margin-padding': `${marginsMm}mm`,
    '--resume-line-height': String(lineHeightNum),
    '--resume-section-gap': `${sectionGapPx}px`,
  };

  const spacingClass = `spacing-${spacing} fontsize-${typeof fontSize === 'string' ? fontSize : 'custom'} margins-${typeof margins === 'string' ? margins : 'custom'}`;

  // -------------------------------------------------------------
  // Section Render Helpers
  // -------------------------------------------------------------
  const renderSummary = (customTitle = getSectionTitle('summary', 'Professional Summary')) => {
    if (!isVisible('summary') || (!summary && !isInlineEditing)) return null;
    return (
      <div className="preview-section section-summary" key="sec-summary">
        <h3 className="section-title">
          <InlineEditable
            text={customTitle}
            onSave={(val) => onInlineUpdate('sectionTitle:summary', val)}
            isInlineEditing={isInlineEditing}
          />
        </h3>
        <p className="summary-text">
          <InlineEditable
            text={summary}
            onSave={(val) => onInlineUpdate('summary', val)}
            placeholder="Click to write professional summary..."
            isInlineEditing={isInlineEditing}
            multiline
          />
        </p>
      </div>
    );
  };

  const renderExperience = (customTitle = getSectionTitle('experience', 'Work Experience')) => {
    if (!isVisible('experience') || (!experience.length && !isInlineEditing)) return null;
    return (
      <div className="preview-section section-experience" key="sec-experience">
        <h3 className="section-title">
          <InlineEditable
            text={customTitle}
            onSave={(val) => onInlineUpdate('sectionTitle:experience', val)}
            isInlineEditing={isInlineEditing}
          />
        </h3>
        <div className="experience-list">
          {experience.map((job, idx) => (
            <div key={job.id || idx} className="experience-item">
              <div className="item-header">
                <div>
                  <h4 className="item-role">
                    <InlineEditable
                      text={job.role}
                      onSave={(val) => onInlineUpdate(`experience[${idx}].role`, val)}
                      placeholder="Job Title"
                      isInlineEditing={isInlineEditing}
                    />
                  </h4>
                  <span className="item-company">
                    <InlineEditable
                      text={job.company}
                      onSave={(val) => onInlineUpdate(`experience[${idx}].company`, val)}
                      placeholder="Company Name"
                      isInlineEditing={isInlineEditing}
                    />
                  </span>
                </div>
                <span className="item-period">
                  <InlineEditable
                    text={job.period}
                    onSave={(val) => onInlineUpdate(`experience[${idx}].period`, val)}
                    placeholder="Date Range"
                    isInlineEditing={isInlineEditing}
                  />
                </span>
              </div>
              {(job.summary || isInlineEditing) && (
                <p className="item-desc">
                  <InlineEditable
                    text={job.summary}
                    onSave={(val) => onInlineUpdate(`experience[${idx}].summary`, val)}
                    placeholder="Role overview..."
                    isInlineEditing={isInlineEditing}
                    multiline
                  />
                </p>
              )}
              {job.bullets && job.bullets.length > 0 && (
                <ul className="bullet-list">
                  {job.bullets.map((bullet, bIdx) => (
                    <li key={bIdx}>
                      <InlineEditable
                        text={bullet}
                        onSave={(val) =>
                          onInlineUpdate(`experience[${idx}].bullets[${bIdx}]`, val)
                        }
                        placeholder="Accomplishment bullet..."
                        isInlineEditing={isInlineEditing}
                        multiline
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderProjects = (customTitle = getSectionTitle('projects', 'Key Projects')) => {
    if (!isVisible('projects') || (!projects.length && !isInlineEditing)) return null;
    return (
      <div className="preview-section section-projects" key="sec-projects">
        <h3 className="section-title">
          <InlineEditable
            text={customTitle}
            onSave={(val) => onInlineUpdate('sectionTitle:projects', val)}
            isInlineEditing={isInlineEditing}
          />
        </h3>
        <div className="projects-list">
          {projects.map((proj, idx) => (
            <div key={proj.id || idx} className="project-item">
              <div className="item-header">
                <h4 className="item-name">
                  <InlineEditable
                    text={proj.name}
                    onSave={(val) => onInlineUpdate(`projects[${idx}].name`, val)}
                    placeholder="Project Name"
                    isInlineEditing={isInlineEditing}
                  />
                </h4>
                {(proj.impact || isInlineEditing) && (
                  <span className="item-impact-badge">
                    <InlineEditable
                      text={proj.impact}
                      onSave={(val) => onInlineUpdate(`projects[${idx}].impact`, val)}
                      placeholder="Impact / Tech"
                      isInlineEditing={isInlineEditing}
                    />
                  </span>
                )}
              </div>
              <p className="project-desc">
                <InlineEditable
                  text={proj.description}
                  onSave={(val) => onInlineUpdate(`projects[${idx}].description`, val)}
                  placeholder="Project description and key metrics..."
                  isInlineEditing={isInlineEditing}
                  multiline
                />
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderEducation = (customTitle = getSectionTitle('education', 'Education')) => {
    if (!isVisible('education') || (!education.length && !isInlineEditing)) return null;
    return (
      <div className="preview-section section-education" key="sec-education">
        <h3 className="section-title">
          <InlineEditable
            text={customTitle}
            onSave={(val) => onInlineUpdate('sectionTitle:education', val)}
            isInlineEditing={isInlineEditing}
          />
        </h3>
        <div className="education-list">
          {education.map((edu, idx) => (
            <div key={edu.id || idx} className="education-item">
              <div className="item-header">
                <div>
                  <h4 className="item-school">
                    <InlineEditable
                      text={edu.school}
                      onSave={(val) => onInlineUpdate(`education[${idx}].school`, val)}
                      placeholder="University / College"
                      isInlineEditing={isInlineEditing}
                    />
                  </h4>
                  <span className="item-degree">
                    <InlineEditable
                      text={edu.degree}
                      onSave={(val) => onInlineUpdate(`education[${idx}].degree`, val)}
                      placeholder="Degree & Major"
                      isInlineEditing={isInlineEditing}
                    />
                  </span>
                </div>
                <span className="item-period">
                  <InlineEditable
                    text={edu.period}
                    onSave={(val) => onInlineUpdate(`education[${idx}].period`, val)}
                    placeholder="Graduation Year"
                    isInlineEditing={isInlineEditing}
                  />
                </span>
              </div>
              {(edu.details || isInlineEditing) && (
                <p className="item-details">
                  <InlineEditable
                    text={edu.details}
                    onSave={(val) => onInlineUpdate(`education[${idx}].details`, val)}
                    placeholder="GPA, Honors, Coursework..."
                    isInlineEditing={isInlineEditing}
                    multiline
                  />
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderSkills = (customTitle = getSectionTitle('skills', 'Core Skills')) => {
    if (!isVisible('skills') || (!skills.length && !isInlineEditing)) return null;
    return (
      <div className="preview-section section-skills" key="sec-skills">
        <h3 className="section-title">
          <InlineEditable
            text={customTitle}
            onSave={(val) => onInlineUpdate('sectionTitle:skills', val)}
            isInlineEditing={isInlineEditing}
          />
        </h3>
        <div className="skills-grid">
          {skills.map((skill, idx) => (
            <span key={idx} className="preview-skill-tag">
              <InlineEditable
                text={skill}
                onSave={(val) => onInlineUpdate(`skills[${idx}]`, val)}
                isInlineEditing={isInlineEditing}
              />
            </span>
          ))}
        </div>
      </div>
    );
  };

  const renderCertifications = (
    customTitle = getSectionTitle('certifications', 'Certifications & Training')
  ) => {
    if (!isVisible('certifications') || (!certifications.length && !isInlineEditing)) return null;
    return (
      <div className="preview-section section-certifications" key="sec-certifications">
        <h3 className="section-title">
          <InlineEditable
            text={customTitle}
            onSave={(val) => onInlineUpdate('sectionTitle:certifications', val)}
            isInlineEditing={isInlineEditing}
          />
        </h3>
        <ul className="cert-list">
          {certifications.map((cert, idx) => {
            const certText = typeof cert === 'string' ? cert : cert.name || '';
            return (
              <li key={idx}>
                <InlineEditable
                  text={certText}
                  onSave={(val) => onInlineUpdate(`certifications[${idx}]`, val)}
                  isInlineEditing={isInlineEditing}
                />
              </li>
            );
          })}
        </ul>
      </div>
    );
  };

  const renderAchievements = (
    customTitle = getSectionTitle('achievements', 'Honors & Achievements')
  ) => {
    if (!isVisible('achievements') || (!achievements.length && !isInlineEditing)) return null;
    return (
      <div className="preview-section section-achievements" key="sec-achievements">
        <h3 className="section-title">
          <InlineEditable
            text={customTitle}
            onSave={(val) => onInlineUpdate('sectionTitle:achievements', val)}
            isInlineEditing={isInlineEditing}
          />
        </h3>
        <ul className="bullet-list">
          {achievements.map((item, idx) => (
            <li key={idx}>
              <InlineEditable
                text={item}
                onSave={(val) => onInlineUpdate(`achievements[${idx}]`, val)}
                isInlineEditing={isInlineEditing}
                multiline
              />
            </li>
          ))}
        </ul>
      </div>
    );
  };

  const renderCustomSection = (cSec, sIdx) => {
    if (!isVisible(cSec.id)) return null;
    if (!cSec.title || (!cSec.items?.length && !isInlineEditing)) return null;
    return (
      <div className="preview-section section-custom" key={cSec.id || `custom-${sIdx}`}>
        <h3 className="section-title">
          <InlineEditable
            text={cSec.title}
            onSave={(val) => onInlineUpdate(`customSections[${sIdx}].title`, val)}
            isInlineEditing={isInlineEditing}
          />
        </h3>
        <div className="custom-items-list">
          {(cSec.items || []).map((item, iIdx) => (
            <div key={iIdx} className="custom-item">
              <div className="item-header">
                <div>
                  <h4 className="item-role">
                    <InlineEditable
                      text={item.title}
                      onSave={(val) =>
                        onInlineUpdate(`customSections[${sIdx}].items[${iIdx}].title`, val)
                      }
                      placeholder="Title / Project"
                      isInlineEditing={isInlineEditing}
                    />
                  </h4>
                  {item.subtitle && (
                    <span className="item-company">
                      <InlineEditable
                        text={item.subtitle}
                        onSave={(val) =>
                          onInlineUpdate(`customSections[${sIdx}].items[${iIdx}].subtitle`, val)
                        }
                        placeholder="Subtitle / Organization"
                        isInlineEditing={isInlineEditing}
                      />
                    </span>
                  )}
                </div>
                {item.period && (
                  <span className="item-period">
                    <InlineEditable
                      text={item.period}
                      onSave={(val) =>
                        onInlineUpdate(`customSections[${sIdx}].items[${iIdx}].period`, val)
                      }
                      placeholder="Dates"
                      isInlineEditing={isInlineEditing}
                    />
                  </span>
                )}
              </div>
              {item.description && (
                <p className="item-desc">
                  <InlineEditable
                    text={item.description}
                    onSave={(val) =>
                      onInlineUpdate(`customSections[${sIdx}].items[${iIdx}].description`, val)
                    }
                    placeholder="Description..."
                    isInlineEditing={isInlineEditing}
                    multiline
                  />
                </p>
              )}
              {item.bullets && item.bullets.length > 0 && (
                <ul className="bullet-list">
                  {item.bullets.map((b, bIdx) => (
                    <li key={bIdx}>
                      <InlineEditable
                        text={b}
                        onSave={(val) =>
                          onInlineUpdate(
                            `customSections[${sIdx}].items[${iIdx}].bullets[${bIdx}]`,
                            val
                          )
                        }
                        isInlineEditing={isInlineEditing}
                        multiline
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Section Dispatcher Map
  const sectionRendererMap = {
    summary: renderSummary,
    experience: renderExperience,
    projects: renderProjects,
    education: renderEducation,
    skills: renderSkills,
    certifications: renderCertifications,
    achievements: renderAchievements,
  };

  // Renders all standard and custom sections according to dynamic sectionOrder
  const renderOrderedSections = (allowedKeys = null) => {
    const keysToRender = allowedKeys
      ? sectionOrder.filter((k) => allowedKeys.includes(k) || (allowedKeys.includes('__custom__') && (k.startsWith('custom_') || k.startsWith('custom-'))))
      : sectionOrder;

    return (
      <>
        {keysToRender.map((secKey) => {
          if (secKey.startsWith('custom_') || secKey.startsWith('custom-')) {
            const cIdx = customSections.findIndex((s) => s.id === secKey);
            if (cIdx >= 0) {
              return renderCustomSection(customSections[cIdx], cIdx);
            }
            return null;
          }
          const renderer = sectionRendererMap[secKey];
          return renderer ? renderer() : null;
        })}
        {/* Render any custom sections not in sectionOrder */}
        {(!allowedKeys || allowedKeys.includes('__custom__')) &&
          customSections
            .filter((s) => !sectionOrder.includes(s.id))
            .map((cSec, sIdx) => renderCustomSection(cSec, sIdx))}
      </>
    );
  };

  // -------------------------------------------------------------
  // Template Archetype 1: SIDEBAR-LEFT (modern, creative-studio)
  // -------------------------------------------------------------
  if (templateId === 'modern' || templateId === 'creative-studio') {
    return (
      <div
        className={`resume-paper template-${templateId} template-modern-sidebar ${spacingClass}`}
        ref={previewRef}
        style={fontStyle}
      >
        <aside className="modern-sidebar">
          <div className="sidebar-brand">
            {name && <div className="avatar-initial">{name.charAt(0)}</div>}
            <h2 className="sidebar-name">
              <InlineEditable
                text={name}
                onSave={(val) => onInlineUpdate('fullName', val)}
                placeholder="Your Full Name"
                isInlineEditing={isInlineEditing}
              />
            </h2>
            <p className="sidebar-title">
              <InlineEditable
                text={title}
                onSave={(val) => onInlineUpdate('title', val)}
                placeholder="Professional Title"
                isInlineEditing={isInlineEditing}
              />
            </p>
          </div>

          {contactItems.length > 0 && (
            <div className="sidebar-block contact-block">
              <h4 className="sidebar-heading">Contact</h4>
              <div className="contact-items">
                {contactItems.map(({ key, icon, value, placeholder }) => (
                  <div className="contact-row" key={key}>
                    <span className="contact-icon">{icon}</span>
                    <InlineEditable
                      text={value}
                      onSave={(val) => onInlineUpdate(key, val)}
                      placeholder={placeholder}
                      isInlineEditing={isInlineEditing}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {renderSkills()}
          {renderEducation()}
          {renderCertifications()}
        </aside>

        <main className="modern-main">
          {renderSummary()}
          {renderExperience()}
          {renderProjects()}
          {renderAchievements()}
          {customSections.map((cSec, idx) => renderCustomSection(cSec, idx))}
        </main>
      </div>
    );
  }

  // -------------------------------------------------------------
  // Template Archetype 2: BANNER / EXECUTIVE (executive, executive-board, modern-split)
  // -------------------------------------------------------------
  if (
    templateId === 'executive' ||
    templateId === 'executive-board' ||
    templateId === 'modern-split'
  ) {
    const isBoard = templateId === 'executive-board';
    return (
      <div
        className={`resume-paper template-${templateId} template-executive-banner ${
          isBoard ? 'template-boardroom' : ''
        } ${spacingClass}`}
        ref={previewRef}
        style={fontStyle}
      >
        <header className="executive-banner">
          <div className="banner-content">
            <h1 className="exec-name">
              <InlineEditable
                text={name}
                onSave={(val) => onInlineUpdate('fullName', val)}
                placeholder="Executive Full Name"
                isInlineEditing={isInlineEditing}
              />
            </h1>
            <p className="exec-title">
              <InlineEditable
                text={title}
                onSave={(val) => onInlineUpdate('title', val)}
                placeholder="Executive Title & Board Scope"
                isInlineEditing={isInlineEditing}
              />
            </p>
          </div>
          {contactItems.length > 0 && (
            <div className="exec-contact-strip">
              {contactItems.map(({ key, value, placeholder }, idx) => (
                <React.Fragment key={key}>
                  {idx > 0 && <span> | </span>}
                  <InlineEditable
                    text={value}
                    onSave={(val) => onInlineUpdate(key, val)}
                    placeholder={placeholder}
                    isInlineEditing={isInlineEditing}
                  />
                </React.Fragment>
              ))}
            </div>
          )}
        </header>

        <main className="executive-body">
          {renderSummary(
            isBoard ? 'Executive Profile & Strategic Leadership' : 'Executive Summary'
          )}
          <div className="exec-split">
            <div className="exec-left-col">
              {renderExperience(
                isBoard ? 'Executive Experience & Board Leadership' : 'Work Experience'
              )}
              {renderProjects(
                isBoard ? 'Strategic Initiatives & Transformations' : 'Key Projects'
              )}
            </div>
            <div className="exec-right-col">
              {renderSkills('Core Competencies')}
              {renderEducation()}
              {renderCertifications()}
              {renderAchievements(
                isBoard ? 'Board Appointments & Governance' : 'Key Accomplishments'
              )}
              {customSections.map((cSec, idx) => renderCustomSection(cSec, idx))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  // -------------------------------------------------------------
  // Template Archetype 3: TECHNICAL MONOSPACE (tech, tech-matrix, tech-data)
  // -------------------------------------------------------------
  if (templateId === 'tech' || templateId === 'tech-matrix' || templateId === 'tech-data') {
    const isMatrix = templateId === 'tech-matrix';
    const isData = templateId === 'tech-data';
    const termPrompt = isMatrix
      ? 'sys_architect --cluster=prod --status=healthy'
      : isData
      ? 'python -m ml.pipeline --metrics=auc-roc,p99'
      : 'whoami --profile --verbose';

    return (
      <div
        className={`resume-paper template-${templateId} template-tech-dev ${spacingClass}`}
        ref={previewRef}
        style={fontStyle}
      >
        <header className="tech-header">
          <div className="tech-prompt-line">
            <span className="tech-prompt">$</span>
            <span className="tech-cmd">{termPrompt}</span>
          </div>
          <div className="tech-header-main">
            <div>
              <h1 className="tech-name">
                <InlineEditable
                  text={name}
                  onSave={(val) => onInlineUpdate('fullName', val)}
                  placeholder="Engineer Name"
                  isInlineEditing={isInlineEditing}
                />
              </h1>
              <span className="tech-badge">
                <InlineEditable
                  text={title}
                  onSave={(val) => onInlineUpdate('title', val)}
                  placeholder="Primary Domain & Tech Stack"
                  isInlineEditing={isInlineEditing}
                />
              </span>
            </div>
            {contactItems.length > 0 && (
              <div className="tech-contact-box">
                {contactItems.map(({ key, icon, value, placeholder }) => (
                  <div key={key}>
                    <code>{key}:</code>{' '}
                    <InlineEditable
                      text={value}
                      onSave={(val) => onInlineUpdate(key, val)}
                      placeholder={placeholder}
                      isInlineEditing={isInlineEditing}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </header>

        <main className="tech-body">
          {renderSummary(
            isData ? 'AI & Data Engineering Background' : 'Engineering Summary'
          )}
          {renderSkills(
            isMatrix
              ? 'Infrastructure & Tooling Stack'
              : isData
              ? 'Data Stack & Frameworks'
              : 'Core Tech Stack'
          )}
          {renderExperience()}
          {renderProjects(
            isData ? 'Models, Pipelines & Systems' : 'Technical Projects'
          )}
          <div className="tech-bottom-split">
            {renderEducation()}
            {renderCertifications()}
          </div>
          {renderAchievements()}
          {customSections.map((cSec, idx) => renderCustomSection(cSec, idx))}
        </main>
      </div>
    );
  }

  // -------------------------------------------------------------
  // Template Archetype 4: FRESHER / ENTRY (fresher-entry, fresher-intern)
  // -------------------------------------------------------------
  if (templateId === 'fresher-entry' || templateId === 'fresher-intern') {
    return (
      <div
        className={`resume-paper template-${templateId} template-fresher ${spacingClass}`}
        ref={previewRef}
        style={fontStyle}
      >
        <header className="fresher-header">
          <h1 className="fresher-name">
            <InlineEditable
              text={name}
              onSave={(val) => onInlineUpdate('fullName', val)}
              placeholder="Candidate Name"
              isInlineEditing={isInlineEditing}
            />
          </h1>
          <p className="fresher-title">
            <InlineEditable
              text={title}
              onSave={(val) => onInlineUpdate('title', val)}
              placeholder="Graduate Degree / Target Internship"
              isInlineEditing={isInlineEditing}
            />
          </p>
          {contactItems.length > 0 && (
            <div className="fresher-contact-bar">
              {contactItems.map(({ key, value, placeholder }, idx) => (
                <React.Fragment key={key}>
                  {idx > 0 && <span> • </span>}
                  <InlineEditable
                    text={value}
                    onSave={(val) => onInlineUpdate(key, val)}
                    placeholder={placeholder}
                    isInlineEditing={isInlineEditing}
                  />
                </React.Fragment>
              ))}
            </div>
          )}
          <div className="fresher-divider" style={{ backgroundColor: accentColor }} />
        </header>

        <main className="fresher-body">
          {renderSummary('Career Objective')}
          {renderEducation('Education & Academic Honors')}
          {renderProjects('Capstone & Academic Projects')}
          {renderSkills('Technical & Soft Skills')}
          {renderExperience('Internships & Leadership')}
          {renderCertifications('Courses & Certifications')}
          {renderAchievements('Academic Honors & Extracurriculars')}
          {customSections.map((cSec, idx) => renderCustomSection(cSec, idx))}
        </main>
      </div>
    );
  }

  // -------------------------------------------------------------
  // Template Archetype 5: ACADEMIC CV (academic-cv, academic-fellow)
  // -------------------------------------------------------------
  if (templateId === 'academic-cv' || templateId === 'academic-fellow') {
    return (
      <div
        className={`resume-paper template-${templateId} template-academic-cv ${spacingClass}`}
        ref={previewRef}
        style={fontStyle}
      >
        <header className="academic-header">
          <h1 className="academic-name">
            <InlineEditable
              text={name}
              onSave={(val) => onInlineUpdate('fullName', val)}
              placeholder="Full Name, Ph.D."
              isInlineEditing={isInlineEditing}
            />
          </h1>
          <p className="academic-title">
            <InlineEditable
              text={title}
              onSave={(val) => onInlineUpdate('title', val)}
              placeholder="Research Scholar & Discipline"
              isInlineEditing={isInlineEditing}
            />
          </p>
          {contactItems.length > 0 && (
            <div className="academic-contact-bar">
              {contactItems.map(({ key, value, placeholder }, idx) => (
                <React.Fragment key={key}>
                  {idx > 0 && <span> | </span>}
                  <InlineEditable
                    text={value}
                    onSave={(val) => onInlineUpdate(key, val)}
                    placeholder={placeholder}
                    isInlineEditing={isInlineEditing}
                  />
                </React.Fragment>
              ))}
            </div>
          )}
          <div className="academic-rule" style={{ borderColor: accentColor }} />
        </header>

        <main className="academic-body">
          {renderSummary('Research Interests & Focus')}
          {renderEducation('Education & Academic Appointments')}
          {renderProjects('Research Publications & Major Studies')}
          {renderAchievements('Fellowships, Grants & Honors')}
          {renderExperience('Teaching & Research Experience')}
          {renderSkills('Methodologies & Technical Competencies')}
          {renderCertifications('Affiliations & Licenses')}
          {customSections.map((cSec, idx) => renderCustomSection(cSec, idx))}
        </main>
      </div>
    );
  }

  // -------------------------------------------------------------
  // Template Archetype 6: EDITORIAL / MINIMAL (minimal, minimal-chic, modern-gradient, minimal-swiss)
  // -------------------------------------------------------------
  if (
    templateId === 'minimal' ||
    templateId === 'minimal-chic' ||
    templateId === 'modern-gradient' ||
    templateId === 'minimal-swiss'
  ) {
    return (
      <div
        className={`resume-paper template-${templateId} template-editorial-minimal ${spacingClass}`}
        ref={previewRef}
        style={fontStyle}
      >
        <header className="minimal-header">
          <div>
            <h1 className="minimal-name">
              <InlineEditable
                text={name}
                onSave={(val) => onInlineUpdate('fullName', val)}
                placeholder="Full Name"
                isInlineEditing={isInlineEditing}
              />
            </h1>
            <p className="minimal-title">
              <InlineEditable
                text={title}
                onSave={(val) => onInlineUpdate('title', val)}
                placeholder="Professional Title"
                isInlineEditing={isInlineEditing}
              />
            </p>
          </div>
          {contactItems.length > 0 && (
            <div className="minimal-contact">
              {contactItems.map(({ key, value, placeholder }) => (
                <span key={key}>
                  <InlineEditable
                    text={value}
                    onSave={(val) => onInlineUpdate(key, val)}
                    placeholder={placeholder}
                    isInlineEditing={isInlineEditing}
                  />
                </span>
              ))}
            </div>
          )}
        </header>

        <main className="minimal-body">
          {renderSummary()}
          <div className="minimal-grid">
            <div className="minimal-primary">
              {renderExperience()}
              {renderProjects()}
              {customSections.map((cSec, idx) => renderCustomSection(cSec, idx))}
            </div>
            <div className="minimal-secondary">
              {renderSkills()}
              {renderEducation()}
              {renderCertifications()}
              {renderAchievements()}
            </div>
          </div>
        </main>
      </div>
    );
  }

  // -------------------------------------------------------------
  // Template Archetype 7: CREATIVE BOLD (creative-bold)
  // -------------------------------------------------------------
  if (templateId === 'creative-bold') {
    return (
      <div
        className={`resume-paper template-creative-bold ${spacingClass}`}
        ref={previewRef}
        style={fontStyle}
      >
        <header
          className="creative-bold-header"
          style={{ borderLeft: `6px solid ${accentColor}` }}
        >
          <div className="creative-bold-meta">
            <h1 className="creative-name">
              <InlineEditable
                text={name}
                onSave={(val) => onInlineUpdate('fullName', val)}
                placeholder="Full Name"
                isInlineEditing={isInlineEditing}
              />
            </h1>
            <p className="creative-title">
              <InlineEditable
                text={title}
                onSave={(val) => onInlineUpdate('title', val)}
                placeholder="Creative Discipline & Focus"
                isInlineEditing={isInlineEditing}
              />
            </p>
          </div>
          {contactItems.length > 0 && (
            <div className="creative-contact-pills">
              {contactItems.map(({ key, icon, value, placeholder }) => (
                <span className="creative-pill" key={key}>
                  {icon}{' '}
                  <InlineEditable
                    text={value}
                    onSave={(val) => onInlineUpdate(key, val)}
                    placeholder={placeholder}
                    isInlineEditing={isInlineEditing}
                  />
                </span>
              ))}
            </div>
          )}
        </header>

        <main className="creative-bold-body">
          {renderSummary()}
          <div className="creative-columns">
            <div className="creative-left">
              {renderExperience()}
              {renderProjects()}
              {customSections.map((cSec, idx) => renderCustomSection(cSec, idx))}
            </div>
            <div className="creative-right">
              {renderSkills()}
              {renderEducation()}
              {renderCertifications()}
              {renderAchievements()}
            </div>
          </div>
        </main>
      </div>
    );
  }

  // -------------------------------------------------------------
  // Template Archetype 8: CLASSIC SERIF (classic)
  // -------------------------------------------------------------
  if (templateId === 'classic') {
    return (
      <div
        className={`resume-paper template-classic ${spacingClass}`}
        ref={previewRef}
        style={fontStyle}
      >
        <header className="classic-header">
          <h1 className="classic-name">
            <InlineEditable
              text={name}
              onSave={(val) => onInlineUpdate('fullName', val)}
              placeholder="Candidate Name"
              isInlineEditing={isInlineEditing}
            />
          </h1>
          <p className="classic-title">
            <InlineEditable
              text={title}
              onSave={(val) => onInlineUpdate('title', val)}
              placeholder="Professional Title"
              isInlineEditing={isInlineEditing}
            />
          </p>
          {contactItems.length > 0 && (
            <div className="classic-contact-bar">
              {contactItems.map(({ key, value, placeholder }, idx) => (
                <React.Fragment key={key}>
                  {idx > 0 && <span> • </span>}
                  <InlineEditable
                    text={value}
                    onSave={(val) => onInlineUpdate(key, val)}
                    placeholder={placeholder}
                    isInlineEditing={isInlineEditing}
                  />
                </React.Fragment>
              ))}
            </div>
          )}
          <div className="classic-divider" />
        </header>

        <main className="classic-body">{renderOrderedSections()}</main>
      </div>
    );
  }

  // -------------------------------------------------------------
  // Template Archetype 9: ATS-FRIENDLY SINGLE-COLUMN (ats-classic, ats-compact, ats-modern, and DEFAULT)
  // Fully Dynamic Section Ordering & Linear Flow
  // -------------------------------------------------------------
  const isCompact = templateId === 'ats-compact';
  const isAtsModern = templateId === 'ats-modern';

  return (
    <div
      className={`resume-paper template-${templateId} template-ats-single-column ${
        isCompact ? 'ats-compact-mode' : ''
      } ${isAtsModern ? 'ats-modern-mode' : ''} ${spacingClass}`}
      ref={previewRef}
      style={fontStyle}
    >
      <header className="ats-header">
        <h1 className="ats-name">
          <InlineEditable
            text={name}
            onSave={(val) => onInlineUpdate('fullName', val)}
            placeholder="Candidate Full Name"
            isInlineEditing={isInlineEditing}
          />
        </h1>
        <p className="ats-title">
          <InlineEditable
            text={title}
            onSave={(val) => onInlineUpdate('title', val)}
            placeholder="Target Role Title"
            isInlineEditing={isInlineEditing}
          />
        </p>
        {contactItems.length > 0 && (
          <div className="ats-contact-bar">
            {contactItems.map(({ key, value, placeholder }, idx) => (
              <React.Fragment key={key}>
                {idx > 0 && <span> | </span>}
                <InlineEditable
                  text={value}
                  onSave={(val) => onInlineUpdate(key, val)}
                  placeholder={placeholder}
                  isInlineEditing={isInlineEditing}
                />
              </React.Fragment>
            ))}
          </div>
        )}
        <div className="ats-divider" style={{ backgroundColor: accentColor }} />
      </header>

      <main className="ats-body">{renderOrderedSections()}</main>
    </div>
  );
}
