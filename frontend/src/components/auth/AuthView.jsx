import React from 'react';
import Logo from '../common/Logo';
import { ErrorMessage } from '../common/NotificationToast';

export default function AuthView({
  authMode,
  setAuthMode,
  authForm,
  setAuthForm,
  authLoading,
  onSubmit,
  error,
  setError,
  googleLoaded,
  googleBtnRef,
  onGoogleRedirect,
  onGoogleDevSandbox,
}) {
  return (
    <main className="auth-layout">
      {/* Brand Hero Column */}
      <section className="auth-intro">
        <div className="auth-intro-brand">
          <Logo variant="full" size="large" />
        </div>

        <h1 className="auth-intro-title">
          Build resumes engineered to beat the ATS and win interviews.
        </h1>
        <p className="auth-intro-lead">
          Transform draft bullets into quantifiable Google XYZ accomplishments, match real job requisitions, and export to 5 recruiter-approved templates.
        </p>

        <div className="auth-highlights">
          <div className="highlight-card">
            <div className="highlight-icon">✨</div>
            <div className="highlight-content">
              <strong>Grounded STAR / Google XYZ Engine</strong>
              <span>Converts passive duties into verifiable metric achievements without hallucinating credentials.</span>
            </div>
          </div>

          <div className="highlight-card">
            <div className="highlight-icon">🎯</div>
            <div className="highlight-content">
              <strong>Explainable ATS Job Matcher</strong>
              <span>Scans requisitions against 1,200+ industry frameworks and computes real-time keyword coverage.</span>
            </div>
          </div>

          <div className="highlight-card">
            <div className="highlight-icon">📄</div>
            <div className="highlight-content">
              <strong>5 Recruiter-Approved Layouts</strong>
              <span>Pixel-perfect high-DPI visual PDF exports and ATS compliant plain-text versions.</span>
            </div>
          </div>
        </div>
      </section>

      {/* Auth Card Column (Sign In / Register) */}
      <section className="auth-card-wrapper">
        <div className="auth-card">
          <div className="auth-card-top">
            <Logo variant="full" size="small" className="auth-card-mini-brand" />
            <h2>{authMode === 'login' ? 'Welcome Back' : 'Create Free Account'}</h2>
            <p className="auth-subtitle">
              {authMode === 'login'
                ? 'Sign in to access your resumes, ATS audits, and AI tools.'
                : 'Get started in seconds. No credit card required.'}
            </p>
          </div>

          <ErrorMessage>{error}</ErrorMessage>

          {/* Google One-Tap / Identity Services Button */}
          <div className="google-auth-container">
            <div ref={googleBtnRef} className="google-identity-btn-slot" />

            {/* Fallback button if Google script is loading or blocked by ad-blocker */}
            {!googleLoaded && (
              <button
                className="google-auth-button-custom"
                type="button"
                onClick={onGoogleRedirect}
                disabled={authLoading}
              >
                <svg className="google-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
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
                <span>Continue with Google</span>
              </button>
            )}

            {/* Local Development Sandbox Fast-Bypass Button */}
            <div className="sandbox-login-wrap">
              <button
                type="button"
                className="dev-sandbox-btn"
                onClick={onGoogleDevSandbox}
                disabled={authLoading}
                title="Bypass cloud OAuth and login as Alex Rivers immediately"
              >
                <span>⚡ Test Google Sign-In (Local Dev Sandbox)</span>
              </button>
            </div>
          </div>

          <div className="auth-separator">
            <span>or continue with email</span>
          </div>

          {/* Email / Password Form */}
          <form className="auth-form" onSubmit={onSubmit}>
            {authMode === 'register' && (
              <>
                <label>
                  <span>Full Name</span>
                  <input
                    required
                    value={authForm.fullName}
                    onChange={(e) => setAuthForm({ ...authForm, fullName: e.target.value })}
                    placeholder="e.g. Alex Morgan"
                    autoComplete="name"
                  />
                </label>
                <label>
                  <span>Target Role</span>
                  <input
                    value={authForm.targetRole}
                    onChange={(e) => setAuthForm({ ...authForm, targetRole: e.target.value })}
                    placeholder="e.g. Senior Software Engineer"
                  />
                </label>
              </>
            )}

            <label>
              <span>Username</span>
              <input
                required
                value={authForm.username}
                onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                placeholder="alexmorgan"
                autoComplete="username"
              />
            </label>

            {authMode === 'register' && (
              <label>
                <span>Email Address</span>
                <input
                  type="email"
                  required
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  placeholder="alex@example.com"
                  autoComplete="email"
                />
              </label>
            )}

            <label>
              <span>Password</span>
              <input
                type="password"
                required
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                placeholder="••••••••••••"
                autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
              />
            </label>

            <button
              className="button primary auth-submit-btn"
              type="submit"
              disabled={authLoading}
            >
              {authLoading
                ? 'Processing…'
                : authMode === 'login'
                ? 'Sign In to Workspace'
                : 'Create Account & Start Building'}
            </button>
          </form>

          {/* Toggle Login / Register */}
          <div className="auth-toggle-row">
            <span>
              {authMode === 'login' ? "Don't have an account yet?" : 'Already have an account?'}
            </span>
            <button
              type="button"
              className="auth-toggle-btn"
              onClick={() => {
                setError('');
                setAuthMode(authMode === 'login' ? 'register' : 'login');
              }}
            >
              {authMode === 'login' ? 'Create an account' : 'Sign in'}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
