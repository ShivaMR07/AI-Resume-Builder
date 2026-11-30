import React, { useState, useEffect } from 'react';
import { SAMPLE_JOB_DESCRIPTIONS } from '../../constants/sampleJobs';

export default function AtsScannerView({
  resumes,
  draft,
  setDraft,
  onSelectResume,
  emptyResume,
  jdText,
  setJdText,
  atsAnalysis,
  aiLoading,
  onRunAtsAudit,
  onAddSkill,
  onAddSkills,
}) {
  const [selectedKeywords, setSelectedKeywords] = useState([]);

  useEffect(() => {
    setSelectedKeywords([]);
  }, [atsAnalysis]);

  const missingPool = [
    ...new Set([
      ...(atsAnalysis?.missingSkills || []),
      ...(atsAnalysis?.missingKeywords || []),
    ]),
  ].slice(0, 14);

  const toggleKeyword = (kw) => {
    setSelectedKeywords((prev) =>
      prev.includes(kw) ? prev.filter((item) => item !== kw) : [...prev, kw]
    );
  };
  return (
    <section className="workspace ats-scanner-workspace">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ATS COMPLIANCE &amp; INTELLIGENCE</p>
          <h1>ATS Job Description Matcher</h1>
          <p className="muted">
            Compare your resume against any target Job Description. Get an explainable match score, keyword breakdown, and 1-click optimization recommendations.
          </p>
        </div>
      </div>

      <div className="ats-grid">
        {/* INPUT PANEL */}
        <div className="panel ats-input-panel">
          <label>
            Resume to Audit:
            <select
              value={draft?.id || ''}
              onChange={(e) => {
                if (e.target.value === draft?.id) return;
                const selected = resumes.find((r) => r.id === e.target.value);
                if (!selected) return;
                if (onSelectResume) {
                  onSelectResume(selected);
                } else {
                  setDraft({ ...emptyResume, ...selected });
                }
              }}
            >
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name || 'Untitled'} ({r.title || 'No Title'})
                </option>
              ))}
            </select>
          </label>

          <div className="sample-jd-buttons">
            <span className="small muted">Load Sample JD:</span>
            <button
              className="button quiet small-btn"
              type="button"
              onClick={() => setJdText(SAMPLE_JOB_DESCRIPTIONS.fullstack)}
            >
              Full Stack Engineer
            </button>
            <button
              className="button quiet small-btn"
              type="button"
              onClick={() => setJdText(SAMPLE_JOB_DESCRIPTIONS.product)}
            >
              Lead Product Manager
            </button>
          </div>

          <label>
            Job Description Text:
            <textarea
              rows="12"
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              placeholder="Paste the target job description requirements here..."
            />
          </label>

          <button
            className="button primary full-width"
            type="button"
            disabled={aiLoading === 'ats-scan' || !draft}
            onClick={() => onRunAtsAudit(draft, jdText)}
          >
            {aiLoading === 'ats-scan' ? 'Analyzing ATS Algorithms…' : '🚀 Run Full ATS Audit'}
          </button>
        </div>

        {/* RESULTS PANEL */}
        <div className="panel ats-results-panel">
          {atsAnalysis ? (
            <div className="ats-results-content">
              <div className="score-hero">
                <div
                  className={`score-ring ring-${
                    atsAnalysis.overallScore >= 80
                      ? 'green'
                      : atsAnalysis.overallScore >= 60
                      ? 'amber'
                      : 'red'
                  }`}
                >
                  <span className="score-number">{atsAnalysis.overallScore}</span>
                  <span className="score-denom">/ 100</span>
                </div>
                <div className="score-summary">
                  <h2>{atsAnalysis.rating} Match</h2>
                  <p className="muted">
                    Evaluated across 5 weighted ATS criteria: Keyword Match, Skills Coverage, Experience Relevance, Formatting Compliance, and Measurable Metric Density.
                  </p>
                  <span className="small text-accent">Engine: {atsAnalysis.method}</span>
                </div>
              </div>

              <div className="breakdown-bars">
                {[
                  ['Keywords Match (35%)', atsAnalysis.breakdown?.keywordScore || 0],
                  ['Skills Coverage (25%)', atsAnalysis.breakdown?.skillScore || 0],
                  ['Experience Depth (20%)', atsAnalysis.breakdown?.experienceScore || 0],
                  ['Format & Sections (10%)', atsAnalysis.breakdown?.formatScore || 0],
                  ['Measurable Metrics (10%)', atsAnalysis.breakdown?.metricScore || 0],
                ].map(([label, score]) => (
                  <div className="breakdown-bar-item" key={label}>
                    <div className="bar-labels">
                      <span>{label}</span>
                      <strong>{score}%</strong>
                    </div>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{
                          width: `${score}%`,
                          backgroundColor:
                            score >= 75 ? '#22c55e' : score >= 50 ? '#f59e0b' : '#ef4444',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* MISSING & MATCHED KEYWORDS */}
              <div className="keywords-section">
                <div className="field-row" style={{ alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <h4>Missing Keywords &amp; Competencies:</h4>
                  {missingPool.length > 0 && (
                    <button
                      type="button"
                      className="button primary compact"
                      disabled={selectedKeywords.length === 0}
                      onClick={() => {
                        if (onAddSkills) {
                          onAddSkills(selectedKeywords);
                        } else {
                          selectedKeywords.forEach((kw) => onAddSkill(kw));
                        }
                        setSelectedKeywords([]);
                      }}
                    >
                      + Add Selected ({selectedKeywords.length})
                    </button>
                  )}
                </div>
                {missingPool.length > 0 ? (
                  <div className="keywords-badge-group">
                    {missingPool.map((kw) => {
                      const isChecked = selectedKeywords.includes(kw);
                      return (
                        <label
                          key={kw}
                          className={`kw-chip missing kw-check-chip ${isChecked ? 'checked' : ''}`}
                          title="Tick keywords you have, then click Add Selected"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleKeyword(kw)}
                          />
                          <span>{kw}</span>
                        </label>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-success">No critical keyword gaps identified.</p>
                )}

                <h4>Verified Matched Keywords:</h4>
                <div className="keywords-badge-group">
                  {[
                    ...new Set([
                      ...(atsAnalysis.matchedSkills || []),
                      ...(atsAnalysis.matchedKeywords || []),
                    ]),
                  ]
                    .slice(0, 15)
                    .map((kw) => (
                      <span key={kw} className="kw-chip matched">
                        ✓ {kw}
                      </span>
                    ))}
                </div>
              </div>

              {/* RECOMMENDATIONS */}
              {atsAnalysis.recommendations?.length > 0 && (
                <div className="recommendations-box">
                  <h4>Actionable Recommendations:</h4>
                  <ul>
                    {atsAnalysis.recommendations.map((rec, rIdx) => (
                      <li key={rIdx}>
                        <strong>
                          [{rec.category} - {rec.priority}]:
                        </strong>{' '}
                        {rec.text}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="ats-placeholder">
              <div className="placeholder-icon">🎯</div>
              <h3>Ready for ATS Audit</h3>
              <p className="muted">
                Paste a job description on the left and click{' '}
                <strong>"Run Full ATS Audit"</strong> to compute real-time keyword coverage, match percentage, and gap analysis.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
