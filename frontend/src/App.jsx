import React, { useState, useRef } from 'react';
import { API_BASE } from './services/api';
import { exportVisualPdf, exportAtsText } from './services/exportService';
import { emptyResume, TEMPLATES } from './constants/templates';
import { useAuth } from './hooks/useAuth';
import { useResumes } from './hooks/useResumes';
import { useAi } from './hooks/useAi';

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
  // Navigation & View States
  const [activeTab, setActiveTab] = useState('dashboard');
  const [editorSection, setEditorSection] = useState('contact');

  // Status & Notification States
  const [notice, setNotice] = useState('');
  const [globalError, setGlobalError] = useState('');
  const [busy, setBusy] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const previewRef = useRef(null);

  const notify = (msg) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 4000);
  };

  // Auth Hook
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

  // Resumes Hook
  const {
    resumes,
    workspaceReady,
    draft,
    setDraft,
    hasUnsavedChanges,
    setHasUnsavedChanges,
    createResume,
    uploadResume,
    openEditor,
    saveDraft,
    duplicateResume,
    deleteResume,
    updateDraft,
    updateFormatting,
    addItem,
    updateItem,
    removeItem,
  } = useResumes(token, user, notify, setGlobalError, setBusy);

  // AI & ATS Hook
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
    runAtsAnalysis,
  } = useAi(token, draft, setDraft, notify, setGlobalError);

  // Skill tags management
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

  // Navigation handlers
  const handleOpenEditor = async (item) => {
    await openEditor(item);
    setActiveTab('editor');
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

  // Document exports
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

  const downloadAtsText = async (resumeItem = draft) => {
    if (!resumeItem?.id) return;
    try {
      await exportAtsText(resumeItem.id, resumeItem.name, token, API_BASE);
      notify('ATS plain-text file downloaded.');
    } catch (err) {
      setGlobalError(`Download error: ${err.message}`);
    }
  };

  // -----------------------------------------------------------------
  // 1. Session Loading Screen
  // -----------------------------------------------------------------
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

  // -----------------------------------------------------------------
  // 2. Authentication View (Login / Register / Google OAuth)
  // -----------------------------------------------------------------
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

  // -----------------------------------------------------------------
  // 3. Authenticated SaaS Workspace
  // -----------------------------------------------------------------
  return (
    <main className="app-shell">
      <NotificationToast notice={notice} error={globalError} />

      {/* Modern SaaS Navigation Bar */}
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
          addSkillTag={addSkillTag}
          removeSkillTag={removeSkillTag}
          editorSection={editorSection}
          setEditorSection={setEditorSection}
          hasUnsavedChanges={hasUnsavedChanges}
          saveResume={saveDraft}
          busy={busy}
          downloadVisualPdf={downloadVisualPdf}
          isExportingPdf={isExportingPdf}
          downloadAtsText={downloadAtsText}
          onScanAts={handleScanAts}
          previewRef={previewRef}
          onBack={() => setActiveTab('dashboard')}
          aiLoading={aiLoading}
          onAiGenerateSummary={handleAiGenerateSummary}
          onAiImproveBullet={handleAiImproveBullet}
          onAiSuggestSkills={handleAiSuggestSkills}
        />
      )}

      {/* TAB 3: ATS SCANNER & JD MATCHER */}
      {activeTab === 'ats-scanner' && (
        <AtsScannerView
          resumes={resumes}
          draft={draft}
          setDraft={setDraft}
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

      {/* TAB 5: SETTINGS & USER PROFILE */}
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
        onAddSkill={(skill) => {
          addSkillTag(skill);
          notify(`Added "${skill}" to skills!`);
        }}
      />
    </main>
  );
}
