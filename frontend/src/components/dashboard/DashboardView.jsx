import React, { useState } from 'react';
import ResumeCard from './ResumeCard';
import ResumeUploader from './ResumeUploader';
import ConfirmDeleteModal from '../modals/ConfirmDeleteModal';

export default function DashboardView({
  resumes,
  onCreateResume,
  onUploadResume,
  onOpenEditor,
  onDuplicateResume,
  onDeleteResume,
  onExportText,
  busy,
}) {
  const [resumeToDelete, setResumeToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const handleRequestDelete = (resume) => {
    setDeleteError('');
    setResumeToDelete(resume);
  };

  const handleConfirmDelete = async () => {
    if (!resumeToDelete) return;
    setIsDeleting(true);
    setDeleteError('');
    try {
      await onDeleteResume(resumeToDelete);
      setResumeToDelete(null);
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete resume.');
    } finally {
      setIsDeleting(false);
    }
  };

  const totalResumes = resumes.length;
  const scoredResumes = resumes.filter((r) => typeof r.atsScore?.overallScore === 'number');
  const avgScore = scoredResumes.length > 0
    ? Math.round(
        scoredResumes.reduce((acc, r) => acc + r.atsScore.overallScore, 0) / scoredResumes.length,
      )
    : null;

  return (
    <section className="dashboard-view">
      {/* SaaS Metric Summary Header */}
      <div className="dashboard-hero">
        <div className="dashboard-hero-content">
          <h2>Your Resume Studio</h2>
          <p>
            Create, optimize with grounded AI STAR bullets, and test your resumes against real job requisitions.
          </p>
        </div>

        <div className="dashboard-metrics-strip">
          <div className="dashboard-metric-item">
            <span className="metric-val">{totalResumes}</span>
            <span className="metric-title">Total Resumes</span>
          </div>
          <div className="dashboard-metric-item">
            <span className="metric-val">{avgScore !== null ? `${avgScore}%` : '—'}</span>
            <span className="metric-title">Avg. ATS Score</span>
          </div>
          <div className="dashboard-metric-item">
            <button
              className="button primary create-new-btn"
              type="button"
              disabled={busy}
              onClick={() => onCreateResume('blank')}
            >
              <span className="plus-icon">+</span>
              <span>New Resume</span>
            </button>
          </div>
        </div>
      </div>

      {/* Upload Existing Resume (PDF / DOCX) */}
      {onUploadResume && (
        <ResumeUploader onUpload={onUploadResume} busy={busy} />
      )}

      {/* Starter Presets Section */}
      <div className="presets-banner">
        <div className="presets-header">
          <div>
            <h3>Quick Start with High-Impact Presets</h3>
            <p className="presets-sub">
              Pre-populated with verified STAR achievement bullets and industry keywords.
            </p>
          </div>
        </div>

        <div className="presets-grid">
          <div className="preset-card">
            <div className="preset-card-header">
              <span className="preset-tag tech">Engineering</span>
              <h4>Senior Full Stack Engineer</h4>
            </div>
            <p className="preset-desc">
              Node.js, React, Redis, PostgreSQL, AWS, and system design architecture.
            </p>
            <button
              className="button secondary preset-btn"
              type="button"
              disabled={busy}
              onClick={() => onCreateResume('software')}
            >
              Use Software Template
            </button>
          </div>

          <div className="preset-card">
            <div className="preset-card-header">
              <span className="preset-tag product">Product</span>
              <h4>Lead Product Manager</h4>
            </div>
            <p className="preset-desc">
              Customer discovery, B2B SaaS GTM, $18M+ ARR roadmaps, and agile execution.
            </p>
            <button
              className="button secondary preset-btn"
              type="button"
              disabled={busy}
              onClick={() => onCreateResume('product')}
            >
              Use Product Template
            </button>
          </div>
        </div>
      </div>

      {/* Resumes Collection */}
      <div className="resumes-section">
        <div className="resumes-section-header">
          <h3>Your Saved Resumes ({totalResumes})</h3>
        </div>

        {totalResumes === 0 ? (
          <div className="empty-resumes-state">
            <div className="empty-icon">📄</div>
            <h4>No resumes created yet</h4>
            <p>
              Get started by selecting one of our industry presets above or create a clean custom resume from scratch.
            </p>
            <button
              className="button primary"
              type="button"
              disabled={busy}
              onClick={() => onCreateResume('software')}
            >
              Load Recommended Starter Resume
            </button>
          </div>
        ) : (
          <div className="resumes-grid">
            {resumes.map((resume) => (
              <ResumeCard
                key={resume.id || resume._id}
                resume={resume}
                onOpen={onOpenEditor}
                onDuplicate={onDuplicateResume}
                onDelete={handleRequestDelete}
                onExportText={onExportText}
                busy={busy || isDeleting}
              />
            ))}
          </div>
        )}
      </div>

      {/* Confirmation Modal for Resume Deletion */}
      <ConfirmDeleteModal
        isOpen={Boolean(resumeToDelete)}
        itemName={resumeToDelete?.name || 'Untitled Resume'}
        onConfirm={handleConfirmDelete}
        onCancel={() => !isDeleting && setResumeToDelete(null)}
        isDeleting={isDeleting}
        error={deleteError}
      />
    </section>
  );
}
