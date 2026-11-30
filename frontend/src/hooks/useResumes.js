import { useState, useEffect, useRef, useCallback } from 'react';
import { apiRequest } from '../services/api';
import { emptyResume, TEMPLATES } from '../constants/templates';
import { STARTER_PRESETS } from '../constants/starterPresets';

const normalizeResume = (r) => {
  if (!r) return r;
  const id = r.id || r._id;
  return { ...r, id, _id: id };
};

export function useResumes(token, user, notify, setGlobalError, setBusy) {
  const [resumes, setResumes] = useState([]);
  const [workspaceReady, setWorkspaceReady] = useState(false);
  const [draft, setDraftState] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [saveStatus, setSaveStatus] = useState('saved'); // 'saved' | 'saving' | 'unsaved'
  const [lastSavedTime, setLastSavedTime] = useState(null);

  const autosaveTimerRef = useRef(null);
  const draftRef = useRef(draft);
  draftRef.current = draft;

  // Wrapped setDraft that also flags unsaved changes
  const setDraft = useCallback((updater) => {
    setDraftState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
  }, []);

  // Fetch resumes when token changes
  useEffect(() => {
    if (!token) {
      setResumes([]);
      setDraftState(null);
      setWorkspaceReady(false);
      return;
    }

    let isMounted = true;
    apiRequest('/resumes', {}, token)
      .then((data) => {
        if (isMounted) {
          const list = (data.resumes || []).map(normalizeResume);
          setResumes(list);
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

      const { resume } = await apiRequest(
        '/resumes',
        {
          method: 'POST',
          body: JSON.stringify(initialData),
        },
        token
      );

      const normalized = normalizeResume(resume);
      setResumes((current) => [normalized, ...current]);
      setDraftState({ ...emptyResume, ...normalized });
      setHasUnsavedChanges(false);
      setSaveStatus('saved');
      setLastSavedTime(new Date());
      notify(`Created "${normalized.name || 'Untitled resume'}"`);
      return normalized;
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

      const data = await apiRequest(
        '/resumes/upload',
        {
          method: 'POST',
          body: formData,
        },
        token
      );

      const resume = normalizeResume(data.resume);
      setResumes((current) => [resume, ...current]);
      setDraftState({ ...emptyResume, ...resume });
      setHasUnsavedChanges(false);
      setSaveStatus('saved');
      setLastSavedTime(new Date());
      notify(`Imported & parsed "${resume.name || 'Resume'}" (${file.name})!`);
      return { ...data, resume };
    } catch (err) {
      setGlobalError(`Upload failed: ${err.message}`);
      throw err;
    } finally {
      setBusy(false);
    }
  };

  // Open in Studio Editor
  const openEditor = async (item) => {
    const targetId = item?.id || item?._id;
    if (!targetId) return;
    setBusy(true);
    setGlobalError('');
    try {
      const { resume } = await apiRequest(`/resumes/${targetId}`, {}, token);
      const normalized = normalizeResume(resume);
      setDraftState({ ...emptyResume, ...normalized });
      setHasUnsavedChanges(false);
      setSaveStatus('saved');
      setLastSavedTime(new Date());
    } catch (err) {
      setGlobalError(`Could not load resume: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  // Save active draft
  const saveDraft = useCallback(
    async (overrideDraft = null, silent = false) => {
      const target = overrideDraft || draftRef.current;
      const draftId = target?.id || target?._id;
      if (!draftId || !token) return;

      if (!silent) setBusy(true);
      setSaveStatus('saving');
      setGlobalError('');

      try {
        const { resume } = await apiRequest(
          `/resumes/${draftId}`,
          {
            method: 'PATCH',
            body: JSON.stringify(target),
          },
          token
        );
        const normalized = normalizeResume(resume);

        // Keep local draft state updated with saved version
        setDraftState((prev) => (prev ? { ...prev, ...normalized } : normalized));
        setResumes((current) =>
          current.map((r) => ((r.id || r._id) === draftId ? normalized : r))
        );
        setHasUnsavedChanges(false);
        setSaveStatus('saved');
        setLastSavedTime(new Date());

        if (!silent) {
          notify('All changes saved securely.');
        }
      } catch (err) {
        setSaveStatus('unsaved');
        setGlobalError(`Save failed: ${err.message}`);
      } finally {
        if (!silent) setBusy(false);
      }
    },
    [token, notify, setGlobalError, setBusy]
  );

  // Setup 1.5s debounced autosave
  useEffect(() => {
    if (!hasUnsavedChanges || !draft?.id || !token) return;

    setSaveStatus('unsaved');
    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
    }

    autosaveTimerRef.current = setTimeout(() => {
      saveDraft(draft, true);
    }, 1500);

    return () => {
      if (autosaveTimerRef.current) {
        clearTimeout(autosaveTimerRef.current);
      }
    };
  }, [draft, hasUnsavedChanges, token, saveDraft]);

  // Warn before closing tab with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // Duplicate resume
  const duplicateResume = async (item) => {
    const targetId = item?.id || item?._id;
    if (!targetId) return;
    setBusy(true);
    setGlobalError('');
    try {
      const { resume } = await apiRequest(
        `/resumes/${targetId}/duplicate`,
        { method: 'POST' },
        token
      );
      const normalized = normalizeResume(resume);
      setResumes((current) => [normalized, ...current]);
      notify(`Duplicated as "${normalized.name}"`);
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
      if (
        draft &&
        ((draft.id && draft.id === targetId) || (draft._id && draft._id === targetId))
      ) {
        setDraftState(null);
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

  // -------------------------------------------------------------
  // Fine-Grained Field and Section Updates
  // -------------------------------------------------------------
  const updateDraft = (field, value) => {
    setDraftState((curr) => ({ ...curr, [field]: value }));
    setHasUnsavedChanges(true);
  };

  const updateFormatting = (subfield, value) => {
    setDraftState((curr) => ({
      ...curr,
      formatting: {
        ...(curr.formatting || {}),
        [subfield]: value,
      },
    }));
    setHasUnsavedChanges(true);
  };

  const reorderSections = (newOrder) => {
    updateFormatting('sectionOrder', newOrder);
  };

  const updateSectionTitle = (sectionKey, newTitle) => {
    setDraftState((curr) => {
      const existingTitles = curr.formatting?.sectionTitles || {};
      const titlesObj =
        existingTitles instanceof Map ? Object.fromEntries(existingTitles) : { ...existingTitles };
      return {
        ...curr,
        formatting: {
          ...(curr.formatting || {}),
          sectionTitles: {
            ...titlesObj,
            [sectionKey]: newTitle,
          },
        },
      };
    });
    setHasUnsavedChanges(true);
  };

  const toggleSectionVisibility = (sectionKey) => {
    setDraftState((curr) => {
      const currentVis = curr.formatting?.visibleSections || {};
      const mapObj =
        currentVis instanceof Map ? Object.fromEntries(currentVis) : { ...currentVis };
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
    setDraftState((curr) => ({
      ...curr,
      [section]: [...(curr[section] || []), initialItem],
    }));
    setHasUnsavedChanges(true);
  };

  const updateItem = (section, index, field, value) => {
    setDraftState((curr) => {
      const arr = [...(curr[section] || [])];
      arr[index] = { ...arr[index], [field]: value };
      return { ...curr, [section]: arr };
    });
    setHasUnsavedChanges(true);
  };

  const removeItem = (section, index) => {
    setDraftState((curr) => {
      const arr = [...(curr[section] || [])];
      arr.splice(index, 1);
      return { ...curr, [section]: arr };
    });
    setHasUnsavedChanges(true);
  };

  const duplicateItem = (section, index) => {
    setDraftState((curr) => {
      const arr = [...(curr[section] || [])];
      if (!arr[index]) return curr;
      const copy = JSON.parse(JSON.stringify(arr[index]));
      if (copy.name) copy.name = `${copy.name} (Copy)`;
      if (copy.role) copy.role = `${copy.role} (Copy)`;
      if (copy.degree) copy.degree = `${copy.degree} (Copy)`;
      arr.splice(index + 1, 0, copy);
      return { ...curr, [section]: arr };
    });
    setHasUnsavedChanges(true);
    notify('Item duplicated.');
  };

  const moveItem = (section, fromIndex, toIndex) => {
    setDraftState((curr) => {
      const arr = [...(curr[section] || [])];
      if (toIndex < 0 || toIndex >= arr.length) return curr;
      const [item] = arr.splice(fromIndex, 1);
      arr.splice(toIndex, 0, item);
      return { ...curr, [section]: arr };
    });
    setHasUnsavedChanges(true);
  };

  // Bullet manipulation within Experience
  const addBullet = (expIndex, bulletText = '') => {
    setDraftState((curr) => {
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
    setDraftState((curr) => {
      const exps = [...(curr.experience || [])];
      const newBullets = [...(exps[expIndex].bullets || [])];
      newBullets[bulletIndex] = text;
      exps[expIndex] = { ...exps[expIndex], bullets: newBullets };
      return { ...curr, experience: exps };
    });
    setHasUnsavedChanges(true);
  };

  const removeBullet = (expIndex, bulletIndex) => {
    setDraftState((curr) => {
      const exps = [...(curr.experience || [])];
      const newBullets = [...(exps[expIndex].bullets || [])];
      newBullets.splice(bulletIndex, 1);
      exps[expIndex] = { ...exps[expIndex], bullets: newBullets };
      return { ...curr, experience: exps };
    });
    setHasUnsavedChanges(true);
  };

  const moveBullet = (expIndex, fromIndex, toIndex) => {
    setDraftState((curr) => {
      const exps = [...(curr.experience || [])];
      const bullets = [...(exps[expIndex].bullets || [])];
      if (toIndex < 0 || toIndex >= bullets.length) return curr;
      const [bullet] = bullets.splice(fromIndex, 1);
      bullets.splice(toIndex, 0, bullet);
      exps[expIndex] = { ...exps[expIndex], bullets };
      return { ...curr, experience: exps };
    });
    setHasUnsavedChanges(true);
  };

  // -------------------------------------------------------------
  // Custom Sections Management
  // -------------------------------------------------------------
  const addCustomSection = (title = 'Custom Section') => {
    const id = `custom_${Date.now()}`;
    const newSection = {
      id,
      title,
      items: [
        {
          title: 'Section Item',
          subtitle: '',
          period: '',
          description: '',
          bullets: [],
        },
      ],
    };

    setDraftState((curr) => {
      const customs = [...(curr.customSections || []), newSection];
      const currentOrder = curr.formatting?.sectionOrder || [
        'summary',
        'experience',
        'projects',
        'education',
        'skills',
        'certifications',
        'achievements',
      ];
      return {
        ...curr,
        customSections: customs,
        formatting: {
          ...(curr.formatting || {}),
          sectionOrder: [...currentOrder, id],
        },
      };
    });
    setHasUnsavedChanges(true);
    notify(`Added section "${title}"`);
  };

  const updateCustomSection = (index, field, value) => {
    setDraftState((curr) => {
      const customs = [...(curr.customSections || [])];
      customs[index] = { ...customs[index], [field]: value };
      return { ...curr, customSections: customs };
    });
    setHasUnsavedChanges(true);
  };

  const removeCustomSection = (index) => {
    setDraftState((curr) => {
      const customs = [...(curr.customSections || [])];
      const [removed] = customs.splice(index, 1);
      const currentOrder = (curr.formatting?.sectionOrder || []).filter(
        (id) => id !== removed?.id
      );
      return {
        ...curr,
        customSections: customs,
        formatting: {
          ...(curr.formatting || {}),
          sectionOrder: currentOrder,
        },
      };
    });
    setHasUnsavedChanges(true);
  };

  const addCustomItem = (secIndex, initialItem = {}) => {
    setDraftState((curr) => {
      const customs = [...(curr.customSections || [])];
      if (!customs[secIndex]) return curr;
      customs[secIndex] = {
        ...customs[secIndex],
        items: [
          ...(customs[secIndex].items || []),
          {
            title: 'New Item',
            subtitle: '',
            period: '',
            description: '',
            bullets: [],
            ...initialItem,
          },
        ],
      };
      return { ...curr, customSections: customs };
    });
    setHasUnsavedChanges(true);
  };

  const updateCustomItem = (secIndex, itemIndex, field, value) => {
    setDraftState((curr) => {
      const customs = [...(curr.customSections || [])];
      if (!customs[secIndex] || !customs[secIndex].items[itemIndex]) return curr;
      const items = [...customs[secIndex].items];
      items[itemIndex] = { ...items[itemIndex], [field]: value };
      customs[secIndex] = { ...customs[secIndex], items };
      return { ...curr, customSections: customs };
    });
    setHasUnsavedChanges(true);
  };

  const removeCustomItem = (secIndex, itemIndex) => {
    setDraftState((curr) => {
      const customs = [...(curr.customSections || [])];
      if (!customs[secIndex]) return curr;
      const items = [...customs[secIndex].items];
      items.splice(itemIndex, 1);
      customs[secIndex] = { ...customs[secIndex], items };
      return { ...curr, customSections: customs };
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
    saveStatus,
    lastSavedTime,
    createResume,
    uploadResume,
    openEditor,
    saveDraft,
    duplicateResume,
    deleteResume,
    updateDraft,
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
  };
}
