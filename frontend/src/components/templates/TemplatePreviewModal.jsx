import React, { useState, useEffect } from 'react';
import ResumePreview from '../ResumePreview';
import { STARTER_PRESETS } from '../../constants/starterPresets';
import { TEMPLATES } from '../../constants/templates';

export default function TemplatePreviewModal({
  isOpen,
  onClose,
  initialTemplate,
  draft,
  onCreate,
  onApply,
}) {
  const [activeTemplate, setActiveTemplate] = useState(initialTemplate || TEMPLATES[0]);
  const [useDraftContent, setUseDraftContent] = useState(Boolean(draft?.fullName));
  const [selectedAccent, setSelectedAccent] = useState(initialTemplate?.accent || '#6366f1');

  useEffect(() => {
    if (initialTemplate) {
      setActiveTemplate(initialTemplate);
      setSelectedAccent(initialTemplate.accent || '#6366f1');
    }
  }, [initialTemplate]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !activeTemplate) return null;

  // Determine resume data for live preview
  const baseContent = useDraftContent && draft?.fullName ? draft : STARTER_PRESETS.software;
  const previewResume = {
    ...baseContent,
    templateId: activeTemplate.id,
    formatting: {
      ...(baseContent.formatting || {}),
      accentColor: selectedAccent,
      fontFamily: activeTemplate.font || baseContent.formatting?.fontFamily || 'Inter',
    },
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card template-preview-modal-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Header Strip */}
        <div className="modal-header template-modal-header">
          <div className="modal-header-left">
            <span className="badge-tag" style={{ borderColor: `${selectedAccent}40` }}>
              {activeTemplate.category}
            </span>
            <h2>{activeTemplate.name}</h2>
            <span className="template-modal-tag">{activeTemplate.tag}</span>
          </div>

          <button
            type="button"
            className="icon-button modal-close-btn"
            onClick={onClose}
            aria-label="Close Preview"
          >
            ✕
          </button>
        </div>

        {/* Toolbar: Accent Color & Content Toggle */}
        <div className="template-modal-toolbar">
          <div className="toolbar-left">
            <span className="toolbar-label">Accent Color:</span>
            <div className="color-palette-row">
              {[
                activeTemplate.accent,
                '#6366f1',
                '#2563eb',
                '#0891b2',
                '#0f766e',
                '#059669',
                '#ea580c',
                '#db2777',
                '#7c3aed',
                '#0f172a',
              ]
                .filter(Boolean)
                .filter((v, i, a) => a.indexOf(v) === i)
                .map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`color-swatch sm ${selectedAccent === color ? 'active' : ''}`}
                    style={{ backgroundColor: color }}
                    onClick={() => setSelectedAccent(color)}
                    aria-label={`Select accent ${color}`}
                  />
                ))}
            </div>
          </div>

          <div className="toolbar-right">
            {draft?.fullName && (
              <div className="content-toggle-group">
                <button
                  type="button"
                  className={`content-toggle-btn ${useDraftContent ? 'active' : ''}`}
                  onClick={() => setUseDraftContent(true)}
                >
                  My Resume Draft
                </button>
                <button
                  type="button"
                  className={`content-toggle-btn ${!useDraftContent ? 'active' : ''}`}
                  onClick={() => setUseDraftContent(false)}
                >
                  Sample Content
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Live Preview Paper Container */}
        <div className="template-modal-preview-viewport">
          <div className="modal-paper-wrapper">
            <ResumePreview resume={previewResume} />
          </div>
        </div>

        {/* Modal Actions Footer */}
        <div className="modal-actions template-modal-footer">
          <div className="template-modal-footer-left">
            <p className="template-modal-desc">
              {activeTemplate.description}
            </p>
          </div>

          <div className="template-modal-footer-right">
            <button
              type="button"
              className="button secondary"
              onClick={onClose}
            >
              Cancel
            </button>

            {draft && (
              <button
                type="button"
                className="button secondary"
                onClick={() => {
                  onApply(activeTemplate.id);
                  onClose();
                }}
              >
                Apply to Current Draft
              </button>
            )}

            <button
              type="button"
              className="button primary"
              onClick={() => {
                onCreate(activeTemplate.id);
                onClose();
              }}
            >
              Select &amp; Create with Template
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
