import React, { useState } from 'react';
import EditorSections from './EditorSections';
import ResumePreview from '../ResumePreview';

export default function StudioEditorView({
  // Core data
  draft,
  updateDraft,
  updateFormatting,

  // Item CRUD
  addItem,
  updateItem,
  removeItem,
  duplicateItem,
  moveItem,

  // Bullet management
  addBullet,
  updateBullet,
  removeBullet,
  moveBullet,

  // Skill tags
  addSkillTag,
  removeSkillTag,

  // Section management
  reorderSections,
  updateSectionTitle,
  toggleSectionVisibility,

  // Custom sections
  addCustomSection,
  updateCustomSection,
  removeCustomSection,
  addCustomItem,
  updateCustomItem,
  removeCustomItem,

  // Editor navigation
  editorSection,
  setEditorSection,

  // Save state
  hasUnsavedChanges,
  saveResume,
  busy,
  saveStatus,
  lastSavedTime,

  // Undo / redo
  undo,
  redo,
  canUndo,
  canRedo,

  // Exports
  downloadVisualPdf,
  isExportingPdf,
  downloadAtsText,
  downloadDocx,

  // ATS scan
  onScanAts,

  // Preview ref
  previewRef,

  // Navigation
  onBack,

  // AI features
  aiLoading,
  onAiGenerateSummary,
  onAiImproveBullet,
  onAiSuggestSkills,
  onAiRewrite,

  // Inline editing
  isInlineEditing,
  toggleInlineEditing,
  onInlineUpdate,
}) {
  if (!draft) return null;

  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [previewZoom, setPreviewZoom] = useState(0.75);

  const templateName = (draft.templateId || 'modern').replace(/-/g, ' ').toUpperCase();

  const saveStatusLabel = (() => {
    if (saveStatus === 'saving') return '● Saving…';
    if (saveStatus === 'unsaved' || hasUnsavedChanges) return '● Unsaved';
    return '✓ Saved';
  })();

  const saveStatusClass = (() => {
    if (saveStatus === 'saving') return 'save-status saving';
    if (saveStatus === 'unsaved' || hasUnsavedChanges) return 'save-status unsaved';
    return 'save-status saved';
  })();

  const lastSavedLabel = lastSavedTime
    ? `Last saved ${new Date(lastSavedTime).toLocaleTimeString()}`
    : '';

  const zoomOptions = [
    { label: '50%', value: 0.5 },
    { label: '75%', value: 0.75 },
    { label: '90%', value: 0.9 },
    { label: '100%', value: 1 },
  ];

  return (
    <section className="workspace editor-workspace">
      {/* ─── EDITOR HEADER / TOOLBAR ─── */}
      <div className="editor-topbar">
        <div className="editor-topbar-left">
          <button
            className="text-button back-button"
            type="button"
            onClick={onBack}
            title="Back to Dashboard"
          >
            ← Back
          </button>

          <input
            className="resume-title-input"
            aria-label="Resume Name"
            value={draft.name || ''}
            onChange={(e) => updateDraft('name', e.target.value)}
            placeholder="Untitled Resume"
          />

          {/* Save status indicator */}
          <span className={saveStatusClass} title={lastSavedLabel}>
            {saveStatusLabel}
          </span>
        </div>

        <div className="editor-topbar-center">
          {/* Undo / Redo */}
          <div className="undo-redo-group">
            <button
              className="icon-btn"
              type="button"
              onClick={undo}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
            >
              ↩
            </button>
            <button
              className="icon-btn"
              type="button"
              onClick={redo}
              disabled={!canRedo}
              title="Redo (Ctrl+Y)"
            >
              ↪
            </button>
          </div>
        </div>

        <div className="editor-topbar-right">
          {/* Inline edit toggle */}
          <button
            className={`button secondary compact ${isInlineEditing ? 'active-toggle' : ''}`}
            type="button"
            onClick={toggleInlineEditing}
            title={isInlineEditing ? 'Disable inline editing' : 'Click on preview to edit'}
          >
            {isInlineEditing ? '✏️ Inline On' : '✏️ Inline Edit'}
          </button>

          {/* ATS Scan */}
          <button
            className="button secondary compact"
            type="button"
            onClick={onScanAts}
          >
            ✨ ATS Scan
          </button>

          {/* Export dropdown */}
          <div className="export-dropdown-wrapper">
            <button
              className="button secondary compact"
              type="button"
              onClick={() => setExportMenuOpen((v) => !v)}
            >
              ⬇ Export ▾
            </button>
            {exportMenuOpen && (
              <div className="export-dropdown-menu" onClick={() => setExportMenuOpen(false)}>
                <button
                  className="export-menu-item"
                  type="button"
                  onClick={downloadVisualPdf}
                  disabled={isExportingPdf}
                >
                  📄 {isExportingPdf ? 'Exporting…' : 'Download PDF'}
                </button>
                <button
                  className="export-menu-item"
                  type="button"
                  onClick={() => downloadDocx && downloadDocx()}
                >
                  📝 Download Word (.docx)
                </button>
                <button
                  className="export-menu-item"
                  type="button"
                  onClick={() => downloadAtsText(draft)}
                >
                  📋 Download ATS Text
                </button>
                <button
                  className="export-menu-item"
                  type="button"
                  onClick={() => window.print()}
                >
                  🖨️ Print
                </button>
              </div>
            )}
          </div>

          {/* Manual Save */}
          <button
            className={`button ${hasUnsavedChanges ? 'primary' : 'secondary'} compact`}
            type="button"
            onClick={saveResume}
            disabled={busy}
          >
            {busy ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>

      {/* ─── TWO-COLUMN WORKSPACE ─── */}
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
          duplicateItem={duplicateItem}
          moveItem={moveItem}
          addBullet={addBullet}
          updateBullet={updateBullet}
          removeBullet={removeBullet}
          moveBullet={moveBullet}
          addSkillTag={addSkillTag}
          removeSkillTag={removeSkillTag}
          reorderSections={reorderSections}
          updateSectionTitle={updateSectionTitle}
          toggleSectionVisibility={toggleSectionVisibility}
          addCustomSection={addCustomSection}
          updateCustomSection={updateCustomSection}
          removeCustomSection={removeCustomSection}
          addCustomItem={addCustomItem}
          updateCustomItem={updateCustomItem}
          removeCustomItem={removeCustomItem}
          aiLoading={aiLoading}
          onAiGenerateSummary={onAiGenerateSummary}
          onAiImproveBullet={onAiImproveBullet}
          onAiSuggestSkills={onAiSuggestSkills}
          onAiRewrite={onAiRewrite}
        />

        {/* RIGHT COLUMN: LIVE PREVIEW */}
        <div className="preview-panel">
          <div className="preview-toolbar">
            <div className="preview-toolbar-left">
              <span className="preview-badge">📄 Live Preview</span>
              <span className="template-label">{templateName}</span>
            </div>
            <div className="preview-toolbar-right">
              {isInlineEditing && (
                <span className="inline-edit-hint">Click text on resume to edit</span>
              )}
              <select
                className="zoom-select"
                value={previewZoom}
                onChange={(e) => setPreviewZoom(Number(e.target.value))}
                aria-label="Preview zoom"
              >
                {zoomOptions.map((z) => (
                  <option key={z.value} value={z.value}>
                    {z.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="preview-canvas-wrapper" style={{ '--preview-zoom': previewZoom }}>
            <div className="preview-scaler" style={{ transform: `scale(${previewZoom})`, transformOrigin: 'top center' }}>
              <ResumePreview
                resume={draft}
                previewRef={previewRef}
                isInlineEditing={isInlineEditing}
                onInlineUpdate={onInlineUpdate}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Click-outside handler for export menu */}
      {exportMenuOpen && (
        <div
          className="export-menu-backdrop"
          onClick={() => setExportMenuOpen(false)}
        />
      )}
    </section>
  );
}
