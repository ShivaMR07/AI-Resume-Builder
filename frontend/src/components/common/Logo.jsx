import React from 'react';

/**
 * AI Resume Builder - Document-and-Orbit Logo Component
 * Renders the official sharp, responsive SVG brand mark and typography.
 * Supports: 'icon' | 'navbar' | 'full'
 */
export default function Logo({ variant = 'navbar', size = 'normal', className = '' }) {
  // Document and Orbit SVG Emblem
  const Emblem = ({ width = 36, height = 36 }) => (
    <div
      className="logo-emblem-wrapper"
      style={{
        width: `${width}px`,
        height: `${height}px`,
        minWidth: `${width}px`,
      }}
    >
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="logo-svg-emblem"
        width={width}
        height={height}
        aria-hidden="true"
      >
        <defs>
          {/* Gradients */}
          <linearGradient id="docGrad" x1="12" y1="8" x2="36" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#4f46e5" />
          </linearGradient>
          <linearGradient id="docFold" x1="28" y1="8" x2="36" y2="16" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#c7d2fe" />
            <stop offset="100%" stopColor="#a5b4fc" />
          </linearGradient>
          <linearGradient id="orbitGrad" x1="4" y1="44" x2="44" y2="4" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06b6d4" />
            <stop offset="50%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
          <linearGradient id="nodeGrad" x1="38" y1="12" x2="42" y2="16" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#818cf8" />
          </linearGradient>
          <filter id="glowFilter" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Ambient Glow */}
        <circle cx="24" cy="24" r="18" fill="url(#orbitGrad)" opacity="0.15" filter="url(#glowFilter)" />

        {/* Back of Orbital Ellipse */}
        <path
          d="M 6 34 C 4 24 16 12 34 10 C 44 8 46 16 42 22"
          stroke="url(#orbitGrad)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="4 2"
          opacity="0.45"
        />

        {/* Resume Document Body */}
        <path
          d="M 14 10 C 14 8.895 14.895 8 16 8 L 28 8 L 34 14 L 34 38 C 34 39.105 33.105 40 32 40 L 16 40 C 14.895 40 14 39.105 14 38 Z"
          fill="url(#docGrad)"
          stroke="#a5b4fc"
          strokeWidth="1.2"
          strokeOpacity="0.6"
        />

        {/* Folded Top-Right Corner */}
        <path
          d="M 28 8 L 28 14 C 28 14 28 14 28 14 L 34 14 Z"
          fill="url(#docFold)"
        />

        {/* Document Content Skeleton Lines */}
        {/* Name / Title header bar */}
        <rect x="18" y="14" width="7" height="2.5" rx="1.25" fill="#ffffff" opacity="0.9" />
        {/* Summary lines */}
        <rect x="18" y="20" width="12" height="1.8" rx="0.9" fill="#e0e7ff" opacity="0.8" />
        <rect x="18" y="24" width="10" height="1.8" rx="0.9" fill="#e0e7ff" opacity="0.6" />
        {/* Bullet points */}
        <circle cx="19" cy="29.5" r="1" fill="#38bdf8" />
        <rect x="22" y="28.5" width="8" height="1.8" rx="0.9" fill="#e0e7ff" opacity="0.75" />
        <circle cx="19" cy="34" r="1" fill="#38bdf8" />
        <rect x="22" y="33" width="9" height="1.8" rx="0.9" fill="#e0e7ff" opacity="0.75" />

        {/* Front of Orbital Ellipse (Loops in front of document) */}
        <path
          d="M 42 22 C 40 28 28 40 12 40 C 4 40 4 32 8 26"
          stroke="url(#orbitGrad)"
          strokeWidth="2.4"
          strokeLinecap="round"
          filter="url(#glowFilter)"
        />

        {/* Orbiting Satellite Node / Sparkle */}
        <circle cx="39.5" cy="18" r="3" fill="url(#nodeGrad)" filter="url(#glowFilter)" />
        <circle cx="39.5" cy="18" r="1.5" fill="#ffffff" />

        {/* Secondary Micro-Node */}
        <circle cx="10" cy="37" r="1.8" fill="#38bdf8" filter="url(#glowFilter)" />
      </svg>
    </div>
  );

  // Variant: Icon Only
  if (variant === 'icon') {
    const dim = size === 'large' ? 48 : size === 'small' ? 28 : 36;
    return (
      <div className={`logo-component logo-icon-only ${className}`}>
        <Emblem width={dim} height={dim} />
      </div>
    );
  }

  // Variant: Navbar Logo
  if (variant === 'navbar') {
    return (
      <div className={`logo-component logo-navbar ${className}`}>
        <Emblem width={34} height={34} />
        <div className="logo-text-wrap">
          <span className="logo-brand-name">
            ResumePilot
            <span className="logo-ai-pill">AI</span>
          </span>
          <span className="logo-tagline-sub">ATS Resume Studio</span>
        </div>
      </div>
    );
  }

  // Variant: Full Brand Presentation (Landing Hero & Auth)
  const fullDim = size === 'small' ? 42 : 54;
  return (
    <div className={`logo-component logo-full ${size === 'large' ? 'logo-large' : ''} ${className}`}>
      <div className="logo-full-badge">
        <Emblem width={fullDim} height={fullDim} />
      </div>
      <div className="logo-full-typography">
        <div className="logo-full-title-row">
          <span className="logo-full-title">ResumePilot</span>
          <span className="logo-full-ai-pill">AI</span>
        </div>
        <p className="logo-full-subtitle">Intelligent ATS Resume &amp; Career Suite</p>
      </div>
    </div>
  );
}
