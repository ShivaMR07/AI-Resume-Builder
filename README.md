# ResumePilot AI — Enterprise Resume Studio & ATS Matcher

> An account-based, privacy-first SaaS platform designed to build, audit, and tailor interview-winning resumes using LangChain-orchestrated LLM models, a deterministic STAR/ATS engine, and pixel-perfect PDF export.

[![Node.js CI](https://img.shields.io/badge/Node.js-v20%2B-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.3-blue.svg)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-5.2-lightgrey.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%209-brightgreen.svg)](https://www.mongodb.com/)
[![LangChain](https://img.shields.io/badge/LangChain-Core%20%26%20OpenAI-purple.svg)](https://js.langchain.com/)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](LICENSE)

---

## 📌 Table of Contents
- [Overview & Architecture](#-overview--architecture)
- [Key Features](#-key-features)
- [Engineering Documentation](#-engineering-documentation)
- [Requirements](#-requirements)
- [Quick Start Guide](#-quick-start-guide)
- [Environment Configuration](#-environment-configuration)
- [API Reference](#-api-reference)
- [Testing & Quality Assurance](#-testing--quality-assurance)
- [Deployment & Production Topology](#-deployment--production-topology)

---

## 🚀 Overview & Architecture

Modern Applicant Tracking Systems (ATS) automatically filter out over 75% of candidate resumes prior to human recruiter review due to keyword absence, weak action verbs, lack of quantifiable metrics, or complex layout parsing failures.

**ResumePilot AI** bridges this gap by combining:
1. **Interactive Resume Studio**: Split-screen reactive workspace with live document preview and real-time template switching across 5 ATS-approved layouts.
2. **LangChain & Grounded STAR Engine**: Transforms passive descriptions into Google XYZ achievement bullets (*"Accomplished [X] as measured by [Y] by doing [Z]"*) with strict anti-hallucination guardrails and resilient deterministic offline fallbacks.
3. **Explainable ATS Job Matcher**: Real-time parser extracting keywords and competencies from target job requisitions, computing an explainable 0–100 score with one-click keyword gap remediation.
4. **Reliable Dual-Format Export**: High-resolution 2x visual canvas PDF export (`html2canvas` + `jsPDF`) and clean ASCII plain text export for legacy enterprise job gateways.

---

## ✨ Key Features

- **Google XYZ / STAR Bullet Optimizer**: Rewrites weak draft bullets into metric-driven accomplishments using high-impact past-tense action verbs.
- **Explainable ATS Scorer**: Evaluates resumes across 5 weighted criteria:
  - Keyword Match (35%)
  - Skills Coverage (25%)
  - Experience Depth (20%)
  - Formatting Compliance (10%)
  - Quantifiable Metrics (10%)
- **5 Recruiter-Approved Templates**:
  - `Modern Accent`: Dual-column layout with left branding sidebar (Tech & Engineering).
  - `Classic Corporate`: Traditional single-column serif presentation (Finance, Consulting, Law).
  - `Editorial Minimal`: High-whitespace layout focusing on crisp typography (Design, Product).
  - `Tech & Engineering`: Developer-centric terminal header and dense skills matrix.
  - `Executive Leadership`: Contrast banner header with executive dual-column competencies.
- **Design Customizer**: Curated color palettes, font family selection (Inter, Outfit, Merriweather, JetBrains Mono), spacing density toggles, and section visibility controls.
- **Bring Your Own Key (BYOK)**: Privacy-preserving custom OpenAI key storage in user profiles with automated deterministic fallback whenever keys are omitted or rate-limited.
- **Resume Duplication**: 1-click clone feature to maintain tailored variations for different target roles.

---

## 📚 Engineering Documentation

Comprehensive project documentation is available in the [`docs/`](./docs) directory:

- 📄 **[Business Requirements Document (BRD)](./docs/BRD.md)**: Industry research, ATS landscape analysis, user personas, problem validation, and success metrics.
- 📄 **[Product Requirements Document (PRD)](./docs/PRD.md)**: Functional specifications, user stories, acceptance criteria, non-functional requirements, and data models.
- 📄 **[Technical Requirements Document (TRD)](./docs/TRD.md)**: Tech stack rationale, full API contracts, database schemas, LangChain integration, and mathematical ATS scoring formulations.
- 📄 **[UX Flows & Wireframes](./docs/UX_FLOWS.md)**: Complete user journey maps, screen wireframes, micro-interaction guidelines, and WCAG 2.1 AA accessibility standards.
- 📄 **[High-Level Design (HLD)](./docs/HLD.md)**: Architecture diagrams, sequence diagrams, containerization topology, and scalability strategies.

---

## 💻 Requirements

- **Node.js**: v20.0.0 or newer (tested on v24.15)
- **npm**: v10.0.0 or newer
- **MongoDB**: v6.0 or newer (Local instance or MongoDB Atlas cluster)

---

## ⚡ Quick Start Guide

### 1. Install Dependencies
Run the root script to install dependencies across both `backend` and `frontend`:
```powershell
npm run install:all
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` in the project root:
```powershell
Copy-Item .env.example .env
```

Ensure `MONGODB_URI` points to a reachable MongoDB database and set `JWT_SECRET` to a cryptographically secure random string (at least 32 characters):
```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

*(Optional)* Configure an `OPENAI_API_KEY` for cloud LLM processing. If omitted, the platform automatically utilizes its high-performance deterministic STAR and ATS keyword engine.

### 3. Launch Development Servers
Start both backend (Port 5000) and frontend (Port 5173) concurrently:
```powershell
npm run dev
```

- **Frontend Client**: [http://localhost:5173](http://localhost:5173)
- **Backend API Health**: [http://localhost:5000/api/v1/health](http://localhost:5000/api/v1/health)

---

## ⚙️ Environment Configuration

| Variable | Required | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | No | `development` | Runtime mode (`development`, `production`, `test`). |
| `PORT` | No | `5000` | Backend Express listening port. |
| `MONGODB_URI` | **Yes** | — | MongoDB connection string (local or Atlas URI). |
| `JWT_SECRET` | **Yes** | — | Cryptographic secret for signing session tokens (min 32 chars). |
| `JWT_EXPIRES_IN` | No | `7d` | Lifetime of signed JWT tokens. |
| `CORS_ORIGIN` | No | `http://localhost:5173` | Allowed origins for cross-origin requests. |
| `OPENAI_API_KEY` | No | — | Optional platform OpenAI key for LangChain operations. |
| `VITE_API_BASE_URL`| No | `/api/v1` | Custom frontend API URL if hosted across domains. |

---

## 🔌 API Reference

All application endpoints are prefixed with `/api/v1`.

### Authentication & Profile
- `POST /api/v1/auth/register` — Register a new account (`username`, `email`, `password`, optional `fullName`, `targetRole`).
- `POST /api/v1/auth/login` — Sign in and obtain a JWT bearer token.
- `GET /api/v1/auth/me` — Retrieve the currently authenticated user record.
- `PATCH /api/v1/auth/profile` — Update candidate profile defaults and optional BYOK API key.
- `POST /api/v1/auth/logout` — Revoke active session tokens by incrementing `tokenVersion`.

### Resumes & Export
- `GET /api/v1/resumes` — List all resumes owned by the authenticated user.
- `POST /api/v1/resumes` — Create a new resume record.
- `GET /api/v1/resumes/:id` — Retrieve a single resume by its ID.
- `PATCH /api/v1/resumes/:id` — Update resume content, visual formatting, or metadata.
- `DELETE /api/v1/resumes/:id` — Permanently delete a resume.
- `POST /api/v1/resumes/:id/duplicate` — Duplicate a resume for role-specific tailoring.
- `GET /api/v1/resumes/:id/export-text` — Download formatted ATS-compliant plain text.

### AI Intelligence & ATS Audit
- `POST /api/v1/ai/improve-bullet` — Polish bullet points with Google XYZ formula.
- `POST /api/v1/ai/generate-summary` — Generate grounded professional summaries.
- `POST /api/v1/ai/suggest-skills` — Recommend in-demand technical and soft skills.
- `POST /api/v1/ai/analyze-jd` — Audit resume against target job description and compute ATS scores.

---

## 🧪 Testing & Quality Assurance

Run the unified test suites across backend and frontend:
```powershell
# Run all unit, integration, and E2E tests
npm test

# Run backend end-to-end suite with MongoMemoryServer
npm run test:e2e

# Validate frontend production build
npm run build
```

The backend E2E test suite automatically spawns an isolated in-memory MongoDB instance to validate:
- Account creation, credential verification, and email case-insensitivity.
- Multi-tenant data isolation (cross-account 404 enforcement).
- Session revocation upon logout via `tokenVersion`.
- Complete resume CRUD, cloning, and plain text export.
- AI bullet optimization, grounded summary synthesis, skill suggestions, and weighted ATS score calculations.

---

## 🐳 Deployment & Production Topology

The platform includes a containerized multi-container configuration via Docker Compose:

```powershell
docker compose up --build -d
```

- **`frontend` Container**: Multi-stage build with Nginx serving optimized static assets and reverse-proxying `/api/v1/` to the backend.
- **`backend` Container**: Node.js Alpine runtime running Express with rate-limiting and security headers.
- **`database` Container**: Official MongoDB 8.0 image with persistent volume mapping.
