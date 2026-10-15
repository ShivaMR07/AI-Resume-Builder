import { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';
import { emptyResume, TEMPLATES } from '../constants/templates';
import { STARTER_PRESETS } from '../constants/starterPresets';

export function useResumes(token, user, notify, setGlobalError, setBusy) {
  const [resumes, setResumes] = useState([]);
  const [workspaceReady, setWorkspaceReady] = useState(false);
  const [draft, setDraft] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Fetch resumes when token changes
  useEffect(() => {
    if (!token) {
      setResumes([]);
      setDraft(null);
      setWorkspaceReady(false);
      return;
    }

    let isMounted = true;
    apiRequest('/resumes', {}, token)
      .then((data) => {
        if (isMounted) {
          setResumes(data.resumes || []);
          setWorkspaceReady(true);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setGlobalError(`Could not load your resumes: ${err.message}`);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [token, setGlobalError]);

  // Create Resume
  const createResume = async (presetKey = 'blank', customTemplateId = null) => {
    setBusy(true);
    setGlobalError('');
    try {
      let initialData = { ...emptyResume };
      if (presetKey === 'software') initialData = { ...emptyResume, ...STARTER_PRESETS.software };
      else if (presetKey === 'product') initialData = { ...emptyResume, ...STARTER_PRESETS.product };

      if (customTemplateId) initialData.templateId = customTemplateId;
      if (user?.email && !initialData.email) initialData.email = user.email;
      if (user?.profile?.fullName && !initialData.fullName) initialData.fullName = user.profile.fullName;
      if (user?.profile?.targetRole && !initialData.title) initialData.title = user.profile.targetRole;
      if (user?.profile?.phone && !initialData.phone) initialData.phone = user.profile.phone;
      if (user?.profile?.location && !initialData.location) initialData.location = user.profile.location;
      if (user?.profile?.website && !initialData.website) initialData.website = user.profile.website;
      if (user?.profile?.bio && !initialData.summary) initialData.summary = user.profile.bio;

      const { resume } = await apiRequest('/resumes', {
        method: 'POST',
        body: JSON.stringify(initialData),
      }, token);

      setResumes((current) => [resume, ...current]);
      setDraft({ ...emptyResume, ...resume });
      setHasUnsavedChanges(false);
      notify(`Created "${resume.name || 'Untitled resume'}"`);
      return resume;
    } catch (err) {
      setGlobalError(err.message);
      return null;
    } finally {
      setBusy(false);
    }
  };

  // Upload and parse existing resume (PDF / DOCX)
  const uploadResume = async (file) => {
    setBusy(true);
    setGlobalError('');
    try {
      const formData = new FormData();
      formData.append('resume', file);

      const data = await apiRequest('/resumes/upload', {
        method: 'POST',
        body: formData,
      }, token);

      const resume = data.resume;
      setResumes((current) => [resume, ...current]);
      setDraft({ ...emptyResume, ...resume });
      setHasUnsavedChanges(false);
      notify(`Imported & parsed "${resume.name || 'Resume'}" (${file.name})!`);
      return data;
    } catch (err) {
      setGlobalError(`Upload failed: ${err.message}`);
      throw err;
    } finally {
      setBusy(false);
    }
  };

  // Open in Studio Editor
  const openEditor = async (item) => {
    setBusy(true);
    setGlobalError('');
    try {
      const { resume } = await apiRequest(`/resumes/${item.id}`, {}, token);
      setDraft({ ...emptyResume, ...resume });
      setHasUnsavedChanges(false);
    } catch (err) {
      setGlobalError(`Could not load resume: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  // Save active draft
  const saveDraft = async () => {
    if (!draft?.id) return;
    setBusy(true);
    setGlobalError('');
    try {
      const { resume } = await apiRequest(`/resumes/${draft.id}`, {
        method: 'PATCH',
        body: JSON.stringify(draft),
      }, token);
      setDraft({ ...emptyResume, ...resume });
      setResumes((current) => current.map((r) => (r.id === resume.id ? resume : r)));
      setHasUnsavedChanges(false);
      notify('All changes saved securely.');
    } catch (err) {
      setGlobalError(`Save failed: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  // Duplicate resume
  const duplicateResume = async (item) => {
    setBusy(true);
    setGlobalError('');
    try {
      const { resume } = await apiRequest(`/resumes/${item.id}/duplicate`, { method: 'POST' }, token);
      setResumes((current) => [resume, ...current]);
      notify(`Duplicated as "${resume.name}"`);
    } catch (err) {
      setGlobalError(err.message);
    } finally {
      setBusy(false);
    }
  };

  // Delete resume
  const deleteResume = async (item) => {
    const targetId = item?.id || item?._id;
    if (!targetId) {
      setGlobalError('Unable to delete: Invalid resume reference.');
      throw new Error('Invalid resume reference.');
    }

    setBusy(true);
    setGlobalError('');
    try {
      await apiRequest(`/resumes/${targetId}`, { method: 'DELETE' }, token);
      setResumes((current) => current.filter((r) => (r.id || r._id) !== targetId));
      if (draft && ((draft.id && draft.id === targetId) || (draft._id && draft._id === targetId))) {
        setDraft(null);
        setHasUnsavedChanges(false);
      }
      notify(`Successfully deleted "${item.name || 'Resume'}"`);
      return true;
    } catch (err) {
      const msg = err.message || 'Failed to delete resume.';
      setGlobalError(msg);
      throw err;
    } finally {
      setBusy(false);
    }
  };

  // Field manipulation helpers
  const updateDraft = (field, value) => {
    setDraft((curr) => ({ ...curr, [field]: value }));
    setHasUnsavedChanges(true);
  };

  const updateFormatting = (subfield, value) => {
    setDraft((curr) => ({
      ...curr,
      formatting: {
        ...(curr.formatting || {}),
        [subfield]: value,
      },
    }));
    setHasUnsavedChanges(true);
  };

  const toggleSectionVisibility = (sectionKey) => {
    setDraft((curr) => {
      const currentVis = curr.formatting?.visibleSections || {};
      const mapObj = currentVis instanceof Map ? Object.fromEntries(currentVis) : { ...currentVis };
      const currentVal = mapObj[sectionKey] !== false;
      return {
        ...curr,
        formatting: {
          ...(curr.formatting || {}),
          visibleSections: {
            ...mapObj,
            [sectionKey]: !currentVal,
          },
        },
      };
    });
    setHasUnsavedChanges(true);
  };

  const addItem = (section, initialItem = {}) => {
    setDraft((curr) => ({
      ...curr,
      [section]: [...(curr[section] || []), initialItem],
    }));
    setHasUnsavedChanges(true);
  };

  const updateItem = (section, index, field, value) => {
    setDraft((curr) => {
      const arr = [...(curr[section] || [])];
      arr[index] = { ...arr[index], [field]: value };
      return { ...curr, [section]: arr };
    });
    setHasUnsavedChanges(true);
  };

  const removeItem = (section, index) => {
    setDraft((curr) => {
      const arr = [...(curr[section] || [])];
      arr.splice(index, 1);
      return { ...curr, [section]: arr };
    });
    setHasUnsavedChanges(true);
  };

  const addBullet = (expIndex, bulletText = '') => {
    setDraft((curr) => {
      const exps = [...(curr.experience || [])];
      exps[expIndex] = {
        ...exps[expIndex],
        bullets: [...(exps[expIndex].bullets || []), bulletText],
      };
      return { ...curr, experience: exps };
    });
    setHasUnsavedChanges(true);
  };

  const updateBullet = (expIndex, bulletIndex, text) => {
    setDraft((curr) => {
      const exps = [...(curr.experience || [])];
      const newBullets = [...(exps[expIndex].bullets || [])];
      newBullets[bulletIndex] = text;
      exps[expIndex] = { ...exps[expIndex], bullets: newBullets };
      return { ...curr, experience: exps };
    });
    setHasUnsavedChanges(true);
  };

  const removeBullet = (expIndex, bulletIndex) => {
    setDraft((curr) => {
      const exps = [...(curr.experience || [])];
      const newBullets = [...(exps[expIndex].bullets || [])];
      newBullets.splice(bulletIndex, 1);
      exps[expIndex] = { ...exps[expIndex], bullets: newBullets };
      return { ...curr, experience: exps };
    });
    setHasUnsavedChanges(true);
  };

  return {
    resumes,
    setResumes,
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
    toggleSectionVisibility,
    addItem,
    updateItem,
    removeItem,
    addBullet,
    updateBullet,
    removeBullet,
  };
}
