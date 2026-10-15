import React from 'react';

/**
 * Renders a crisp, miniaturized visual representation of a template's layout architecture.
 */
export default function TemplateThumbnail({ template }) {
  const accent = template.accent || '#6366f1';
  const layout = template.layout || 'single-column';
  const category = template.category || 'Modern';

  // 1. Sidebar Left Layout (e.g., modern)
  if (layout === 'sidebar-left') {
    return (
      <div className="thumb-canvas thumb-sidebar-left">
        <div className="thumb-side" style={{ borderRightColor: `${accent}33`, backgroundColor: `${accent}12` }}>
          <div className="thumb-avatar" style={{ backgroundColor: accent }} />
          <div className="thumb-line short" style={{ backgroundColor: accent }} />
          <div className="thumb-line xshort" />
          <div className="thumb-divider" />
          <div className="thumb-line xshort" style={{ backgroundColor: accent }} />
          <div className="thumb-line short" />
          <div className="thumb-line xshort" />
          <div className="thumb-divider" />
          <div className="thumb-badge-group">
            <span className="thumb-pill" style={{ backgroundColor: `${accent}25` }} />
            <span className="thumb-pill" style={{ backgroundColor: `${accent}25` }} />
          </div>
        </div>
        <div className="thumb-body">
          <div className="thumb-line mid" style={{ backgroundColor: accent }} />
          <div className="thumb-line long" />
          <div className="thumb-line long" />
          <div className="thumb-space" />
          <div className="thumb-line mid" style={{ backgroundColor: accent }} />
          <div className="thumb-line long" />
          <div className="thumb-line long" />
          <div className="thumb-line short" />
        </div>
      </div>
    );
  }

  // 2. Banner Header Layout (e.g., executive, modern-split)
  if (layout === 'banner-header' || layout === 'split-hero') {
    return (
      <div className="thumb-canvas thumb-banner">
        <div className="thumb-hero-bar" style={{ backgroundColor: accent }}>
          <div className="thumb-line mid light" />
          <div className="thumb-line short light op" />
        </div>
        <div className="thumb-split-cols">
          <div className="thumb-col-60">
            <div className="thumb-line mid" style={{ backgroundColor: accent }} />
            <div className="thumb-line long" />
            <div className="thumb-line long" />
            <div className="thumb-line short" />
            <div className="thumb-space" />
            <div className="thumb-line mid" style={{ backgroundColor: accent }} />
            <div className="thumb-line long" />
          </div>
          <div className="thumb-col-40">
            <div className="thumb-line short" style={{ backgroundColor: accent }} />
            <div className="thumb-line mid" />
            <div className="thumb-line mid" />
            <div className="thumb-space" />
            <div className="thumb-line short" style={{ backgroundColor: accent }} />
            <div className="thumb-line mid" />
          </div>
        </div>
      </div>
    );
  }

  // 3. Technical Monospace Layout (e.g., tech, tech-matrix, tech-data)
  if (category === 'Technical' || layout.startsWith('tech')) {
    return (
      <div className="thumb-canvas thumb-tech">
        <div className="thumb-terminal-bar" style={{ backgroundColor: '#090d16', borderBottom: `2px solid ${accent}` }}>
          <span className="thumb-dot red" />
          <span className="thumb-dot yellow" />
          <span className="thumb-dot green" />
          <span className="thumb-term-prompt" style={{ color: accent }}>&gt;_</span>
        </div>
        <div className="thumb-body-padded">
          <div className="thumb-line mid" style={{ backgroundColor: accent }} />
          <div className="thumb-badge-group">
            <span className="thumb-pill" style={{ backgroundColor: `${accent}30`, borderColor: accent }} />
            <span className="thumb-pill" style={{ backgroundColor: `${accent}30`, borderColor: accent }} />
            <span className="thumb-pill" style={{ backgroundColor: `${accent}30`, borderColor: accent }} />
          </div>
          <div className="thumb-line long" />
          <div className="thumb-line long" />
          <div className="thumb-line short" />
          <div className="thumb-space" />
          <div className="thumb-line mid" style={{ backgroundColor: accent }} />
          <div className="thumb-line long" />
        </div>
      </div>
    );
  }

  // 4. Fresher Education/Projects First (fresher-entry, fresher-intern)
  if (category === 'Fresher') {
    return (
      <div className="thumb-canvas thumb-fresher">
        <div className="thumb-header-center">
          <div className="thumb-line mid centered" style={{ backgroundColor: accent }} />
          <div className="thumb-line xshort centered" />
        </div>
        <div className="thumb-highlight-card" style={{ backgroundColor: `${accent}15`, borderColor: `${accent}40` }}>
          <div className="thumb-line short" style={{ backgroundColor: accent }} />
          <div className="thumb-line long" />
        </div>
        <div className="thumb-body-padded">
          <div className="thumb-line mid" style={{ backgroundColor: accent }} />
          <div className="thumb-line long" />
          <div className="thumb-line long" />
          <div className="thumb-line short" />
        </div>
      </div>
    );
  }

  // 5. Academic CV (academic-cv, academic-fellow)
  if (category === 'Academic') {
    return (
      <div className="thumb-canvas thumb-academic">
        <div className="thumb-header-formal">
          <div className="thumb-line mid centered" style={{ backgroundColor: accent }} />
          <div className="thumb-divider-formal" style={{ borderColor: accent }} />
        </div>
        <div className="thumb-body-padded">
          <div className="thumb-line short" style={{ backgroundColor: accent }} />
          <div className="thumb-line long" />
          <div className="thumb-line long" />
          <div className="thumb-space" />
          <div className="thumb-line short" style={{ backgroundColor: accent }} />
          <div className="thumb-line long" />
          <div className="thumb-line long" />
        </div>
      </div>
    );
  }

  // 6. Creative Layouts (creative-bold, creative-studio)
  if (category === 'Creative') {
    return (
      <div className="thumb-canvas thumb-creative" style={{ borderTop: `3px solid ${accent}` }}>
        <div className="thumb-creative-hero">
          <div className="thumb-line mid" style={{ backgroundColor: accent }} />
          <span className="thumb-pill" style={{ backgroundColor: accent, color: '#fff' }} />
        </div>
        <div className="thumb-grid-2">
          <div className="thumb-card-mini" style={{ borderColor: `${accent}40` }}>
            <div className="thumb-line short" style={{ backgroundColor: accent }} />
            <div className="thumb-line long" />
          </div>
          <div className="thumb-card-mini" style={{ borderColor: `${accent}40` }}>
            <div className="thumb-line short" style={{ backgroundColor: accent }} />
            <div className="thumb-line long" />
          </div>
        </div>
        <div className="thumb-body-padded">
          <div className="thumb-line long" />
          <div className="thumb-line mid" />
        </div>
      </div>
    );
  }

  // 7. Swiss Grid / Chic Minimal (minimal-swiss, minimal-chic, editorial)
  if (layout === 'swiss-grid' || layout === 'chic-mono' || layout === 'editorial') {
    return (
      <div className="thumb-canvas thumb-swiss">
        <div className="thumb-header-minimal">
          <div className="thumb-line mid" style={{ backgroundColor: accent }} />
          <div className="thumb-line xshort" />
        </div>
        <div className="thumb-swiss-grid">
          <div className="thumb-swiss-label">
            <div className="thumb-line xshort" style={{ backgroundColor: accent }} />
          </div>
          <div className="thumb-swiss-content">
            <div className="thumb-line long" />
            <div className="thumb-line long" />
            <div className="thumb-line short" />
          </div>
        </div>
        <div className="thumb-swiss-grid">
          <div className="thumb-swiss-label">
            <div className="thumb-line xshort" style={{ backgroundColor: accent }} />
          </div>
          <div className="thumb-swiss-content">
            <div className="thumb-line long" />
            <div className="thumb-line mid" />
          </div>
        </div>
      </div>
    );
  }

  // 8. Default Clean ATS Single Column (ats-classic, ats-compact, ats-modern, classic)
  return (
    <div className="thumb-canvas thumb-single-column">
      <div className="thumb-header-clean">
        <div className="thumb-line mid centered" style={{ backgroundColor: accent }} />
        <div className="thumb-line short centered" />
        <div className="thumb-divider" style={{ borderColor: `${accent}50` }} />
      </div>
      <div className="thumb-body-padded">
        <div className="thumb-line short" style={{ backgroundColor: accent }} />
        <div className="thumb-line long" />
        <div className="thumb-line long" />
        <div className="thumb-line mid" />
        <div className="thumb-space" />
        <div className="thumb-line short" style={{ backgroundColor: accent }} />
        <div className="thumb-line long" />
        <div className="thumb-line long" />
      </div>
    </div>
  );
}
