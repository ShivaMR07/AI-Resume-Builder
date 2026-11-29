import React from 'react';

const TONE_LABELS = {
  impactful: '🚀 Impactful',
  concise: '✂️ Concise',
  technical: '⚙️ Technical',
  polish: '✨ Polish',
};

export default function AiModal({
  aiModal,
  onClose,
  onApplyBullet,
  onApplySummary,
  onAddSkill,
  onApplyRewrite,
}) {
  if (!aiModal.open || !aiModal.data) return null;

  const { type, data } = aiModal;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        {/* ─── HEADER ─── */}
        <div className="modal-header">
          <h3>
            {type === 'bullet' && '✨ Bullet Optimization (STAR / XYZ Formula)'}
            {type === 'summary' && '✨ AI-Generated Executive Summary'}
            {type === 'skills' && '✨ Recommended Skills'}
            {type === 'rewrite' && `✨ AI Rewrite — ${TONE_LABELS[data.tone] || data.tone || 'Polished'}`}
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

        {/* ─── BODY ─── */}
        <div className="modal-body">

          {/* ── BULLET type ── */}
          {type === 'bullet' && (
            <>
              <div className="diff-box">
                <div className="diff-label">Original:</div>
                <p className="original-text">{data.original}</p>
                <div className="diff-label">Optimized (STAR / XYZ):</div>
                <p className="improved-text">{data.improved}</p>
              </div>
              <div className="ai-feedback-box">
                <strong>ATS &amp; Writing Strategy:</strong>
                <p>{data.explanation || data.feedback || 'Reframed with strong action verbs and quantified impact.'}</p>
                <span className="small text-accent">Engine: {data.method}</span>
              </div>
            </>
          )}

          {/* ── SUMMARY type ── */}
          {type === 'summary' && (
            <>
              <div className="summary-preview-box">
                <p className="improved-text">{data.summary}</p>
              </div>
              <div className="ai-feedback-box">
                <span className="small text-accent">Engine: {data.method}</span>
              </div>
            </>
          )}

          {/* ── SKILLS type ── */}
          {type === 'skills' && (
            <div className="skills-modal-list">
              <h4>Recommended Hard Skills:</h4>
              <div className="keywords-badge-group">
                {(data.hardSkills || []).map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    className="kw-chip missing"
                    onClick={() => onAddSkill && onAddSkill(skill)}
                  >
                    + {skill}
                  </button>
                ))}
              </div>
              <h4>Recommended Soft Skills:</h4>
              <div className="keywords-badge-group">
                {(data.softSkills || []).map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    className="kw-chip missing"
                    onClick={() => onAddSkill && onAddSkill(skill)}
                  >
                    + {skill}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── REWRITE type ── */}
          {type === 'rewrite' && (
            <>
              {data.tone && (
                <div className="rewrite-tone-badge">
                  Tone: <strong>{TONE_LABELS[data.tone] || data.tone}</strong>
                </div>
              )}
              <div className="diff-box">
                <div className="diff-label">Original:</div>
                <p className="original-text">{data.original}</p>
                <div className="diff-label">Rewritten:</div>
                <p className="improved-text">{data.rewritten}</p>
              </div>
              {data.explanation && (
                <div className="ai-feedback-box">
                  <strong>AI Note:</strong>
                  <p>{data.explanation}</p>
                  {data.method && (
                    <span className="small text-accent">Engine: {data.method}</span>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* ─── FOOTER ─── */}
        <div className="modal-footer">
          <button className="button secondary" type="button" onClick={onClose}>
            {type === 'skills' ? 'Done' : 'Cancel'}
          </button>

          {type === 'bullet' && (
            <button className="button primary" type="button" onClick={onApplyBullet}>
              Apply to Resume
            </button>
          )}

          {type === 'summary' && (
            <button className="button primary" type="button" onClick={onApplySummary}>
              Apply to Resume
            </button>
          )}

          {type === 'rewrite' && (
            <button
              className="button primary"
              type="button"
              onClick={() => {
                onApplyRewrite && onApplyRewrite();
                onClose();
              }}
            >
              Apply to Resume
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
