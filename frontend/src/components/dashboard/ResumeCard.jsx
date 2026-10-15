import React from 'react';

export default function ResumeCard({
  resume,
  onOpen,
  onDuplicate,
  onDelete,
  onExportText,
  busy,
}) {
  const updatedDate = resume.updatedAt
    ? new Date(resume.updatedAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Recent';

  const atsScore = resume.atsScore?.overallScore;
  const experienceCount = resume.experience?.length || 0;
  const skillsCount = resume.skills?.length || 0;

  return (
    <article className="resume-card">
      <div className="resume-card-header">
        <div className="resume-card-title-group">
          <h3 className="resume-card-name">{resume.name || 'Untitled Resume'}</h3>
          <p className="resume-card-role">{resume.title || resume.fullName || 'No role title specified'}</p>
        </div>
        <div className="resume-card-badges">
          <span className="template-pill">{resume.templateId || 'modern'}</span>
          {atsScore !== undefined && atsScore !== null && (
            <span
              className={`score-pill ${
                atsScore >= 75 ? 'high' : atsScore >= 50 ? 'medium' : 'low'
              }`}
            >
              ATS {atsScore}%
            </span>
          )}
        </div>
      </div>

      <div className="resume-card-meta">
        <div className="meta-stat">
          <span className="meta-num">{experienceCount}</span>
          <span className="meta-label">Roles</span>
        </div>
        <div className="meta-stat">
          <span className="meta-num">{skillsCount}</span>
          <span className="meta-label">Skills</span>
        </div>
        <div className="meta-stat">
          <span className="meta-num date">{updatedDate}</span>
          <span className="meta-label">Updated</span>
        </div>
      </div>

      <div className="resume-card-actions">
        <button
          className="button primary resume-open-btn"
          type="button"
          disabled={busy}
          onClick={() => onOpen(resume)}
        >
          <span>Open Studio</span>
          <span className="arrow-icon">→</span>
        </button>

        <div className="resume-card-secondary-actions">
          <button
            className="icon-action-btn"
            type="button"
            disabled={busy}
            title="Duplicate Resume"
            onClick={() => onDuplicate(resume)}
          >
            📋
          </button>
          <button
            className="icon-action-btn"
            type="button"
            disabled={busy}
            title="Download Plain Text (ATS)"
            onClick={() => onExportText(resume)}
          >
            📄
          </button>
          <button
            className="icon-action-btn danger delete-resume-btn"
            type="button"
            disabled={busy}
            title="Delete Resume"
            aria-label={`Delete ${resume.name || 'Resume'}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onDelete(resume);
            }}
          >
            🗑
          </button>
        </div>
      </div>
    </article>
  );
}
