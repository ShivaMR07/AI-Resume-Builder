# Business Requirements Document (BRD)
## AI Resume Builder & ATS Optimization Platform

---

### 1. Executive Summary
The modern recruitment landscape is dominated by automated screening algorithms. Over 98% of Fortune 500 companies and approximately 75% of mid-sized organizations employ Applicant Tracking Systems (ATS)—such as Workday, Taleo, Greenhouse, Lever, and iCIMS—to parse, categorize, and rank job applicant resumes before a human recruiter conducts a manual review.

Industry benchmarks indicate that **over 70% to 75% of submitted resumes are rejected automatically** by parsing and ranking engines due to:
1. Missing or unaligned domain-specific keywords and skills.
2. Lack of quantifiable achievement metrics formatted under industry-standard methodologies (e.g., Google XYZ or STAR framework).
3. Incompatible document layout structures (nested tables, multi-column reading order misalignments, graphics masking text).

**ResumePilot AI** solves this critical barrier by providing an integrated, account-based SaaS application that empowers job seekers to design, audit, and tailor resumes with mathematically explainable ATS scores, grounded AI bullet point optimization, and recruiter-approved visual and plain-text PDF export.

---

### 2. Market Research & Problem Validation

#### 2.1 The ATS Landscape & Technical Constraints
Applicant Tracking Systems parse incoming candidate documents into structured JSON/XML payloads representing:
- **Contact Details**: Name, email, phone, location, digital presence.
- **Experience History**: Role, company, dates, summaries, accomplishment tokens.
- **Competencies**: Hard skills, software frameworks, certifications.
- **Education**: Degree, institution, completion year.

Leading ATS engines execute keyword frequency extraction, cosine similarity matching between candidate profiles and job requisitions, and threshold-based ranking. When candidates submit resumes that fail to reflect exact keywords, spellings, or standardized section headers, their application ranks below the recruiter cutoff threshold.

#### 2.2 Candidate Pain Points
1. **The "Black Hole" Effect**: Candidates submit hundreds of applications without understanding why they never receive an initial screening callback.
2. **Generic, Unquantified Resumes**: Candidates list passive tasks ("Responsible for website maintenance") rather than quantifiable business impact ("Engineered high-throughput checkout service, reducing latency by 35% and boosting conversion by 12%").
3. **Manual Customization Fatigue**: Customizing a resume for 20 different job postings requires hours of manual copy-pasting, leading to formatting degradation and typos.
4. **AI Hallucination Risk**: Generic LLM tools frequently invent fake metrics, imaginary employers, or non-existent degrees when prompting candidates, endangering career credibility.

---

### 3. Target User Personas

| Persona | Role / Background | Primary Goals | Key Pain Points |
| :--- | :--- | :--- | :--- |
| **Alex M. (Technical Engineer)** | Senior Software Engineer with 6+ years experience | Tailor technical skills to match specific backend/distributed system job descriptions. | Difficult to quantify infrastructure impact; ATS parsers strip complex skill grids. |
| **Sarah C. (Product Leader)** | Lead Product Manager targeting Director roles | Highlight business revenue, conversion metrics, and cross-functional leadership. | Wants STAR-framework bullet points and clean executive typography. |
| **Jordan T. (Career Switcher)** | Transitioning from Operations to Data Analysis | Bridge skill gaps and ensure transferable competencies are recognized by parsers. | Lacks industry keyword awareness; low initial ATS match scores. |
| **Priya K. (Recent Graduate)** | B.S. in Computer Science entering the job market | Create a clean, professional, ATS-compliant first resume without graphic clutter. | Unsure how to structure projects, coursework, and internship bullets. |

---

### 4. Value Proposition & Business Objectives

1. **Measurable Improvement in Interview Callbacks**: Increase interview callback rates by achieving an 85%+ ATS compatibility score against target job requisitions.
2. **Grounded AI Generation with Zero Hallucination**: AI suggestions are strictly anchored in verified candidate input facts, transforming phrasing into Google XYZ format without fabricating credentials.
3. **Dual Export Reliability**: Provide both high-fidelity, visually branded vector/canvas PDFs for hiring managers and verified ASCII plain text exports for automated enterprise job portals.
4. **Privacy and Ownership**: Zero public link leaking. Resumes are cryptographically isolated to the authenticated user account with optional Bring-Your-Own-Key (BYOK) privacy controls.

---

### 5. Success Metrics & Key Performance Indicators (KPIs)

- **ATS Score Elevation**: Average user resume improves by at least 25 percentage points after applying keyword recommendations.
- **Time-to-Tailor**: Reduce time required to tailor a resume to a job description from 45 minutes to under 3 minutes.
- **Export Fidelity**: 100% formatting preservation across standard A4 and Letter print dimensions.
- **System Uptime & Latency**: API response times under 250ms for CRUD operations; AI and ATS scoring execution under 3.5 seconds.
