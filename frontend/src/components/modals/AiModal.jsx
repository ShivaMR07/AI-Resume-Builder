import React, { useState, useEffect } from 'react';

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
  onApplyGrammarFixes,
}) {
  const [selectedGrammarIds, setSelectedGrammarIds] = useState([]);

  useEffect(() => {
    if (aiModal.open && aiModal.type === 'grammar' && Array.isArray(aiModal.data?.issues)) {
      setSelectedGrammarIds(aiModal.data.issues.map((i) => i.id));
    }
  }, [aiModal]);

  if (!aiModal.open || !aiModal.data) return null;

  const { type, data } = aiModal;

  const toggleGrammarIssue = (id) => {
    setSelectedGrammarIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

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
            {type === 'grammar' && '✍️ Grammar & Spelling Review'}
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
                <p>{data.explanation || data.feedback || 'Reframed with strong action verbs while preserving factual accuracy.'}</p>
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

          {/* ── GRAMMAR type ── */}
          {type === 'grammar' && (
            <div className="grammar-review-list">
              {(!data.issues || data.issues.length === 0) ? (
                <div className="ai-feedback-box">
                  <strong>Looks clean!</strong>
                  <p>No spelling, punctuation, or grammar issues were detected across your summary, bullets, and projects.</p>
                </div>
              ) : (
                <>
                  <p className="muted small">
                    Found {data.issues.length} suggested fix{data.issues.length === 1 ? '' : 'es'}. Uncheck any you want to skip:
                  </p>
                  {data.issues.map((issue) => {
                    const checked = selectedGrammarIds.includes(issue.id);
                    return (
                      <label key={issue.id} className={`grammar-issue-card ${checked ? 'selected' : ''}`}>
                        <div className="grammar-issue-header">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleGrammarIssue(issue.id)}
                          />
                          <strong>{issue.label}</strong>
                          <span className="grammar-reason-pill">{issue.reason}</span>
                        </div>
                        <div className="diff-box compact">
                          <div className="original-text">{issue.original}</div>
                          <div className="improved-text">{issue.corrected}</div>
                        </div>
                      </label>
                    );
                  })}
                </>
              )}
              {data.method && (
                <div className="ai-feedback-box">
                  <span className="small text-accent">Engine: {data.method}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ─── FOOTER ─── */}
        <div className="modal-footer">
          <button className="button secondary" type="button" onClick={onClose}>
            {type === 'skills' || (type === 'grammar' && (!data.issues || data.issues.length === 0)) ? 'Done' : 'Cancel'}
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
                if (onApplyRewrite) onApplyRewrite();
                onClose();
              }}
            >
              Apply to Resume
            </button>
          )}

          {type === 'grammar' && data.issues?.length > 0 && (
            <button
              className="button primary"
              type="button"
              disabled={selectedGrammarIds.length === 0}
              onClick={() => {
                const chosen = data.issues.filter((i) => selectedGrammarIds.includes(i.id));
                if (onApplyGrammarFixes) onApplyGrammarFixes(chosen);
              }}
            >
              Apply {selectedGrammarIds.length} Fix{selectedGrammarIds.length === 1 ? '' : 'es'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
