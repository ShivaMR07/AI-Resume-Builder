# High-Level Design (HLD)
## ResumePilot AI — Scalable System Architecture & Deployment Topology

---

### 1. High-Level Architecture Diagram

```mermaid
graph TB
    subgraph Client Tier [Client Tier - Browser]
        UI[React 18 Single Page App]
        CANVAS[html2canvas + jsPDF Engine]
        STATE[Local Storage & Session State]
    end

    subgraph Edge Tier [Edge & Routing Tier]
        NGINX[Nginx Reverse Proxy / Port 80]
    end

    subgraph Application Tier [Application Gateway Tier - Node.js / Express]
        API[Express 5 API Gateway]
        AUTH[JWT & Bcrypt Security Middleware]
        RATELIMIT[Express Rate Limiter]
    end

    subgraph Intelligence Tier [AI & ATS Intelligence Tier]
        LANGCHAIN[LangChain Orchestrator]
        GUARDRAILS[Anti-Hallucination & STAR Grounding]
        FALLBACK[Deterministic STAR & ATS Matcher]
        ONTOLOGY[(1,200+ Tech Skill Ontology)]
        LLM[OpenAI Cloud API / gpt-4o-mini]
    end

    subgraph Persistence Tier [Data Persistence Tier]
        MONGO[(MongoDB 8.0 Cluster)]
        USERS[(Users Collection)]
        RESUMES[(Resumes Collection)]
    end

    UI -->|HTTP / REST| NGINX
    CANVAS -->|Rasterizes DOM| UI
    NGINX -->|Proxies /api/v1| API
    API --> AUTH
    AUTH --> RATELIMIT
    RATELIMIT --> LANGCHAIN
    LANGCHAIN --> GUARDRAILS
    GUARDRAILS -->|Invoke| LLM
    GUARDRAILS -.->|On 429/Error| FALLBACK
    FALLBACK --> ONTOLOGY
    API --> MONGO
    MONGO --> USERS
    MONGO --> RESUMES
```

---

### 2. Tier-by-Tier Component Breakdown

#### 2.1 Client Tier (Presentation & Rendering)
- **React 18 Component Hierarchy**:
  - `App.jsx`: Global session state, navigation routing, modal dispatcher.
  - `ResumePreview.jsx`: Pure presentation component rendering 5 template layouts (`Modern`, `Classic`, `Minimal`, `Tech`, `Executive`) driven by CSS variables (`--resume-accent`).
- **Client-Side Export**:
  - `html2canvas` takes a DOM snapshot of `previewRef.current` at 2x pixel density.
  - Slices snapshot into A4 vertical page bounds (210mm x 297mm) and generates standard PDF format without server load.

#### 2.2 Application Gateway Tier (Security & REST Pipeline)
- **Express 5 Pipeline**:
  - `helmet`: Enforces secure HTTP headers.
  - `cors`: Validates origin against configured environment whitelist.
  - `express-rate-limit`: Protects against brute-force (auth endpoints: 40 requests / 15 min; general API: 800 requests / 15 min).
  - `requireAuth`: JWT verification with HMAC SHA-256 secret key and `tokenVersion` validation against database.

#### 2.3 Intelligence Tier (LangChain & Deterministic Fallbacks)
- **LangChain Core & OpenAI Model**:
  - Dynamic module loading enables fast startup and zero-dependency crashes.
  - Temperature set to `0.2` to `0.4` for deterministic, grounded completions.
- **Resilient Fallback Engine**:
  - Activated whenever external LLM API credentials are not provided or if external API returns `429 (Rate Limit)` or `500 (Provider Outage)`.
  - Implements regular expression metric injection, strong past-tense action verb upgrades, and token frequency matching against the built-in skill ontology database.

#### 2.4 Data Tier (MongoDB & Indexing Strategy)
- **Connection Optimization**:
  - `mongoose.connect` with `serverSelectionTimeoutMS: 10000` and persistent connection pooling.
- **Indexes**:
  - `users.email`: Unique, lowercase, sparse index.
  - `users.username`: Unique, case-insensitive index.
  - `resumes.userId`: Single-field index for $O(1)$ multi-tenant record isolation.
  - `resumes.updatedAt`: Descending sort index for dashboard listing.

---

### 3. End-to-End Sequence Diagram (ATS Audit Flow)

```mermaid
sequenceDiagram
    autonumber
    actor User as Candidate (Client)
    participant Front as React Frontend
    participant API as Express Gateway
    participant AI as aiService (LangChain)
    participant DB as MongoDB

    User->>Front: Paste Job Description & Click "Run ATS Audit"
    Front->>API: POST /api/v1/ai/analyze-jd (Bearer Token + Resume + JD)
    API->>API: requireAuth validates JWT & tokenVersion
    API->>AI: analyzeJobDescription(resume, jd)
    AI->>AI: Extract skills & keywords from JD and Resume
    AI->>AI: Compute weighted scores (KW 35%, Skill 25%, Exp 20%, Fmt 10%, Metric 10%)
    AI-->>API: Return { overallScore, breakdown, matched, missing, recommendations }
    API->>DB: findOneAndUpdate({ _id: resume.id, userId }, { atsScore, jobDescription })
    DB-->>API: Persisted
    API-->>Front: HTTP 200 { analysis }
    Front-->>User: Display Animated Score Dial (84%), Missing Keyword Chips & Fixes
```

---

### 4. Containerization & Deployment Topology

```mermaid
graph LR
    subgraph Host Network
        PORT80[Host Port 80 / 443]
    end

    subgraph Docker Compose Cluster
        NGINX_CONTAINER[frontend: Nginx Container]
        API_CONTAINER[backend: Node.js Express Container]
        DB_CONTAINER[database: MongoDB 8.0 Container]
    end

    PORT80 --> NGINX_CONTAINER
    NGINX_CONTAINER -->|Static Assets| NGINX_CONTAINER
    NGINX_CONTAINER -->|/api/v1/*| API_CONTAINER
    API_CONTAINER -->|mongodb://database:27017| DB_CONTAINER
```

- **Production Health Monitoring**:
  - `/api/v1/health` endpoint returning database ready state, active timestamp, and platform capabilities.
- **Zero-Downtime Deployment**:
  - Nginx health checks and graceful Express server shutdown handling `SIGTERM` / `SIGINT`.
