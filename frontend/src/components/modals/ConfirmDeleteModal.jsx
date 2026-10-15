import React, { useEffect } from 'react';

export default function ConfirmDeleteModal({
  isOpen,
  title = 'Delete Resume',
  itemName = 'Resume',
  message,
  onConfirm,
  onCancel,
  isDeleting = false,
  error = '',
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && !isDeleting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isDeleting, onCancel]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={() => !isDeleting && onCancel()} role="dialog" aria-modal="true">
      <div className="modal-card confirm-delete-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="confirm-delete-icon-wrap">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            <line x1="10" y1="11" x2="10" y2="17" />
            <line x1="14" y1="11" x2="14" y2="17" />
          </svg>
        </div>

        <div className="confirm-delete-content">
          <h3>{title}</h3>
          <p className="confirm-delete-msg">
            {message || (
              <>
                Are you sure you want to permanently delete <strong className="delete-target-name">{itemName}</strong>? This action cannot be undone.
              </>
            )}
          </p>
        </div>

        {error && (
          <div className="modal-error-banner">
            <span>⚠️ {error}</span>
          </div>
        )}

        <div className="confirm-delete-actions">
          <button
            type="button"
            className="button secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="button danger delete-confirm-btn"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <span className="button-spinner" />
                <span>Deleting…</span>
              </>
            ) : (
              <span>Delete Resume</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
