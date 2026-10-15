import React from 'react';
import EditorSections from './EditorSections';
import ResumePreview from '../ResumePreview';

export default function StudioEditorView({
  draft,
  updateDraft,
  updateFormatting,
  addItem,
  updateItem,
  removeItem,
  addSkillTag,
  removeSkillTag,
  editorSection,
  setEditorSection,
  hasUnsavedChanges,
  saveResume,
  busy,
  downloadVisualPdf,
  isExportingPdf,
  downloadAtsText,
  onScanAts,
  previewRef,
  onBack,
  aiLoading,
  onAiGenerateSummary,
  onAiImproveBullet,
  onAiSuggestSkills,
}) {
  if (!draft) return null;

  return (
    <section className="workspace editor-workspace">
      {/* HEADER / ACTIONS BAR */}
      <div className="page-heading editor-heading">
        <div className="title-area">
          <button className="text-button back-button" type="button" onClick={onBack}>
            ← Back to Resumes
          </button>
          <input
            className="resume-title-input"
            aria-label="Resume Name"
            value={draft.name || ''}
            onChange={(e) => updateDraft('name', e.target.value)}
            placeholder="Resume Version Name"
          />
        </div>
        <div className="heading-actions">
          <button
            className={`button ${hasUnsavedChanges ? 'primary' : 'secondary'}`}
            type="button"
            onClick={saveResume}
            disabled={busy}
          >
            {busy ? 'Saving…' : hasUnsavedChanges ? '● Save Changes' : 'Saved'}
          </button>
          <button
            className="button secondary"
            type="button"
            onClick={downloadVisualPdf}
            disabled={isExportingPdf}
          >
            {isExportingPdf ? 'Exporting PDF…' : 'Download Visual PDF'}
          </button>
          <button
            className="button secondary"
            type="button"
            onClick={() => downloadAtsText(draft)}
          >
            Download ATS Text
          </button>
          <button
            className="button primary"
            type="button"
            onClick={onScanAts}
          >
            ✨ Scan with ATS
          </button>
        </div>
      </div>

      {/* TWO-COLUMN RESUME STUDIO WORKSPACE */}
      <div className="resume-workspace">
        {/* LEFT COLUMN: EDITOR FORM */}
        <EditorSections
          editorSection={editorSection}
          setEditorSection={setEditorSection}
          draft={draft}
          updateDraft={updateDraft}
          updateFormatting={updateFormatting}
          addItem={addItem}
          updateItem={updateItem}
          removeItem={removeItem}
          addSkillTag={addSkillTag}
          removeSkillTag={removeSkillTag}
          aiLoading={aiLoading}
          onAiGenerateSummary={onAiGenerateSummary}
          onAiImproveBullet={onAiImproveBullet}
          onAiSuggestSkills={onAiSuggestSkills}
        />

        {/* RIGHT COLUMN: LIVE RESUME PREVIEW */}
        <div className="preview-panel">
          <div className="preview-toolbar">
            <span className="preview-badge">Live A4 Document Preview</span>
            <span className="template-label">
              {(draft.templateId || 'modern').toUpperCase()} TEMPLATE
            </span>
          </div>
          <div className="preview-canvas-wrapper">
            <ResumePreview resume={draft} previewRef={previewRef} />
          </div>
        </div>
      </div>
    </section>
  );
}
