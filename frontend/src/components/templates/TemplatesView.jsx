import React, { useState, useMemo } from 'react';
import { TEMPLATES, TEMPLATE_CATEGORIES } from '../../constants/templates';
import TemplateCard from './TemplateCard';
import TemplatePreviewModal from './TemplatePreviewModal';

export default function TemplatesView({
  onCreateWithTemplate,
  onApplyTemplateToDraft,
  draft,
}) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Compute category counts
  const categoryCounts = useMemo(() => {
    const counts = { All: TEMPLATES.length };
    TEMPLATE_CATEGORIES.forEach((cat) => {
      if (cat !== 'All') {
        counts[cat] = TEMPLATES.filter((t) => t.category === cat).length;
      }
    });
    return counts;
  }, []);

  // Filter templates based on category and search query
  const filteredTemplates = useMemo(() => {
    return TEMPLATES.filter((tmpl) => {
      const matchesCategory =
        activeCategory === 'All' || tmpl.category === activeCategory;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        tmpl.name.toLowerCase().includes(q) ||
        tmpl.category.toLowerCase().includes(q) ||
        tmpl.tag.toLowerCase().includes(q) ||
        tmpl.description.toLowerCase().includes(q) ||
        tmpl.features.some((f) => f.toLowerCase().includes(q));

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const handleOpenPreview = (tmpl) => {
    setPreviewTemplate(tmpl);
    setIsModalOpen(true);
  };

  const handleClosePreview = () => {
    setIsModalOpen(false);
  };

  return (
    <section className="workspace templates-workspace">
      {/* Page Header */}
      <div className="page-heading templates-hero-heading">
        <div>
          <p className="eyebrow">DESIGN SYSTEM &amp; LAYOUT ARCHITECTURE</p>
          <h1>Professional Resume Template Library</h1>
          <p className="muted">
            Choose from 20 industry-targeted, ATS-verified resume templates across 8 specialized disciplines. Every design is engineered for both automated ATS scanners and high-impact human recruiter readability.
          </p>
        </div>
      </div>

      {/* Filter Toolbar: Categories & Search */}
      <div className="templates-filter-toolbar">
        <div className="template-category-tabs" role="tablist">
          {TEMPLATE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              className={`template-cat-tab ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              <span>{cat}</span>
              <span className="cat-count-pill">{categoryCounts[cat] || 0}</span>
            </button>
          ))}
        </div>

        <div className="template-search-wrap">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search templates (e.g. ATS, Tech, Executive, Fresher)…"
            className="template-search-input"
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Template Cards Grid */}
      {filteredTemplates.length === 0 ? (
        <div className="empty-templates-state">
          <div className="empty-icon">🔍</div>
          <h3>No templates found matching "{searchQuery}"</h3>
          <p className="muted">Try adjusting your category filter or search keywords.</p>
          <button
            type="button"
            className="button secondary mt-2"
            onClick={() => {
              setActiveCategory('All');
              setSearchQuery('');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="templates-showcase-grid-v2">
          {filteredTemplates.map((tmpl) => (
            <TemplateCard
              key={tmpl.id}
              template={tmpl}
              onPreview={handleOpenPreview}
              onCreate={onCreateWithTemplate}
              onApply={onApplyTemplateToDraft}
              isDraftCurrent={draft?.templateId === tmpl.id}
              hasDraft={Boolean(draft)}
            />
          ))}
        </div>
      )}

      {/* Interactive Fullscreen/Modal Live Preview */}
      <TemplatePreviewModal
        isOpen={isModalOpen}
        onClose={handleClosePreview}
        initialTemplate={previewTemplate}
        draft={draft}
        onCreate={onCreateWithTemplate}
        onApply={onApplyTemplateToDraft}
      />
    </section>
  );
}
