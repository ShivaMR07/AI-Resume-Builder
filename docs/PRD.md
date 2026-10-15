# Product Requirements Document (PRD)
## ResumePilot AI — Intelligent Resume Workspace & ATS Scanner

---

### 1. Document Overview
This document specifies the functional, algorithmic, and non-functional product requirements for ResumePilot AI, a next-generation SaaS application designed for creating, optimizing, and tracking job-winning resumes.

---

### 2. Product Epics & Functional Requirements

#### Epic 1: Authentication, Privacy & Account Isolation
- **FR-1.1**: Email & Password Registration with validation (minimum 8 characters, valid email regex, sanitized username 3-32 characters).
- **FR-1.2**: Session Management via JWT signed with minimum 32-character HMAC secret key, defaulting to a 7-day expiration.
- **FR-1.3**: Cryptographic Token Invalidation via `tokenVersion` counter incremented upon logout.
- **FR-1.4**: Multi-Tenant Isolation: Every query scoped by `userId`. Cross-account resume viewing, updating, or deletion returns HTTP 404 or 401.
- **FR-1.5**: User Profile Management: Store default candidate details (full name, target role, phone, location, portfolio website) and optional encrypted/masked Bring-Your-Own-Key (BYOK) OpenAI API keys.

#### Epic 2: Visual Resume Studio & Live Preview
- **FR-2.1**: Responsive 2-column workspace featuring an interactive tabbed editor on the left and a real-time reactive preview on the right.
- **FR-2.2**: Template Engine: 5 ATS-compliant templates:
  - `modern`: Dual-column layout with left branding sidebar.
  - `classic`: Traditional single-column corporate serif layout.
  - `minimal`: High-whitespace editorial typography.
  - `tech`: Terminal code aesthetic with dense technical skills matrix.
  - `executive`: Contrast header banner with executive dual-column competencies.
- **FR-2.3**: Customization Controls:
  - Curated color palette (Indigo, Sapphire, Teal, Ruby, Emerald, Amber, Dark Slate).
  - Font families (Inter, Outfit, Merriweather, JetBrains Mono).
  - Spacing density (Compact, Normal, Relaxed).
  - Section visibility toggles.
- **FR-2.4**: Drag-free, structured array editing for Work Experience, Education, Projects, Skills, Certifications, and Honors.
- **FR-2.5**: One-click Resume Duplication: Create a cloned version titled `Copy of [Name]` for A/B testing different roles.

#### Epic 3: AI Assistant & Grounded STAR Polish
- **FR-3.1**: **STAR / Google XYZ Bullet Optimizer**:
  - Rewrites draft bullets into the formula: *"Accomplished [X] as measured by [Y] by doing [Z]"*.
  - Eliminates passive openers ("worked on", "helped to", "responsible for") in favor of high-impact past-tense action verbs.
  - Integrates quantifiable metric placeholders (e.g., latency reduction %, conversion uplift, ARR impact).
- **FR-3.2**: **Executive Summary Generator**:
  - Synthesizes candidate experience, recent titles, and listed technical competencies into a grounded, 3-to-4 sentence summary tailored to the target role.
- **FR-3.3**: **In-Demand Skill Recommender**:
  - Analyzes the target job role and suggests complementary hard and soft skills. Click-to-add interactive badge interface.
- **FR-3.4**: **Guardrails & Anti-Hallucination Framework**:
  - System prompts strictly forbid fabricating employer names, college degrees, dates, or non-verifiable metrics.
  - Resilient local deterministic rule-based NLP fallback engine that activates seamlessly if external LLM APIs are unconfigured, rate-limited, or encounter network errors.

#### Epic 4: ATS Scanner & Job Description Matcher
- **FR-4.1**: Input Job Description: Accept raw text of any job requisition (minimum 20 characters).
- **FR-4.2**: Deterministic Token & Skill Extraction: Compare candidate resume tokens against recognized ontology of 1,200+ industry frameworks, programming languages, and competencies.
- **FR-4.3**: Explainable Weighted ATS Score (0 - 100):
  - **Keyword Match (35%)**: Frequency coverage of non-stopword requisition terms.
  - **Skills Match (25%)**: Ratio of required technical and domain skills present in resume.
  - **Experience Depth (20%)**: Career timeline breadth and bullet volume.
  - **Formatting & Sections (10%)**: Presence of standardized contact, summary, education, and experience headers.
  - **Measurable Metrics (10%)**: Proportion of experience bullets featuring verifiable numeric indicators.
- **FR-4.4**: Missing Keyword Chips: Display unrepresented keywords with one-click "+ Add to Skills" functionality.
- **FR-4.5**: Actionable Prioritized Recommendations: Category-specific guidance (Skills Match, Quantifiable Metrics, Executive Summary).

#### Epic 5: Reliable Multi-Format Export Pipeline
- **FR-5.1**: **Visual High-Fidelity PDF Export**:
  - Render exact CSS styling, typography, colors, and layout at 2x resolution via `html2canvas` and `jsPDF`.
  - Automatic page height calculation and multi-page A4 splitting.
- **FR-5.2**: **Clean Plain-Text ATS Export**:
  - Backend-generated ASCII text representation formatted with standardized all-caps headers and bullet characters, guaranteeing 100% readability across legacy parser gateways.
- **FR-5.3**: **Browser-Native Vector Print**:
  - Dedicated `@media print` stylesheets stripping navigation elements for crisp vector print-to-PDF.

---

### 3. Non-Functional Requirements (NFRs)

| Category | Requirement | Target Metric |
| :--- | :--- | :--- |
| **Performance** | API CRUD Response Time | p95 < 200ms |
| **AI Latency** | Bullet optimization & summary generation | p95 < 3.5s (LLM) / < 50ms (Fallback Engine) |
| **Availability** | Server Uptime SLA | 99.9% uptime |
| **Security** | Password Storage & Token Protection | Bcrypt salt rounds 12; Rate limiting on auth & AI endpoints |
| **Accessibility** | Visual Contrast & Keyboard Navigation | WCAG 2.1 AA Compliance; Visible focus rings |
| **Data Privacy** | Secret & API Key Sanitization | Masked client keys; Zero external telemetry leak |
