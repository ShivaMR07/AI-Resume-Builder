import React from 'react';

export default function AiModal({
  aiModal,
  onClose,
  onApplyBullet,
  onApplySummary,
  onAddSkill,
}) {
  if (!aiModal.open || !aiModal.data) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>
            {aiModal.type === 'bullet' && '✨ Google XYZ / STAR Bullet Optimization'}
            {aiModal.type === 'summary' && '✨ Grounded Executive Summary'}
            {aiModal.type === 'skills' && '✨ Suggested In-Demand Skills'}
          </h3>
          <button
            className="close-modal-btn"
            type="button"
            onClick={onClose}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <div className="modal-body">
          {aiModal.type === 'bullet' && (
            <>
              <div className="diff-box">
                <div className="diff-label">Original:</div>
                <p className="original-text">{aiModal.data.original}</p>
                <div className="diff-label">Optimized (STAR / XYZ Formula):</div>
                <p className="improved-text">{aiModal.data.improved}</p>
              </div>
              <div className="ai-feedback-box">
                <strong>ATS &amp; Writing Strategy:</strong>
                <p>{aiModal.data.explanation || aiModal.data.feedback || 'Reframed with strong action verbs and quantified impact.'}</p>
                <span className="small text-accent">Engine: {aiModal.data.method}</span>
              </div>
            </>
          )}

          {aiModal.type === 'summary' && (
            <>
              <div className="summary-preview-box">
                <p className="improved-text">{aiModal.data.summary}</p>
              </div>
              <div className="ai-feedback-box">
                <span className="small text-accent">Engine: {aiModal.data.method}</span>
              </div>
            </>
          )}

          {aiModal.type === 'skills' && (
            <div className="skills-modal-list">
              <h4>Recommended Hard Skills:</h4>
              <div className="keywords-badge-group">
                {(aiModal.data.hardSkills || []).map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    className="kw-chip missing"
                    onClick={() => onAddSkill(skill)}
                  >
                    + {skill}
                  </button>
                ))}
              </div>
              <h4>Recommended Soft Skills:</h4>
              <div className="keywords-badge-group">
                {(aiModal.data.softSkills || []).map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    className="kw-chip missing"
                    onClick={() => onAddSkill(skill)}
                  >
                    + {skill}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="button secondary" type="button" onClick={onClose}>
            {aiModal.type === 'skills' ? 'Done' : 'Cancel'}
          </button>
          {aiModal.type === 'bullet' && (
            <button className="button primary" type="button" onClick={onApplyBullet}>
              Apply to Resume
            </button>
          )}
          {aiModal.type === 'summary' && (
            <button className="button primary" type="button" onClick={onApplySummary}>
              Apply to Resume
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
