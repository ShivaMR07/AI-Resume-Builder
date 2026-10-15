# Technical Requirements Document (TRD)
## ResumePilot AI Architecture & Engineering Specifications

---

### 1. Technology Stack & Component Rationale

| Layer | Technology | Version | Architectural Rationale |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React | ^18.3.1 | Component modularity, reactive state model, dynamic preview rendering. |
| **Bundler & Tooling** | Vite | ^5.4.14 | Instant HMR in development, optimized rollup production builds. |
| **Styling** | Vanilla CSS / CSS Custom Properties | CSS3 | Maximum flexibility, zero CSS-in-JS runtime overhead, scoped design tokens. |
| **PDF Generation** | `html2canvas` + `jspdf` | ^1.4.1 / ^2.5.2 | Multi-page A4 canvas rasterization with color & font fidelity. |
| **Backend Runtime** | Node.js | v20+ (active v24.15) | Asynchronous I/O, native ESM dynamic import support. |
| **API Framework** | Express | ^5.2.1 | Lightweight, mature REST pipeline with robust middleware chaining. |
| **Database** | MongoDB + Mongoose | ^9.10.2 | Document model aligns naturally with nested resume data structures. |
| **AI Orchestration** | LangChain Core & OpenAI | ^1.2.17 / ^1.6.2 | Enterprise LLM integration with prompt grounding and temperature control. |
| **Security & Auth** | JWT + BcryptJS + Helmet | ^9.0.3 / ^3.0.3 | Cryptographic session tokens, salt rounds 12, CSP/helmet headers. |

---

### 2. Database Architecture & Data Schemas

#### 2.1 User Model (`users` collection)
```typescript
interface IUser {
  _id: ObjectId;
  username: string;          // Unique, indexed, 3-32 chars
  email: string;             // Unique, indexed, lowercase
  passwordHash: string;      // Bcrypt hash (select: false)
  tokenVersion: number;      // Incremented upon logout for instant token revocation
  profile: {
    fullName: string;
    targetRole: string;
    phone: string;
    location: string;
    website: string;
    bio: string;
    byokApiKey?: string;     // Masked upon API response
    preferredProvider: string;
  };
  createdAt: Date;
}
```

#### 2.2 Resume Model (`resumes` collection)
```typescript
interface IResume {
  _id: ObjectId;
  userId: ObjectId;          // Indexed reference to User
  name: string;              // Resume version identifier
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  templateId: 'modern' | 'classic' | 'minimal' | 'tech' | 'executive';
  summary: string;
  skills: string[];
  experience: Array<{
    role: string;
    company: string;
    period: string;
    summary: string;
    bullets: string[];
  }>;
  education: Array<{
    school: string;
    degree: string;
    period: string;
    details: string;
  }>;
  projects: Array<{
    name: string;
    description: string;
    impact: string;
  }>;
  certifications: string[];
  achievements: string[];
  targetRole: string;
  targetCompany: string;
  jobDescription: string;
  formatting: {
    accentColor: string;
    fontFamily: string;
    spacing: 'compact' | 'normal' | 'relaxed';
    visibleSections: Record<string, boolean>;
  };
  atsScore?: {
    overallScore: number;
    rating: string;
    breakdown: {
      keywordScore: number;
      skillScore: number;
      experienceScore: number;
      formatScore: number;
      metricScore: number;
    };
    matchedKeywords: string[];
    missingKeywords: string[];
    matchedSkills: string[];
    missingSkills: string[];
    recommendations: Array<{ category: string; priority: string; text: string }>;
    lastAnalyzedAt: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}
```

---

### 3. REST API Specifications

| Method | Endpoint | Auth | Purpose | Request Body | Response Codes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | System health & DB connection check | None | 200 |
| `GET` | `/api/v1/templates` | Public | List available ATS-approved templates | None | 200 |
| `POST` | `/api/v1/auth/register` | Public | Create new user account | `{ username, email, password, fullName?, targetRole? }` | 201, 400, 409 |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user & generate JWT | `{ email, password }` | 200, 400, 401 |
| `GET` | `/api/v1/auth/me` | Bearer | Retrieve authenticated user profile | None | 200, 401 |
| `PATCH`| `/api/v1/auth/profile`| Bearer | Update profile details and BYOK keys | `{ fullName?, targetRole?, phone?, location?, byokApiKey? }` | 200, 400, 401 |
| `POST` | `/api/v1/auth/logout` | Bearer | Invalidate session tokens | None | 200, 401 |
| `GET` | `/api/v1/resumes` | Bearer | List all resumes owned by user | None | 200, 401 |
| `POST` | `/api/v1/resumes` | Bearer | Create a new resume record | Resume schema attributes | 201, 400, 401 |
| `GET` | `/api/v1/resumes/:id` | Bearer | Retrieve single resume by ID | None | 200, 400, 404 |
| `PATCH`| `/api/v1/resumes/:id` | Bearer | Partial update resume document | Subset of resume attributes | 200, 400, 404 |
| `DELETE`| `/api/v1/resumes/:id`| Bearer | Delete resume permanently | None | 200, 400, 404 |
| `POST` | `/api/v1/resumes/:id/duplicate` | Bearer | Clone resume with "Copy of" prefix | None | 201, 400, 404 |
| `GET` | `/api/v1/resumes/:id/export-text` | Bearer | Download ATS-compliant ASCII text | None | 200, 400, 404 |
| `POST` | `/api/v1/ai/improve-bullet` | Bearer | Polish bullet point with STAR formula | `{ bullet, role, company, targetRole?, userApiKey? }` | 200, 400, 500 |
| `POST` | `/api/v1/ai/generate-summary` | Bearer | Generate grounded professional summary| `{ resume, targetRole?, targetCompany?, userApiKey? }` | 200, 400, 500 |
| `POST` | `/api/v1/ai/suggest-skills` | Bearer | Recommend role-specific hard/soft skills| `{ currentSkills, role?, jobDescription?, userApiKey? }` | 200, 400, 500 |
| `POST` | `/api/v1/ai/analyze-jd` | Bearer | Complete ATS audit against target JD | `{ resume, jobDescription, targetRole?, userApiKey? }` | 200, 400, 500 |

---

### 4. AI & Deterministic Engine Architecture

#### 4.1 Orchestration Flow
```
User Request (Bullet / Summary / JD)
       │
       ▼
Check API Key Priority:
1. User BYOK Key (Profile / Request header)
2. Platform Environment Key (process.env.OPENAI_API_KEY)
       │
       ├──────────► [If Valid Key Present]
       │                 │
       │                 ▼
       │            LangChain LLM (ChatOpenAI - gpt-4o-mini)
       │            - Anti-Hallucination Grounding Prompt
       │            - Temperature 0.2 - 0.4
       │            - Strict JSON Schema Output
       │                 │
       │                 ▼
       │            Successful Response / Fallback on Rate Limit (429/401)
       │
       └──────────► [If Key Absent or Rate-Limited]
                         │
                         ▼
                    Deterministic Grounded NLP Engine
                    - Regex Metric Detection & Injection
                    - Strong Action Verb Upgrade Dictionary
                    - N-Gram Token Frequency & Skill Ontology Matcher
```

#### 4.2 ATS Scoring Formulation
The overall score $S_{ATS} \in [0, 100]$ is computed as:
$$S_{ATS} = \text{round}\left(0.35 \cdot S_{KW} + 0.25 \cdot S_{SKILL} + 0.20 \cdot S_{EXP} + 0.10 \cdot S_{FMT} + 0.10 \cdot S_{METRIC}\right)$$

Where:
- $S_{KW} = \min\left(100, \frac{|Tokens_{Resume} \cap Keywords_{JD}|}{|Keywords_{JD}|} \times 100\right)$
- $S_{SKILL} = \min\left(100, \frac{|Skills_{Resume} \cap Skills_{JD}|}{|Skills_{JD}|} \times 100\right)$
- $S_{EXP}$: Proportional to count of positions and accomplishment bullets.
- $S_{FMT}$: Completeness of contact items, professional summary, and education.
- $S_{METRIC} = \min\left(100, \frac{|\{b \in Bullets \mid b \text{ has numeric metric}\}|}{|Bullets|} \times 150\right)$
