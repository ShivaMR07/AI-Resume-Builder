import React, { useState, useEffect } from 'react';

export default function SettingsView({ user, onSaveProfile, busy }) {
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    targetRole: '',
    phone: '',
    location: '',
    website: '',
    bio: '',
    byokApiKey: '',
    clearApiKey: false,
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [showApiKey, setShowApiKey] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setProfileForm((curr) => ({
        ...curr,
        fullName: user.profile?.fullName || '',
        targetRole: user.profile?.targetRole || '',
        phone: user.profile?.phone || '',
        location: user.profile?.location || '',
        website: user.profile?.website || '',
        bio: user.profile?.bio || '',
        byokApiKey: '',
        clearApiKey: false,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      }));
    }
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setSaveSuccess('');

    // If attempting password change, validate match & length
    if (profileForm.newPassword || profileForm.currentPassword) {
      if (!profileForm.currentPassword) {
        setPasswordError('Please enter your current password to set a new password.');
        return;
      }
      if (profileForm.newPassword.length < 8) {
        setPasswordError('New password must be at least 8 characters long.');
        return;
      }
      if (profileForm.newPassword !== profileForm.confirmPassword) {
        setPasswordError('New passwords do not match.');
        return;
      }
    }

    try {
      const payload = {
        fullName: profileForm.fullName,
        targetRole: profileForm.targetRole,
        phone: profileForm.phone,
        location: profileForm.location,
        website: profileForm.website,
        bio: profileForm.bio,
      };

      if (profileForm.clearApiKey) {
        payload.clearApiKey = true;
      } else if (profileForm.byokApiKey.trim()) {
        payload.byokApiKey = profileForm.byokApiKey.trim();
      }

      if (profileForm.newPassword && profileForm.currentPassword) {
        payload.currentPassword = profileForm.currentPassword;
        payload.newPassword = profileForm.newPassword;
      }

      await onSaveProfile(payload);
      setSaveSuccess('Profile defaults and AI settings saved securely.');
      setProfileForm((curr) => ({
        ...curr,
        byokApiKey: '',
        clearApiKey: false,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      }));
      setTimeout(() => setSaveSuccess(''), 4000);
    } catch {
      // Error is caught and surfaced through global notification
    }
  };

  const handleRemoveApiKey = () => {
    setProfileForm((curr) => ({
      ...curr,
      byokApiKey: '',
      clearApiKey: true,
    }));
  };

  const isGoogleUser = user?.authProvider === 'google';
  const hasCustomKey = Boolean(user?.profile?.hasCustomApiKey) && !profileForm.clearApiKey;

  return (
    <section className="workspace settings-workspace">
      {/* Page Heading */}
      <div className="page-heading">
        <div>
          <p className="eyebrow">ACCOUNT &amp; AI PREFERENCES</p>
          <h1>User Profile &amp; Settings</h1>
          <p className="muted">
            Configure your candidate profile defaults, customize AI engine parameters, and manage account security.
          </p>
        </div>
      </div>

      <div className="settings-container">
        {/* Main Settings Form */}
        <form className="settings-main-form" onSubmit={handleProfileSubmit}>
          {saveSuccess && (
            <div className="settings-alert-banner success">
              <span className="alert-icon">✓</span>
              <span>{saveSuccess}</span>
            </div>
          )}

          {passwordError && (
            <div className="settings-alert-banner danger">
              <span className="alert-icon">⚠️</span>
              <span>{passwordError}</span>
            </div>
          )}

          {/* CARD 1: CANDIDATE PROFILE DEFAULTS */}
          <div className="settings-card">
            <div className="settings-card-header">
              <div className="settings-icon-badge user-badge">👤</div>
              <div className="settings-card-header-text">
                <h3>Candidate Profile Defaults</h3>
                <p className="field-help">
                  These verified details automatically pre-fill new resumes created from scratch and calibrate our ATS keyword matching engine.
                </p>
              </div>
            </div>

            {/* Row 1: Name and Target Role */}
            <div className="field-row-2col">
              <div className="settings-form-group">
                <label className="settings-field-label" htmlFor="settings-fullName">
                  Full Name
                </label>
                <input
                  id="settings-fullName"
                  type="text"
                  className="settings-input"
                  value={profileForm.fullName}
                  onChange={(e) =>
                    setProfileForm((curr) => ({ ...curr, fullName: e.target.value }))
                  }
                  placeholder="e.g. Alex Morgan"
                />
              </div>

              <div className="settings-form-group">
                <label className="settings-field-label" htmlFor="settings-targetRole">
                  Target Job Title
                </label>
                <input
                  id="settings-targetRole"
                  type="text"
                  className="settings-input"
                  value={profileForm.targetRole}
                  onChange={(e) =>
                    setProfileForm((curr) => ({ ...curr, targetRole: e.target.value }))
                  }
                  placeholder="e.g. Senior Software Engineer"
                />
              </div>
            </div>

            {/* Row 2: Phone and Location */}
            <div className="field-row-2col">
              <div className="settings-form-group">
                <label className="settings-field-label" htmlFor="settings-phone">
                  Phone Number
                </label>
                <input
                  id="settings-phone"
                  type="tel"
                  className="settings-input"
                  value={profileForm.phone}
                  onChange={(e) =>
                    setProfileForm((curr) => ({ ...curr, phone: e.target.value }))
                  }
                  placeholder="+91-1234567890"
                />
                <span className="settings-hint">Include country code for ATS international recruiter compliance.</span>
              </div>

              <div className="settings-form-group">
                <label className="settings-field-label" htmlFor="settings-location">
                  Location / City, Country
                </label>
                <input
                  id="settings-location"
                  type="text"
                  className="settings-input"
                  value={profileForm.location}
                  onChange={(e) =>
                    setProfileForm((curr) => ({ ...curr, location: e.target.value }))
                  }
                  placeholder="e.g. San Francisco, CA or Bengaluru, India"
                />
                <span className="settings-hint">Primary hiring market or Remote preference.</span>
              </div>
            </div>

            {/* Row 3: Website and Account Email */}
            <div className="field-row-2col">
              <div className="settings-form-group">
                <label className="settings-field-label" htmlFor="settings-website">
                  Portfolio / LinkedIn / GitHub URL
                </label>
                <input
                  id="settings-website"
                  type="url"
                  className="settings-input"
                  value={profileForm.website}
                  onChange={(e) =>
                    setProfileForm((curr) => ({ ...curr, website: e.target.value }))
                  }
                  placeholder="https://linkedin.com/in/username"
                />
              </div>

              <div className="settings-form-group">
                <label className="settings-field-label" htmlFor="settings-email">
                  Registered Account Email
                  <span className="label-badge-muted">Read-Only</span>
                </label>
                <input
                  id="settings-email"
                  type="email"
                  className="settings-input input-readonly"
                  value={user?.email || ''}
                  readOnly
                  disabled
                />
              </div>
            </div>

            {/* Row 4: Bio */}
            <div className="settings-form-group">
              <label className="settings-field-label" htmlFor="settings-bio">
                Professional Bio
              </label>
              <textarea
                id="settings-bio"
                rows="3"
                className="settings-textarea"
                value={profileForm.bio}
                onChange={(e) =>
                  setProfileForm((curr) => ({ ...curr, bio: e.target.value }))
                }
                placeholder="Brief summary of your professional expertise, technical leadership, and career trajectory..."
              />
              <span className="settings-hint">Pre-fills the executive summary in newly generated blank resumes.</span>
            </div>
          </div>

          {/* CARD 2: AI ENGINE CONFIGURATION (BYOK) */}
          <div className="settings-card">
            <div className="settings-card-header">
              <div className="settings-icon-badge ai-badge">⚡</div>
              <div className="settings-card-header-text">
                <h3>AI Engine Configuration</h3>
                <p className="field-help">
                  ResumePilot AI offers zero-latency deterministic STAR generation and optional Bring-Your-Own-Key (BYOK) integration for personal OpenAI accounts.
                </p>
              </div>
            </div>

            {/* Live Engine Status Hero Banner */}
            <div className={`engine-status-hero ${hasCustomKey ? 'byok' : 'builtin'}`}>
              <div className="engine-status-left">
                <div className="engine-status-pulse">
                  <span className={`status-beacon ${hasCustomKey ? 'beacon-emerald' : 'beacon-cyan'}`} />
                </div>
                <div>
                  <h4 className="engine-status-title">
                    {hasCustomKey ? 'Personal OpenAI Engine (BYOK)' : 'Built-in STAR & ATS Engine'}
                  </h4>
                  <p className="engine-status-desc">
                    {hasCustomKey
                      ? 'AI generation queries are routed securely through your personal OpenAI API key via LangChain.'
                      : 'Deterministic STAR generation, ATS scanner, and resume parsing are active with zero external keys required.'}
                  </p>
                </div>
              </div>
              <div className="engine-status-right">
                <span className={`engine-badge ${hasCustomKey ? 'badge-emerald' : 'badge-cyan'}`}>
                  {hasCustomKey ? 'Custom Key Active' : 'Zero-Setup Built-in'}
                </span>
              </div>
            </div>

            {/* Custom Key Input & Management */}
            <div className="settings-form-group">
              <label className="settings-field-label" htmlFor="byok-api-key">
                Custom OpenAI API Key (Optional)
                {hasCustomKey && (
                  <span className="key-active-indicator">● Active: sk-••••••••</span>
                )}
              </label>

              <div className="api-key-input-row">
                <input
                  id="byok-api-key"
                  type={showApiKey ? 'text' : 'password'}
                  className="settings-input api-key-field"
                  placeholder={
                    hasCustomKey
                      ? '•••••••••••••••••••••••••••••••• (Encrypted & Active)'
                      : 'sk-proj-...'
                  }
                  value={profileForm.byokApiKey}
                  onChange={(e) =>
                    setProfileForm((curr) => ({
                      ...curr,
                      byokApiKey: e.target.value,
                      clearApiKey: false,
                    }))
                  }
                  autoComplete="off"
                  spellCheck="false"
                />
                <button
                  type="button"
                  className="button secondary sm key-visibility-btn"
                  onClick={() => setShowApiKey(!showApiKey)}
                  title={showApiKey ? 'Hide secret key' : 'Show secret key'}
                >
                  {showApiKey ? 'Hide' : 'Show'}
                </button>
                {hasCustomKey && (
                  <button
                    type="button"
                    className="button ghost sm remove-key-btn"
                    onClick={handleRemoveApiKey}
                    title="Remove custom key and revert to built-in deterministic engine"
                  >
                    Remove Key
                  </button>
                )}
              </div>

              {profileForm.clearApiKey && (
                <div className="field-alert-box warning">
                  <span>⚠️ Custom API key will be deleted upon saving. The system will revert to the built-in deterministic engine.</span>
                </div>
              )}

              <p className="settings-hint">
                Note: Personal OpenAI API keys require an active billing credit balance on platform.openai.com. Leave blank to use the built-in deterministic engine.
              </p>
            </div>
          </div>

          {/* CARD 3: SECURITY & PASSWORD (FOR LOCAL ACCOUNTS) */}
          {!isGoogleUser && (
            <div className="settings-card">
              <div className="settings-card-header">
                <div className="settings-icon-badge security-badge">🔒</div>
                <div className="settings-card-header-text">
                  <h3>Change Account Password</h3>
                  <p className="field-help">Update your login password. Leave blank if you do not wish to change it.</p>
                </div>
              </div>

              <div className="field-row-2col">
                <div className="settings-form-group">
                  <label className="settings-field-label" htmlFor="current-pw">
                    Current Password
                  </label>
                  <input
                    id="current-pw"
                    type="password"
                    className="settings-input"
                    value={profileForm.currentPassword}
                    onChange={(e) =>
                      setProfileForm((curr) => ({ ...curr, currentPassword: e.target.value }))
                    }
                    placeholder="Enter current password"
                  />
                </div>

                <div className="settings-form-group">
                  <label className="settings-field-label" htmlFor="new-pw">
                    New Password
                  </label>
                  <input
                    id="new-pw"
                    type="password"
                    className="settings-input"
                    value={profileForm.newPassword}
                    onChange={(e) =>
                      setProfileForm((curr) => ({ ...curr, newPassword: e.target.value }))
                    }
                    placeholder="Minimum 8 characters"
                  />
                </div>
              </div>

              {profileForm.newPassword && (
                <div className="settings-form-group">
                  <label className="settings-field-label" htmlFor="confirm-pw">
                    Confirm New Password
                  </label>
                  <input
                    id="confirm-pw"
                    type="password"
                    className="settings-input"
                    value={profileForm.confirmPassword}
                    onChange={(e) =>
                      setProfileForm((curr) => ({ ...curr, confirmPassword: e.target.value }))
                    }
                    placeholder="Re-enter new password to confirm"
                  />
                </div>
              )}
            </div>
          )}

          {/* Action Footer */}
          <div className="settings-form-actions">
            <button className="button primary settings-save-btn" type="submit" disabled={busy}>
              {busy ? (
                <>
                  <span className="button-spinner" />
                  <span>Saving Settings…</span>
                </>
              ) : (
                <span>Save Profile &amp; Settings</span>
              )}
            </button>
          </div>
        </form>

        {/* Sidebar Account Overview Card */}
        <div className="settings-sidebar">
          <div className="settings-card account-summary-card">
            <div className="account-meta-header">
              <div className="account-avatar-circle">
                {user?.avatar ? (
                  <img src={user.avatar} alt="User Avatar" className="avatar-img" />
                ) : (
                  <span>{(user?.profile?.fullName || user?.username || 'U').charAt(0).toUpperCase()}</span>
                )}
              </div>
              <div className="account-avatar-meta">
                <h4>{user?.profile?.fullName || user?.username || 'User Profile'}</h4>
                <p className="account-handle">@{user?.username || 'candidate'}</p>
              </div>
            </div>

            <div className="settings-divider" />

            <div className="meta-item">
              <span className="muted">Email</span>
              <strong className="meta-val">{user?.email || 'N/A'}</strong>
            </div>

            <div className="meta-item">
              <span className="muted">Sign-in Method</span>
              <span className="auth-badge-pill">
                {isGoogleUser ? 'Google OAuth 2.0' : 'Email & Password'}
              </span>
            </div>

            <div className="meta-item">
              <span className="muted">AI Engine</span>
              <span className="muted-highlight">
                {hasCustomKey ? 'OpenAI (BYOK)' : 'Built-in STAR'}
              </span>
            </div>

            <div className="meta-item">
              <span className="muted">Account Status</span>
              <span className="status-secure">
                <span className="status-dot green" /> Active &amp; Verified
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
