import React from 'react';
import Logo from '../common/Logo';

export default function Topbar({
  activeTab,
  setActiveTab,
  resumesCount = 0,
  hasDraft = false,
  hasUnsavedChanges = false,
  atsScore = null,
  user = null,
  onLogout,
}) {
  const userFullName = user?.profile?.fullName?.trim();
  const username = user?.username?.trim();
  const userDisplayName = userFullName || username || 'User';
  const avatarChar = userDisplayName.charAt(0).toUpperCase();

  return (
    <header className="topbar">
      {/* Brand Logo with Document and Orbit icon */}
      <div className="topbar-brand">
        <button
          className="brand-button"
          type="button"
          onClick={() => setActiveTab('dashboard')}
          title="Return to Dashboard"
          aria-label="ResumePilot AI Dashboard"
        >
          <Logo variant="navbar" />
        </button>
      </div>

      {/* Main Navigation Tabs */}
      <nav className="topbar-nav" aria-label="Main Navigation">
        <button
          className={`nav-tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          type="button"
          onClick={() => setActiveTab('dashboard')}
        >
          <span className="nav-tab-icon" aria-hidden="true">📑</span>
          <span className="nav-tab-label">Resumes</span>
          <span className="nav-tab-badge">{resumesCount}</span>
        </button>

        <button
          className={`nav-tab-btn ${activeTab === 'editor' ? 'active' : ''}`}
          type="button"
          disabled={!hasDraft}
          onClick={() => setActiveTab('editor')}
          title={!hasDraft ? 'Select or create a resume first' : 'Resume Studio Editor'}
        >
          <span className="nav-tab-icon" aria-hidden="true">✏️</span>
          <span className="nav-tab-label">Studio Editor</span>
          {hasUnsavedChanges && (
            <span className="unsaved-dot" title="Unsaved changes in draft">●</span>
          )}
        </button>

        <button
          className={`nav-tab-btn ${activeTab === 'ats-scanner' ? 'active' : ''}`}
          type="button"
          onClick={() => setActiveTab('ats-scanner')}
        >
          <span className="nav-tab-icon" aria-hidden="true">🎯</span>
          <span className="nav-tab-label">ATS Matcher</span>
          {typeof atsScore === 'number' && (
            <span
              className={`nav-tab-score-badge ${
                atsScore >= 80 ? 'score-high' : atsScore >= 60 ? 'score-mid' : 'score-low'
              }`}
            >
              {atsScore}%
            </span>
          )}
        </button>

        <button
          className={`nav-tab-btn ${activeTab === 'templates' ? 'active' : ''}`}
          type="button"
          onClick={() => setActiveTab('templates')}
        >
          <span className="nav-tab-icon" aria-hidden="true">🎨</span>
          <span className="nav-tab-label">Templates</span>
        </button>

        <button
          className={`nav-tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
          type="button"
          onClick={() => setActiveTab('settings')}
        >
          <span className="nav-tab-icon" aria-hidden="true">⚙️</span>
          <span className="nav-tab-label">Settings</span>
        </button>
      </nav>

      {/* User Profile & Session Controls */}
      <div className="topbar-user">
        <div className="user-profile-badge" title={`Signed in as ${userDisplayName}`}>
          <div className="user-avatar-container">
            {user?.avatar && (
              <img
                src={user.avatar}
                alt=""
                className="user-avatar-img"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            )}
            <div className="user-avatar-fallback">{avatarChar}</div>
          </div>

          <div className="user-meta">
            <span className="user-name">{userDisplayName}</span>
            {user?.authProvider === 'google' && (
              <span className="google-badge" title="Authenticated with Google OAuth 2.0">
                <svg className="google-tiny-icon" viewBox="0 0 24 24" width="12" height="12">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                Google
              </span>
            )}
          </div>
        </div>

        <button
          className="button secondary signout-btn"
          type="button"
          onClick={onLogout}
          aria-label="Sign out of account"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
