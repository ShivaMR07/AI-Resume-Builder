import { useState, useCallback, useEffect, useRef } from 'react';

/**
 * Manages undo/redo history stack for the active resume draft.
 * Rapid edits within 800ms are coalesced into a single undo step so
 * typing in a field doesn't create one history entry per keystroke.
 */
export function useResumeHistory(initialDraft, onRestore, onSave) {
  const [past, setPast] = useState([]);
  const [present, setPresent] = useState(initialDraft);
  const [future, setFuture] = useState([]);
  const isUndoRedoAction = useRef(false);
  const lastPushTimeRef = useRef(0);

  const setInitial = useCallback((draft) => {
    setPast([]);
    setPresent(draft);
    setFuture([]);
    isUndoRedoAction.current = false;
    lastPushTimeRef.current = 0;
  }, []);

  const canUndo = past.length > 0;
  const canRedo = future.length > 0;

  const undo = useCallback(() => {
    if (!canUndo) return;
    const previous = past[past.length - 1];
    setPast((currentPast) => currentPast.slice(0, currentPast.length - 1));
    setFuture((currentFuture) => [present, ...currentFuture]);
    isUndoRedoAction.current = true;
    lastPushTimeRef.current = 0;
    setPresent(previous);
    if (onRestore) onRestore(previous);
  }, [canUndo, past, present, onRestore]);

  const redo = useCallback(() => {
    if (!canRedo) return;
    const next = future[0];
    setFuture((currentFuture) => currentFuture.slice(1));
    setPast((currentPast) => [...currentPast, present]);
    isUndoRedoAction.current = true;
    lastPushTimeRef.current = 0;
    setPresent(next);
    if (onRestore) onRestore(next);
  }, [canRedo, future, present, onRestore]);

  const updatePresent = useCallback(
    (newDraftOrUpdater, recordHistory = true) => {
      const now = Date.now();
      setPresent((prevPresent) => {
        const nextPresent =
          typeof newDraftOrUpdater === 'function'
            ? newDraftOrUpdater(prevPresent)
            : newDraftOrUpdater;

        if (recordHistory && prevPresent && !isUndoRedoAction.current) {
          const shouldCoalesce = now - lastPushTimeRef.current < 800;
          lastPushTimeRef.current = now;

          if (!shouldCoalesce) {
            setPast((currentPast) => {
              const trimmed = currentPast.length >= 40 ? currentPast.slice(1) : currentPast;
              return [...trimmed, prevPresent];
            });
          }
          setFuture([]);
        }

        isUndoRedoAction.current = false;
        return nextPresent;
      });
    },
    []
  );

  // Global Keyboard Shortcuts: Ctrl+Z, Ctrl+Shift+Z / Ctrl+Y, Ctrl+S
  useEffect(() => {
    const handleKeyDown = (e) => {
      const isInput =
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target?.isContentEditable;

      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const modKey = isMac ? e.metaKey : e.ctrlKey;
      if (!modKey) return;

      const key = e.key.toLowerCase();
      if (key === 's') {
        e.preventDefault();
        if (onSave) onSave();
        return;
      }

      if (key === 'z' && !e.shiftKey) {
        if (!isInput && canUndo) {
          e.preventDefault();
          undo();
        }
      } else if ((key === 'z' && e.shiftKey) || key === 'y') {
        if (!isInput && canRedo) {
          e.preventDefault();
          redo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canUndo, canRedo, undo, redo, onSave]);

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
