import React from 'react';

export default function ResumePreview({ resume, previewRef }) {
  const formatting = resume?.formatting || {};
  const accentColor = formatting.accentColor || '#6366f1';
  const fontFamily = formatting.fontFamily || 'Inter';
  const spacing = formatting.spacing || 'normal';
  const visible = formatting.visibleSections || {
    summary: true,
    experience: true,
    projects: true,
    education: true,
    skills: true,
    certifications: true,
    achievements: true,
  };

  const templateId = resume?.templateId || 'modern';
  const name = resume?.fullName || '';
  const title = resume?.title || '';
  const email = resume?.email || '';
  const phone = resume?.phone || '';
  const location = resume?.location || '';
  const website = resume?.website || '';
  const contactItems = [
    ['✉', email],
    ['✆', phone],
    ['📍', location],
    ['🌐', website],
  ].filter(([, value]) => value);

  const summary = resume?.summary || '';
  const skills = resume?.skills || [];
  const experience = resume?.experience || [];
  const education = resume?.education || [];
  const projects = resume?.projects || [];
  const certifications = resume?.certifications || [];
  const achievements = resume?.achievements || [];

  const spacingClass = `spacing-${spacing}`;

  // Font family mapping
  const fontStyle = {
    fontFamily:
      fontFamily === 'Merriweather'
        ? '"Merriweather", Georgia, serif'
        : fontFamily === 'Outfit'
        ? '"Outfit", "Segoe UI", sans-serif'
        : fontFamily === 'JetBrains Mono'
        ? '"JetBrains Mono", monospace'
        : '"Inter", "Segoe UI", sans-serif',
    '--resume-accent': accentColor,
  };

  // -------------------------------------------------------------
  // Section Render Helpers
  // -------------------------------------------------------------
  const renderSummary = (customTitle = 'Professional Summary') => {
    if (!visible.summary || !summary) return null;
    return (
      <div className="preview-section section-summary">
        <h3 className="section-title">{customTitle}</h3>
        <p className="summary-text">{summary}</p>
      </div>
    );
  };

  const renderExperience = (customTitle = 'Work Experience') => {
    if (!visible.experience || !experience.length) return null;
    return (
      <div className="preview-section section-experience">
        <h3 className="section-title">{customTitle}</h3>
        <div className="experience-list">
          {experience.map((job, idx) => (
            <div key={job.id || idx} className="experience-item">
              <div className="item-header">
                <div>
                  <h4 className="item-role">{job.role}</h4>
                  <span className="item-company">{job.company}</span>
                </div>
                <span className="item-period">{job.period}</span>
              </div>
              {job.summary && <p className="item-desc">{job.summary}</p>}
              {job.bullets && job.bullets.length > 0 && (
                <ul className="bullet-list">
                  {job.bullets.map((bullet, bIdx) => (
                    <li key={bIdx}>{bullet}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderProjects = (customTitle = 'Key Projects') => {
    if (!visible.projects || !projects.length) return null;
    return (
      <div className="preview-section section-projects">
        <h3 className="section-title">{customTitle}</h3>
        <div className="projects-list">
          {projects.map((proj, idx) => (
            <div key={proj.id || idx} className="project-item">
              <div className="item-header">
                <h4 className="item-name">{proj.name}</h4>
                {proj.impact && <span className="item-impact-badge">{proj.impact}</span>}
              </div>
              <p className="project-desc">{proj.description}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderEducation = (customTitle = 'Education') => {
    if (!visible.education || !education.length) return null;
    return (
      <div className="preview-section section-education">
        <h3 className="section-title">{customTitle}</h3>
        <div className="education-list">
          {education.map((edu, idx) => (
            <div key={edu.id || idx} className="education-item">
              <div className="item-header">
                <div>
                  <h4 className="item-school">{edu.school}</h4>
                  <span className="item-degree">{edu.degree}</span>
                </div>
                <span className="item-period">{edu.period}</span>
              </div>
              {edu.details && <p className="item-details">{edu.details}</p>}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderSkills = (customTitle = 'Core Skills') => {
    if (!visible.skills || !skills.length) return null;
    return (
      <div className="preview-section section-skills">
        <h3 className="section-title">{customTitle}</h3>
        <div className="skills-grid">
          {skills.map((skill, idx) => (
            <span key={idx} className="preview-skill-tag">
              {skill}
            </span>
          ))}
        </div>
      </div>
    );
  };

  const renderCertifications = (customTitle = 'Certifications & Training') => {
    if (!visible.certifications || !certifications.length) return null;
    return (
      <div className="preview-section section-certifications">
        <h3 className="section-title">{customTitle}</h3>
        <ul className="cert-list">
          {certifications.map((cert, idx) => (
            <li key={idx}>{typeof cert === 'string' ? cert : cert.name || ''}</li>
          ))}
        </ul>
      </div>
    );
  };

  const renderAchievements = (customTitle = 'Honors & Achievements') => {
    if (!visible.achievements || !achievements.length) return null;
    return (
      <div className="preview-section section-achievements">
        <h3 className="section-title">{customTitle}</h3>
        <ul className="bullet-list">
          {achievements.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </div>
    );
  };

  // ========================================================
  // 1. SIDEBAR-LEFT ARCHETYPE (modern, creative-studio)
  // ========================================================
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
            {name && <h2 className="sidebar-name">{name}</h2>}
            {title && <p className="sidebar-title">{title}</p>}
          </div>

          {contactItems.length > 0 && (
            <div className="sidebar-block contact-block">
              <h4 className="sidebar-heading">Contact</h4>
              <div className="contact-items">
                {contactItems.map(([icon, value]) => (
                  <div className="contact-row" key={value}>
                    <span className="contact-icon">{icon}</span>
                    <span>{value}</span>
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
        </main>
      </div>
    );
  }

  // ========================================================
  // 2. BANNER / SPLIT-HERO ARCHETYPE (executive, executive-board, modern-split)
  // ========================================================
  if (templateId === 'executive' || templateId === 'executive-board' || templateId === 'modern-split') {
    const isBoard = templateId === 'executive-board';
    return (
      <div
        className={`resume-paper template-${templateId} template-executive-banner ${isBoard ? 'template-boardroom' : ''} ${spacingClass}`}
        ref={previewRef}
        style={fontStyle}
      >
        <header className="executive-banner">
          <div className="banner-content">
            {name && <h1 className="exec-name">{name}</h1>}
            {title && <p className="exec-title">{title}</p>}
          </div>
          {contactItems.length > 0 && (
            <div className="exec-contact-strip">
              {contactItems.map(([, value]) => value).join('  |  ')}
            </div>
          )}
        </header>

        <main className="executive-body">
          {renderSummary(isBoard ? 'Executive Profile & Strategic Leadership' : 'Executive Summary')}
          <div className="exec-split">
            <div className="exec-left-col">
              {renderExperience(isBoard ? 'Executive Experience & Board Leadership' : 'Work Experience')}
              {renderProjects(isBoard ? 'Strategic Initiatives & Transformations' : 'Key Projects')}
            </div>
            <div className="exec-right-col">
              {renderSkills('Core Competencies')}
              {renderEducation()}
              {renderCertifications()}
              {renderAchievements(isBoard ? 'Board Appointments & Governance' : 'Key Accomplishments')}
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ========================================================
  // 3. TECHNICAL MONOSPACE ARCHETYPE (tech, tech-matrix, tech-data)
  // ========================================================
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
              {name && <h1 className="tech-name">{name}</h1>}
              {title && <span className="tech-badge">{title}</span>}
            </div>
            {contactItems.length > 0 && (
              <div className="tech-contact-box">
                {contactItems.map(([label, value]) => (
                  <div key={label}>
                    <code>{label === '✉' ? 'email' : label === '✆' ? 'phone' : label === '📍' ? 'loc' : 'web'}:</code> {value}
                  </div>
                ))}
              </div>
            )}
          </div>
        </header>

        <main className="tech-body">
          {renderSummary(isData ? 'AI & Data Engineering Background' : 'Engineering Summary')}
          {renderSkills(isMatrix ? 'Infrastructure & Tooling Stack' : isData ? 'Data Stack & Frameworks' : 'Core Tech Stack')}
          {renderExperience()}
          {renderProjects(isData ? 'Models, Pipelines & Systems' : 'Technical Projects')}
          <div className="tech-bottom-split">
            {renderEducation()}
            {renderCertifications()}
          </div>
          {renderAchievements()}
        </main>
      </div>
    );
  }

  // ========================================================
  // 4. FRESHER / STUDENT ARCHETYPE (fresher-entry, fresher-intern)
  //    *Education & Projects come FIRST for graduates and students!
  // ========================================================
  if (templateId === 'fresher-entry' || templateId === 'fresher-intern') {
    return (
      <div
        className={`resume-paper template-${templateId} template-fresher ${spacingClass}`}
        ref={previewRef}
        style={fontStyle}
      >
        <header className="fresher-header">
          {name && <h1 className="fresher-name">{name}</h1>}
          {title && <p className="fresher-title">{title}</p>}
          {contactItems.length > 0 && (
            <div className="fresher-contact-bar">
              {contactItems.map(([, val]) => val).join(' • ')}
            </div>
          )}
          <div className="fresher-divider" style={{ backgroundColor: accentColor }} />
        </header>

        <main className="fresher-body">
          {renderSummary('Career Objective')}
          {/* Education First for fresh graduates */}
          {renderEducation('Education & Academic Background')}
          {/* Projects & Capstones Spotlight */}
          {renderProjects('Capstone & Academic Projects')}
          {/* Skills Grid */}
          {renderSkills('Technical & Soft Skills')}
          {/* Internships & Extracurriculars */}
          {renderExperience('Internships & Practical Experience')}
          {renderCertifications('Courses & Certifications')}
          {renderAchievements('Academic Honors & Extracurriculars')}
        </main>
      </div>
    );
  }

  // ========================================================
  // 5. ACADEMIC CURRICULUM VITAE (academic-cv, academic-fellow)
  //    *Formal CV: Education & Research first, full chronology
  // ========================================================
  if (templateId === 'academic-cv' || templateId === 'academic-fellow') {
    return (
      <div
        className={`resume-paper template-${templateId} template-academic-cv ${spacingClass}`}
        ref={previewRef}
        style={fontStyle}
      >
        <header className="academic-header">
          {name && <h1 className="academic-name">{name}</h1>}
          {title && <p className="academic-title">{title}</p>}
          {contactItems.length > 0 && (
            <div className="academic-contact-bar">
              {contactItems.map(([, val]) => val).join('  |  ')}
            </div>
          )}
          <div className="academic-rule" style={{ borderColor: accentColor }} />
        </header>

        <main className="academic-body">
          {renderSummary('Research Interests & Academic Focus')}
          {renderEducation('Education & Academic Appointments')}
          {renderProjects('Research Publications & Major Studies')}
          {renderAchievements('Fellowships, Grants & Honors')}
          {renderExperience('Teaching & Research Experience')}
          {renderSkills('Methodologies & Technical Competencies')}
          {renderCertifications('Professional Affiliations & Licenses')}
        </main>
      </div>
    );
  }

  // ========================================================
  // 6. SWISS INTERNATIONAL GRID (minimal-swiss)
  // ========================================================
  if (templateId === 'minimal-swiss') {
    return (
      <div
        className={`resume-paper template-${templateId} template-swiss ${spacingClass}`}
        ref={previewRef}
        style={fontStyle}
      >
        <header className="swiss-header">
          <div className="swiss-header-left">
            {name && <h1 className="swiss-name">{name}</h1>}
            {title && <p className="swiss-title">{title}</p>}
          </div>
          {contactItems.length > 0 && (
            <div className="swiss-header-contact">
              {contactItems.map(([icon, val]) => (
                <div key={val}>
                  <span className="swiss-icon">{icon}</span> {val}
                </div>
              ))}
            </div>
          )}
        </header>

        <main className="swiss-body">
          {renderSummary()}
          {renderExperience()}
          {renderProjects()}
          {renderEducation()}
          {renderSkills()}
          {renderCertifications()}
          {renderAchievements()}
        </main>
      </div>
    );
  }

  // ========================================================
  // 7. EDITORIAL & CHIC MINIMAL (minimal, minimal-chic, modern-gradient)
  // ========================================================
  if (templateId === 'minimal' || templateId === 'minimal-chic' || templateId === 'modern-gradient') {
    return (
      <div
        className={`resume-paper template-${templateId} template-editorial-minimal ${spacingClass}`}
        ref={previewRef}
        style={fontStyle}
      >
        <header className="minimal-header">
          <div>
            {name && <h1 className="minimal-name">{name}</h1>}
            {title && <p className="minimal-title">{title}</p>}
          </div>
          {contactItems.length > 0 && (
            <div className="minimal-contact">
              {contactItems.map(([, value]) => (
                <span key={value}>{value}</span>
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

  // ========================================================
  // 8. CREATIVE BOLD SHOWCASE (creative-bold)
  // ========================================================
  if (templateId === 'creative-bold') {
    return (
      <div
        className={`resume-paper template-creative-bold ${spacingClass}`}
        ref={previewRef}
        style={fontStyle}
      >
        <header className="creative-bold-header" style={{ borderLeft: `6px solid ${accentColor}` }}>
          <div className="creative-bold-meta">
            {name && <h1 className="creative-name">{name}</h1>}
            {title && <p className="creative-title">{title}</p>}
          </div>
          {contactItems.length > 0 && (
            <div className="creative-contact-pills">
              {contactItems.map(([icon, val]) => (
                <span className="creative-pill" key={val}>
                  {icon} {val}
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

  // ========================================================
  // 9. CLASSIC CORPORATE SERIF (classic)
  // ========================================================
  if (templateId === 'classic') {
    return (
      <div
        className={`resume-paper template-classic ${spacingClass}`}
        ref={previewRef}
        style={fontStyle}
      >
        <header className="classic-header">
          {name && <h1 className="classic-name">{name}</h1>}
          {title && <p className="classic-title">{title}</p>}
          {contactItems.length > 0 && (
            <div className="classic-contact-bar">
              {contactItems.map(([, value]) => value).join(' • ')}
            </div>
          )}
          <div className="classic-divider" />
        </header>

        <main className="classic-body">
          {renderSummary()}
          {renderExperience()}
          {renderProjects()}
          {renderEducation()}
          {renderSkills()}
          {renderCertifications()}
          {renderAchievements()}
        </main>
      </div>
    );
  }

  // ========================================================
  // 10. ATS-FRIENDLY SINGLE-COLUMN (ats-classic, ats-compact, ats-modern, and DEFAULT)
  //     *100% linear semantic flow optimized for all parsing engines
  // ========================================================
  const isCompact = templateId === 'ats-compact';
  const isAtsModern = templateId === 'ats-modern';

  return (
    <div
      className={`resume-paper template-${templateId} template-ats-single-column ${isCompact ? 'ats-compact-mode' : ''} ${isAtsModern ? 'ats-modern-mode' : ''} ${spacingClass}`}
      ref={previewRef}
      style={fontStyle}
    >
      <header className="ats-header">
        {name && <h1 className="ats-name">{name}</h1>}
        {title && <p className="ats-title">{title}</p>}
        {contactItems.length > 0 && (
          <div className="ats-contact-bar">
            {contactItems.map(([, value]) => value).join('  |  ')}
          </div>
        )}
        <div className="ats-divider" style={{ backgroundColor: accentColor }} />
      </header>

      <main className="ats-body">
        {renderSummary()}
        {renderExperience()}
        {renderEducation()}
        {renderSkills()}
        {renderProjects()}
        {renderCertifications()}
        {renderAchievements()}
      </main>
    </div>
  );
}
