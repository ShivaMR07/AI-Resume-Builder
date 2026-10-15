import React from 'react';

export function NotificationToast({ notice, error, onClearError }) {
  if (!notice && !error) return null;

  return (
    <div className="toast-container" role="region" aria-label="Notifications">
      {notice && (
        <div className="toast-item toast-notice" role="status">
          <span className="toast-icon">✓</span>
          <span className="toast-message">{notice}</span>
        </div>
      )}
      {error && (
        <div className="toast-item toast-error" role="alert">
          <span className="toast-icon">⚠</span>
          <span className="toast-message">{error}</span>
          {onClearError && (
            <button className="toast-close" onClick={onClearError} aria-label="Close notification">×</button>
          )}
        </div>
      )}
    </div>
  );
}

export function ErrorMessage({ children }) {
  if (!children) return null;
  return (
    <div className="form-error" role="alert">
      <span className="error-icon">⚠</span>
      <span>{children}</span>
    </div>
  );
}

export function WorkspaceUnavailable({ error, onRetry, onLogout }) {
  return (
    <main className="auth-layout">
      <section className="auth-card error-card">
        <div className="error-card-badge">Connection Issue</div>
        <h1>Workspace Unavailable</h1>
        <ErrorMessage>{error}</ErrorMessage>
        <p className="muted">
          Your saved resumes and credentials are secure. Check your connection to the API server and try again.
        </p>
        <div className="error-card-actions">
          <button className="button primary full-width" type="button" onClick={onRetry}>
            Try again
          </button>
          <button className="button ghost full-width" type="button" onClick={onLogout}>
            Sign out
          </button>
        </div>
      </section>
    </main>
  );
}

export default NotificationToast;
