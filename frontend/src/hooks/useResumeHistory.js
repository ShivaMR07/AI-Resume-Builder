import { useState, useCallback, useEffect, useRef } from 'react';

/**
 * Manages undo/redo history stack for the active resume draft
 */
export function useResumeHistory(initialDraft, onRestore) {
  const [past, setPast] = useState([]);
  const [present, setPresent] = useState(initialDraft);
  const [future, setFuture] = useState([]);
  const isUndoRedoAction = useRef(false);

  // Sync present if initialDraft changes from an external source (e.g. openEditor)
  const setInitial = useCallback((draft) => {
    setPast([]);
    setPresent(draft);
    setFuture([]);
    isUndoRedoAction.current = false;
  }, []);

  const canUndo = past.length > 0;
  const canRedo = future.length > 0;

  const undo = useCallback(() => {
    if (!canUndo) return;
    const previous = past[past.length - 1];
    setPast((currentPast) => currentPast.slice(0, currentPast.length - 1));
    setFuture((currentFuture) => [present, ...currentFuture]);
    isUndoRedoAction.current = true;
    setPresent(previous);
    if (onRestore) onRestore(previous);
  }, [canUndo, past, present, onRestore]);

  const redo = useCallback(() => {
    if (!canRedo) return;
    const next = future[0];
    setFuture((currentFuture) => currentFuture.slice(1));
    setPast((currentPast) => [...currentPast, present]);
    isUndoRedoAction.current = true;
    setPresent(next);
    if (onRestore) onRestore(next);
  }, [canRedo, future, present, onRestore]);

  /**
   * Set new draft with automatic history push
   * @param {Object|Function} newDraftOrUpdater
   * @param {boolean} recordHistory - whether to push to history (default: true)
   */
  const updatePresent = useCallback(
    (newDraftOrUpdater, recordHistory = true) => {
      setPresent((prevPresent) => {
        const nextPresent =
          typeof newDraftOrUpdater === 'function'
            ? newDraftOrUpdater(prevPresent)
            : newDraftOrUpdater;

        if (recordHistory && prevPresent && !isUndoRedoAction.current) {
          setPast((currentPast) => {
            // Keep maximum 40 history steps to prevent excessive memory usage
            const trimmed = currentPast.length >= 40 ? currentPast.slice(1) : currentPast;
            return [...trimmed, prevPresent];
          });
          setFuture([]);
        }

        isUndoRedoAction.current = false;
        return nextPresent;
      });
    },
    []
  );

  // Global Keyboard Shortcuts (Ctrl+Z / Cmd+Z, Ctrl+Y / Cmd+Y / Ctrl+Shift+Z)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't intercept if inside an active input or textarea where native undo is needed
      const isInput =
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement;

      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const modKey = isMac ? e.metaKey : e.ctrlKey;

      if (!modKey) return;

      if (e.key === 'z' && !e.shiftKey) {
        if (!isInput && canUndo) {
          e.preventDefault();
          undo();
        }
      } else if ((e.key === 'z' && e.shiftKey) || e.key === 'y') {
        if (!isInput && canRedo) {
          e.preventDefault();
          redo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canUndo, canRedo, undo, redo]);

  return {
    draft: present,
    setDraft: updatePresent,
    setInitialDraft: setInitial,
    undo,
    redo,
    canUndo,
    canRedo,
    historyLength: past.length,
  };
}
