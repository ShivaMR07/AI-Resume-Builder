import React, { useState, useRef, useCallback, useEffect } from 'react';
import { API_BASE } from './services/api';
import { exportVisualPdf, exportDocx, exportAtsText } from './services/exportService';
import { emptyResume, TEMPLATES } from './constants/templates';
import { useAuth } from './hooks/useAuth';
import { useResumes } from './hooks/useResumes';
import { useAi } from './hooks/useAi';
import { useResumeHistory } from './hooks/useResumeHistory';

// Components
import Topbar from './components/layout/Topbar';
import NotificationToast from './components/common/NotificationToast';
import AuthView from './components/auth/AuthView';
import DashboardView from './components/dashboard/DashboardView';
import StudioEditorView from './components/editor/StudioEditorView';
import AtsScannerView from './components/ats/AtsScannerView';
import TemplatesView from './components/templates/TemplatesView';
import SettingsView from './components/settings/SettingsView';
import AiModal from './components/modals/AiModal';

import './App.css';

export default function App() {
  // ─── Navigation & View States ───
  const [activeTab, setActiveTab] = useState('dashboard');
  const [editorSection, setEditorSection] = useState('contact');

  // ─── Status & Notification States ───
  const [notice, setNotice] = useState('');
  const [globalError, setGlobalError] = useState('');
  const [busy, setBusy] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  // ─── Inline Editing ───
  const [isInlineEditing, setIsInlineEditing] = useState(false);

  const previewRef = useRef(null);

  const notify = (msg) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 4000);
  };

  // ─── Auth Hook ───
  const {
    token,
    user,
    authMode,
    setAuthMode,
    authForm,
    setAuthForm,
    authLoading,
    sessionLoading,
    googleLoaded,
    googleBtnRef,
    handleAuthSubmit,
    handleLogout,
    handleGoogleRedirectLogin,
    handleDevGoogleLogin,
    saveProfile,
  } = useAuth(notify, setGlobalError);

  // ─── Resumes Hook ───
  const {
    resumes,
    workspaceReady,
    draft: resumesDraft,
    setDraft: setResumesDraft,
    hasUnsavedChanges,
    setHasUnsavedChanges,
    saveStatus,
    lastSavedTime,
    createResume,
    uploadResume,
    openEditor,
    saveDraft,
    duplicateResume,
    deleteResume,
    updateDraft: updateResumesDraft,
    updateFormatting,
    reorderSections,
    updateSectionTitle,
    toggleSectionVisibility,
    addItem,
    updateItem,
    removeItem,
    duplicateItem,
    moveItem,
    addBullet,
    updateBullet,
    removeBullet,
    moveBullet,
    addCustomSection,
    updateCustomSection,
    removeCustomSection,
    addCustomItem,
    updateCustomItem,
    removeCustomItem,
  } = useResumes(token, user, notify, setGlobalError, setBusy);

  // ─── Undo / Redo History ───
  // useResumes holds the single source of truth `draft` (for autosave, item/section ops).
  // useResumeHistory tracks snapshots and syncs back into useResumes on undo/redo.
  const draft = resumesDraft;
  const prevDraftId = useRef(null);
  const isApplyingHistoryRef = useRef(false);

  const handleHistoryRestore = useCallback(
    (restoredDraft) => {
      if (!restoredDraft) return;
      isApplyingHistoryRef.current = true;
      setResumesDraft(restoredDraft);
      setHasUnsavedChanges(true);
    },
    [setResumesDraft, setHasUnsavedChanges]
  );

  const {
    setDraft: historySetDraft,
    setInitialDraft,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useResumeHistory(resumesDraft, handleHistoryRestore, saveDraft);

  // Sync useResumes -> useResumeHistory on edits & resume switches
  useEffect(() => {
    const currentId = resumesDraft?.id || null;
    if (currentId !== prevDraftId.current) {
      prevDraftId.current = currentId;
      setInitialDraft(resumesDraft);
      return;
    }
    if (isApplyingHistoryRef.current) {
      isApplyingHistoryRef.current = false;
      return;
    }
    if (resumesDraft && hasUnsavedChanges) {
      historySetDraft(resumesDraft);
    }
  }, [resumesDraft, hasUnsavedChanges, setInitialDraft, historySetDraft]);

  const updateDraft = useCallback(
    (field, value) => {
      updateResumesDraft(field, value);
    },
    [updateResumesDraft]
  );

  // Wrap setResumesDraft for AI so AI edits mark unsaved & trigger autosave + history
  const setDraftForAi = useCallback(
    (updater) => {
      setResumesDraft(updater);
      setHasUnsavedChanges(true);
    },
    [setResumesDraft, setHasUnsavedChanges]
  );

  // ─── AI Hook ───
  const {
    aiLoading,
    aiModal,
    setAiModal,
    jdText,
    setJdText,
    atsAnalysis,
    handleAiImproveBullet,
    applyImprovedBullet,
    handleAiGenerateSummary,
    applyGeneratedSummary,
    handleAiSuggestSkills,
    handleAiRewrite,
    applyRewrittenText,
    handleAiGrammarCheck,
    applyGrammarFixes,
    runAtsAnalysis,
  } = useAi(token, draft, setDraftForAi, notify, setGlobalError);

  // ─── Skill tags management ───
  const addSkillTag = (skillName) => {
    if (!skillName || !skillName.trim() || !draft) return;
    const clean = skillName.trim();
    if ((draft.skills || []).includes(clean)) return;
    updateDraft('skills', [...(draft.skills || []), clean]);
    setHasUnsavedChanges(true);
  };

  const removeSkillTag = (index) => {
    if (!draft) return;
    const newSkills = (draft.skills || []).filter((_, i) => i !== index);
    updateDraft('skills', newSkills);
    setHasUnsavedChanges(true);
  };

  const duplicateCustomSection = (secIdx) => {
    if (!draft) return;
    const list = [...(draft.customSections || [])];
    const target = list[secIdx];
    if (!target) return;
    const newId = `custom_${Date.now()}`;
    const copy = {
      ...JSON.parse(JSON.stringify(target)),
      id: newId,
      title: `${target.title || 'Custom Section'} (Copy)`,
    };
    list.splice(secIdx + 1, 0, copy);
    updateDraft('customSections', list);
    const currentOrder = draft.formatting?.sectionOrder || [
      'summary', 'experience', 'projects', 'education', 'skills', 'certifications', 'achievements',
    ];
    const orderIdx = currentOrder.indexOf(target.id);
    const nextOrder = [...currentOrder];
    if (orderIdx >= 0) nextOrder.splice(orderIdx + 1, 0, newId);
    else nextOrder.push(newId);
    reorderSections(nextOrder);
    setHasUnsavedChanges(true);
  };

  // ─── Inline Editing ───
  const toggleInlineEditing = () => setIsInlineEditing((v) => !v);

  /**
   * Handle inline update from ResumePreview.
   * fieldPath can be:
   *  - 'fullName' | 'email' | 'summary' | ...  (top-level)
   *  - 'experience[0].role'                      (nested item field)
   *  - 'experience[0].bullets[1]'               (nested bullet)
   *  - 'customSections[0].title'
   *  - 'sectionTitle:experience'                 (section title override)
   */
  const handleInlineUpdate = useCallback(
    (fieldPath, value) => {
      if (!draft) return;

      // Section title override: 'sectionTitle:experience'
      if (fieldPath.startsWith('sectionTitle:')) {
        const key = fieldPath.replace('sectionTitle:', '');
        updateFormatting('sectionTitles', {
          ...(draft.formatting?.sectionTitles || {}),
          [key]: value,
        });
        return;
      }

      // Parse nested paths like 'experience[0].role'
      const arrayMatch = fieldPath.match(/^(\w+)\[(\d+)\]\.?(.*)$/);
      if (arrayMatch) {
        const [, arrKey, idxStr, rest] = arrayMatch;
        const idx = parseInt(idxStr, 10);
        const arr = [...(draft[arrKey] || [])];

        if (!rest) {
          // Plain array element
          arr[idx] = value;
          updateDraft(arrKey, arr);
          return;
        }

        // Nested bullet: 'experience[0].bullets[1]'
        const bulletMatch = rest.match(/^bullets\[(\d+)\]$/);
        if (bulletMatch) {
          const bIdx = parseInt(bulletMatch[1], 10);
          const item = { ...arr[idx] };
          const bullets = [...(item.bullets || [])];
          bullets[bIdx] = value;
          arr[idx] = { ...item, bullets };
          updateDraft(arrKey, arr);
          return;
        }

        // Nested item field: 'experience[0].role'
        arr[idx] = { ...arr[idx], [rest]: value };
        updateDraft(arrKey, arr);
        return;
      }

      // Top-level simple field
      updateDraft(fieldPath, value);
    },
    [draft, updateDraft, updateFormatting]
  );

  // ─── Navigation Handlers ───
  const handleOpenEditor = async (item) => {
    if (hasUnsavedChanges && draft?.id && draft.id !== (item?.id || item?._id)) {
      await saveDraft(draft, true);
    }
    await openEditor(item);
    setActiveTab('editor');
    setIsInlineEditing(false);
  };

  const handleDuplicateAndOpen = async (item) => {
    if (hasUnsavedChanges && draft?.id && draft.id === (item?.id || item?._id)) {
      await saveDraft(draft, true);
    }
    await duplicateResume(item);
  };

  const handleCreateResume = async (presetKey, customTemplateId) => {
    const created = await createResume(presetKey, customTemplateId);
    if (created) {
      setActiveTab('editor');
    }
  };

  const handleUploadResume = async (file) => {
    const data = await uploadResume(file);
    if (data?.resume) {
      setActiveTab('editor');
    }
    return data;
  };

  const handleCreateWithTemplate = async (templateId) => {
    await handleCreateResume('blank', templateId);
  };

  const handleApplyTemplateToDraft = (templateId) => {
    if (!draft) return;
    const selectedTemplate = TEMPLATES.find((t) => t.id === templateId);
    updateDraft('templateId', templateId);
    if (selectedTemplate?.accent) {
      updateFormatting('accentColor', selectedTemplate.accent);
    }
    setActiveTab('editor');
    notify(`Applied ${selectedTemplate?.name || templateId} template!`);
  };

  const handleScanAts = () => {
    setActiveTab('ats-scanner');
    if (draft) {
      runAtsAnalysis(draft);
    }
  };

  // ─── Document Exports ───
  const downloadVisualPdf = async () => {
    const element = previewRef.current;
    if (!element) {
      notify('Preview element not ready. Please try again.');
      return;
    }
    setIsExportingPdf(true);
    notify('Rendering visual PDF…');
    try {
      await exportVisualPdf(element, draft?.name || draft?.fullName || 'Resume');
      notify('Visual PDF downloaded successfully.');
    } catch (err) {
      setGlobalError(`PDF generation failed: ${err.message}`);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const downloadDocx = async () => {
    if (!draft?.id) {
      // Save first
      notify('Saving resume before DOCX export…');
      await saveDraft();
    }
    try {
      notify('Generating Word document…');
      await exportDocx(draft?.id, draft?.name || 'Resume', token, API_BASE);
      notify('Word document downloaded successfully.');
    } catch (err) {
      setGlobalError(`DOCX export failed: ${err.message}`);
    }
  };

  const downloadAtsText = async (resumeItem = draft) => {
    if (!resumeItem?.id) return;
    try {
      await exportAtsText(resumeItem.id, resumeItem.name, token, API_BASE);
      notify('ATS plain-text file downloaded.');
    } catch (err) {
      setGlobalError(`Download error: ${err.message}`);
    }
  };

  // ─────────────────────────────────────────────────────────────────────
  // 1. Session Loading Screen
  // ─────────────────────────────────────────────────────────────────────
  if (sessionLoading) {
    return (
      <main className="screen-center">
        <div className="loading-card pulse">
          <div className="brand-mark mb-2">R</div>
          <h2>Loading your workspace…</h2>
          <p className="muted">Securing your session and personal resumes</p>
        </div>
      </main>
    );
  }

  // ─────────────────────────────────────────────────────────────────────
  // 2. Authentication View
  // ─────────────────────────────────────────────────────────────────────
  if (!token) {
    return (
      <>
        <NotificationToast notice={notice} error={globalError} />
        <AuthView
          authMode={authMode}
          setAuthMode={setAuthMode}
          authForm={authForm}
          setAuthForm={setAuthForm}
          authLoading={authLoading}
          onSubmit={handleAuthSubmit}
          error={globalError}
          setError={setGlobalError}
          googleLoaded={googleLoaded}
          googleBtnRef={googleBtnRef}
          onGoogleRedirect={handleGoogleRedirectLogin}
          onGoogleDevSandbox={handleDevGoogleLogin}
        />
      </>
    );
  }

  // ─────────────────────────────────────────────────────────────────────
  // 3. Authenticated SaaS Workspace
  // ─────────────────────────────────────────────────────────────────────
  return (
    <main className="app-shell">
      <NotificationToast notice={notice} error={globalError} />

      {/* Navigation Bar */}
      <Topbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        resumesCount={resumes.length}
        hasDraft={Boolean(draft)}
        hasUnsavedChanges={hasUnsavedChanges}
        atsScore={draft?.atsScore?.overallScore}
        user={user}
        onLogout={handleLogout}
      />

      {/* TAB 1: DASHBOARD */}
      {activeTab === 'dashboard' && (
        <DashboardView
          resumes={resumes}
          onCreateResume={handleCreateResume}
          onOpenEditor={handleOpenEditor}
          onDuplicateResume={duplicateResume}
          onDeleteResume={deleteResume}
          onExportText={downloadAtsText}
          onUploadResume={handleUploadResume}
          busy={busy}
        />
      )}

      {/* TAB 2: RESUME STUDIO EDITOR */}
      {activeTab === 'editor' && draft && (
        <StudioEditorView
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
          duplicateCustomSection={duplicateCustomSection}
          addCustomItem={addCustomItem}
          updateCustomItem={updateCustomItem}
          removeCustomItem={removeCustomItem}
          editorSection={editorSection}
          setEditorSection={setEditorSection}
          hasUnsavedChanges={hasUnsavedChanges}
          saveResume={saveDraft}
          busy={busy}
          saveStatus={saveStatus}
          lastSavedTime={lastSavedTime}
          undo={undo}
          redo={redo}
          canUndo={canUndo}
          canRedo={canRedo}
          downloadVisualPdf={downloadVisualPdf}
          isExportingPdf={isExportingPdf}
          downloadDocx={downloadDocx}
          downloadAtsText={downloadAtsText}
          onDuplicateResume={handleDuplicateAndOpen}
          onApplyTemplate={handleApplyTemplateToDraft}
          onScanAts={handleScanAts}
          previewRef={previewRef}
          onBack={() => setActiveTab('dashboard')}
          aiLoading={aiLoading}
          onAiGenerateSummary={handleAiGenerateSummary}
          onAiImproveBullet={handleAiImproveBullet}
          onAiSuggestSkills={handleAiSuggestSkills}
          onAiRewrite={handleAiRewrite}
          onAiGrammarCheck={handleAiGrammarCheck}
          isInlineEditing={isInlineEditing}
          toggleInlineEditing={toggleInlineEditing}
          onInlineUpdate={handleInlineUpdate}
        />
      )}

      {/* TAB 3: ATS SCANNER & JD MATCHER */}
      {activeTab === 'ats-scanner' && (
        <AtsScannerView
          resumes={resumes}
          draft={draft}
          setDraft={setResumesDraft}
          onSelectResume={async (selected) => {
            if (hasUnsavedChanges && draft?.id) await saveDraft(draft, true);
            await openEditor(selected);
          }}
          emptyResume={emptyResume}
          jdText={jdText}
          setJdText={setJdText}
          atsAnalysis={atsAnalysis}
          aiLoading={aiLoading}
          onRunAtsAudit={runAtsAnalysis}
          onAddSkill={(kw) => {
            addSkillTag(kw);
            notify(`Added "${kw}" to skills!`);
          }}
          onAddSkills={(kws) => {
            if (!draft || !kws.length) return;
            const merged = [...new Set([...(draft.skills || []), ...kws])];
            updateDraft('skills', merged);
            setHasUnsavedChanges(true);
            notify(`Added ${kws.length} selected keyword${kws.length === 1 ? '' : 's'} to skills!`);
          }}
        />
      )}

      {/* TAB 4: TEMPLATES GALLERY */}
      {activeTab === 'templates' && (
        <TemplatesView
          onCreateWithTemplate={handleCreateWithTemplate}
          onApplyTemplateToDraft={handleApplyTemplateToDraft}
          draft={draft}
        />
      )}

      {/* TAB 5: SETTINGS */}
      {activeTab === 'settings' && (
        <SettingsView
          user={user}
          onSaveProfile={(formData) => saveProfile(formData, setBusy)}
          busy={busy}
        />
      )}

      {/* AI ASSISTANT MODAL */}
      <AiModal
        aiModal={aiModal}
        onClose={() => setAiModal({ open: false, type: '', data: null })}
        onApplyBullet={applyImprovedBullet}
        onApplySummary={applyGeneratedSummary}
        onApplyRewrite={applyRewrittenText}
        onApplyGrammarFixes={applyGrammarFixes}
        onAddSkill={(skill) => {
          addSkillTag(skill);
          notify(`Added "${skill}" to skills!`);
        }}
      />
    </main>
  );
}
