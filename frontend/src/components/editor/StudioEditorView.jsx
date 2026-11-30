import React, { useState } from 'react';
import EditorSections from './EditorSections';
import ResumePreview from '../ResumePreview';
import { TEMPLATES } from '../../constants/templates';
import { exportJsonBackup } from '../../services/exportService';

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
  duplicateCustomSection,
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

  // Actions
  onDuplicateResume,
  onApplyTemplate,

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
  onAiGrammarCheck,

  // Inline editing
  isInlineEditing,
  toggleInlineEditing,
  onInlineUpdate,
}) {
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [previewZoom, setPreviewZoom] = useState(0.75);
  const [mobilePane, setMobilePane] = useState('edit'); // 'edit' | 'preview'

  if (!draft) return null;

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
              title="Redo (Ctrl+Y / Ctrl+Shift+Z)"
            >
              ↪
            </button>
          </div>

          {/* Quick Template Switcher */}
          <select
            className="template-switcher-select"
            aria-label="Switch Template"
            value={draft.templateId || 'modern'}
            onChange={(e) => {
              const tId = e.target.value;
              if (onApplyTemplate) {
                onApplyTemplate(tId);
              } else {
                updateDraft('templateId', tId);
              }
            }}
            title="Switch Resume Template"
          >
            {TEMPLATES.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                🎨 {tpl.name}
              </option>
            ))}
          </select>
        </div>

        <div className="editor-topbar-right">
          {/* Edit on page toggle */}
          <button
            className={`button secondary compact ${isInlineEditing ? 'active-toggle' : ''}`}
            type="button"
            onClick={toggleInlineEditing}
            title={isInlineEditing ? 'Disable editing directly on page' : 'Edit text directly on the A4 preview'}
          >
            {isInlineEditing ? '✏️ Editing on Page' : '✏️ Edit on Page'}
          </button>

          {/* Duplicate */}
          {onDuplicateResume && (
            <button
              className="button secondary compact"
              type="button"
              onClick={() => onDuplicateResume(draft)}
              disabled={busy}
              title="Duplicate this resume"
            >
              ⧉ Duplicate
            </button>
          )}

          {/* ATS Scan */}
          <button
            className="button secondary compact"
            type="button"
            onClick={onScanAts}
          >
            ✨ ATS Scan
          </button>

          {/* Download Dropdown */}
          <div className="export-dropdown-wrapper">
            <button
              className="button secondary compact"
              type="button"
              onClick={() => setExportMenuOpen((v) => !v)}
            >
              ⬇ Download ▾
            </button>
            {exportMenuOpen && (
              <div className="export-dropdown-menu" onClick={() => setExportMenuOpen(false)}>
                <button
                  className="export-menu-item"
                  type="button"
                  onClick={() => window.print()}
                >
                  📄 PDF — Text, ATS-Safe
                </button>
                <button
                  className="export-menu-item"
                  type="button"
                  onClick={downloadVisualPdf}
                  disabled={isExportingPdf}
                >
                  🖼️ {isExportingPdf ? 'Exporting Image PDF…' : 'PDF — Exact Image'}
                </button>
                <button
                  className="export-menu-item"
                  type="button"
                  onClick={() => downloadDocx && downloadDocx()}
                >
                  📝 Word (.docx)
                </button>
                <button
                  className="export-menu-item"
                  type="button"
                  onClick={() => downloadAtsText(draft)}
                >
                  📋 Plain Text (ATS .txt)
                </button>
                <button
                  className="export-menu-item"
                  type="button"
                  onClick={() => exportJsonBackup(draft)}
                >
                  💾 JSON Backup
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
            title="Save (Ctrl+S)"
          >
            {busy ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>

      {/* ─── MOBILE EDIT / PREVIEW SWITCHER ─── */}
      <div className="mobile-pane-switcher">
        <button
          type="button"
          className={`mobile-pane-btn ${mobilePane === 'edit' ? 'active' : ''}`}
          onClick={() => setMobilePane('edit')}
        >
          ✏️ Edit Content
        </button>
        <button
          type="button"
          className={`mobile-pane-btn ${mobilePane === 'preview' ? 'active' : ''}`}
          onClick={() => setMobilePane('preview')}
        >
          📄 Live Preview
        </button>
      </div>

      {/* ─── TWO-COLUMN WORKSPACE ─── */}
      <div className={`resume-workspace mobile-pane-${mobilePane}`}>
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
          onDuplicateCustomSection={duplicateCustomSection}
          addCustomItem={addCustomItem}
          updateCustomItem={updateCustomItem}
          removeCustomItem={removeCustomItem}
          aiLoading={aiLoading}
          onAiGenerateSummary={onAiGenerateSummary}
          onAiImproveBullet={onAiImproveBullet}
          onAiSuggestSkills={onAiSuggestSkills}
          onAiRewrite={onAiRewrite}
          onAiGrammarCheck={onAiGrammarCheck}
        />

        {/* RIGHT COLUMN: LIVE A4 PREVIEW */}
        <div className="preview-panel">
          <div className="preview-toolbar">
            <div className="preview-toolbar-left">
              <span className="preview-badge">📄 A4 Preview (210mm)</span>
              <span className="template-label">{templateName}</span>
            </div>
            <div className="preview-toolbar-right">
              {isInlineEditing && (
                <span className="inline-edit-hint">Click any text on page to edit</span>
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

          <div className="preview-canvas-wrapper">
            <div
              className="preview-scaler a4-page-container"
              style={{ zoom: previewZoom }}
            >
              <div className="a4-page-break-guide" aria-hidden="true" title="Page 1 boundary (297mm)" />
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
