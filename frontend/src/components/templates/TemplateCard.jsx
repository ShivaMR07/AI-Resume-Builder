import React from 'react';
import TemplateThumbnail from './TemplateThumbnail';

export default function TemplateCard({
  template,
  onPreview,
  onCreate,
  onApply,
  isDraftCurrent = false,
  hasDraft = false,
}) {
  return (
    <div className={`template-card-modern ${isDraftCurrent ? 'is-active-template' : ''}`}>
      {/* Visual Miniature Preview */}
      <div
        className="template-card-preview-area"
        onClick={() => onPreview(template)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onPreview(template);
        }}
        title={`Click to preview ${template.name}`}
      >
        <TemplateThumbnail template={template} />
        <div className="preview-hover-overlay">
          <span className="preview-overlay-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            Live Preview
          </span>
        </div>
      </div>

      {/* Template Metadata */}
      <div className="template-card-details">
        <div className="template-card-meta-row">
          <div className="template-category-pill" style={{ borderColor: `${template.accent}44` }}>
            <span className="accent-dot" style={{ backgroundColor: template.accent }} />
            {template.category}
          </div>
          <span className="template-badge-pill">{template.tag}</span>
        </div>

        <h3 className="template-card-title">{template.name}</h3>
        <p className="template-card-desc">{template.description}</p>

        <ul className="template-card-features">
          {template.features.slice(0, 3).map((feat, fIdx) => (
            <li key={fIdx}>
              <span className="feature-check" style={{ color: template.accent }}>✓</span> {feat}
            </li>
          ))}
        </ul>

        {/* Action Buttons: Preview / Select / Apply */}
        <div className="template-card-footer-actions">
          <button
            type="button"
            className="button secondary sm preview-action-btn"
            onClick={() => onPreview(template)}
          >
            Preview
          </button>

          <button
            type="button"
            className="button primary sm select-action-btn"
            onClick={() => onCreate(template.id)}
          >
            Use Template
          </button>

          {hasDraft && (
            <button
              type="button"
              className={`button ghost sm apply-draft-btn ${isDraftCurrent ? 'applied' : ''}`}
              onClick={() => onApply(template.id)}
              disabled={isDraftCurrent}
              title={isDraftCurrent ? 'Already active on current draft' : 'Apply to current open draft'}
            >
              {isDraftCurrent ? 'Current' : 'Apply to Draft'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
