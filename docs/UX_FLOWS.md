# UX Flows & Wireframe Architecture
## ResumePilot AI — User Experience & Interface Specifications

---

### 1. User Journey & Experience Flow

```mermaid
flowchart TD
    A[Visitor Landing / Auth] -->|Register or Sign In| B(Resumes Dashboard)
    B -->|Select Preset or Blank| C[Studio Resume Editor]
    B -->|Click Duplicate| B
    B -->|Open ATS Scanner| D[ATS Job Matcher]
    
    subgraph Studio Editor
        C --> E[Left: Tabbed Editor Panels]
        C --> F[Right: Reactive A4 Live Preview]
        E -->|Click ✨ Polish| G[Modal: STAR Bullet Improver]
        E -->|Click ✨ Generate| H[Modal: Executive Summary]
        E -->|Click ✨ Suggest| I[Modal: In-Demand Skills]
        G -->|Accept| E
        H -->|Apply| E
        I -->|Add Chips| E
    end

    subgraph ATS Audit & Export
        D -->|Paste Target Requisition| J[Compute Weighted ATS Score]
        J --> K[Score Ring & Breakdown]
        K -->|Click + Keyword| C
        C -->|Click Visual PDF| L[Download A4 Branded PDF]
        C -->|Click ATS Text| M[Download Plain Text ASCII]
    end
```

---

### 2. Information Architecture & Navigation

The application uses a persistent glassmorphism topbar with 5 clear primary views:
1. **Resumes (`/dashboard`)**:
   - High-level candidate stats and list of all owned resume versions.
   - Quick starters: "Load Software Engineer Preset", "Load Product Manager Preset", "+ Blank Resume".
   - Resume card actions: Edit, Scan ATS, Duplicate, Delete, Visual PDF, Plain Text.
2. **Studio Editor (`/editor`)**:
   - Split-screen workspace: Left panel features accordion tabs (`Contact`, `Summary`, `Experience`, `Skills`, `Education`, `Projects`, `Design & Layout`); Right panel displays sticky A4 live preview.
3. **ATS Job Matcher (`/ats-scanner`)**:
   - Requisition input on left with preloaded sample job descriptions.
   - Real-time animated score dial (0-100), breakdown bars, interactive missing keyword chips with 1-click addition.
4. **Templates (`/templates`)**:
   - Visual showcase of the 5 layouts (`Modern`, `Classic`, `Minimal`, `Tech`, `Executive`) with target industry tags and instant resume creation.
5. **Settings (`/settings`)**:
   - Profile defaults (Full name, target title, contact info) and optional Bring-Your-Own-Key (BYOK) OpenAI configuration.

---

### 3. Screen Wireframes & UI Hierarchy

#### 3.1 Studio Editor (Split-Screen Workspace)
```
+---------------------------------------------------------------------------------------------------------+
| [R] ResumePilot AI   [ Resumes (2) ] [ Studio Editor ● ] [ ATS Matcher (84%) ] [ Templates ] [ Settings ] (AM)|
+---------------------------------------------------------------------------------------------------------+
| ← Back to Resumes   [ Full Stack Engineer - Tech Resume                     ]   [Save] [Visual PDF] [ATS Text] |
+----------------------------------------------------+----------------------------------------------------+
| [Contact] [Summary] [Experience] [Skills] [Design] | LIVE A4 DOCUMENT PREVIEW           [MODERN ACCENT] |
|                                                    | +------------------------------------------------+ |
| Experience (2)                   [+ Add Position]  | | ALEX MORGAN            Senior Software Engineer| |
| +------------------------------------------------+ | | ✉ alex@example.com  |  ✆ +1 (555) 234-5678      | |
| | Position 1: Senior Software Engineer  [Remove] | | | -------------------------------------------- | |
| | Role: [ Senior Software Engineer             ] | | | PROFESSIONAL SUMMARY                         | |
| | Company: [ CloudScale Technologies           ] | | | Senior Software Engineer with 6+ years of...  | |
| | Dates: [ 2022 — Present                      ] | | |                                              | |
| |                                                | | | WORK EXPERIENCE                              | |
| | Bullets:                        [+ Add Bullet] | | | Senior Software Engineer | CloudScale Tech    | |
| | [ Architected and deployed payment pipeline...]| | | • Architected and deployed event-driven...   | |
| |   [✨ Polish with STAR]               [✕]      | | | • Spearheaded transition from legacy...      | |
| +------------------------------------------------+ | +------------------------------------------------+ |
+----------------------------------------------------+----------------------------------------------------+
```

#### 3.2 ATS Scanner & Gap Analysis View
```
+----------------------------------------------------+----------------------------------------------------+
| TARGET JOB DESCRIPTION                             | REAL-TIME ATS AUDIT BREAKDOWN                      |
| Resume: [ Full Stack Engineer - Tech Resume  ▼ ]   |                                                    |
| Load Sample: [Full Stack] [Product Manager]        |       /========\       84% Overall Match           |
|                                                    |      |   84%    |      Rating: Excellent Match     |
| [Paste raw job description here...               ] |       \========/       Engine: Deterministic ATS   |
| [We are looking for a Senior Full Stack Engineer ] |                                                    |
| [with experience in TypeScript, React, Docker... ] | Keyword Match (35%)     [████████████████░░░░] 82% |
|                                                    | Skills Coverage (25%)   [██████████████████░░] 90% |
|                                                    | Experience Depth (20%)  [████████████████████] 100%|
| [🚀 Run Full ATS Audit                           ] | Metric Density (10%)    [██████████████░░░░░░] 70% |
|                                                    |                                                    |
|                                                    | Missing Keywords (Click to add to skills):         |
|                                                    | [+ Kubernetes]  [+ GraphQL]  [+ Terraform]         |
+----------------------------------------------------+----------------------------------------------------+
```

---

### 4. Micro-Interactions & Animation Standards
- **Button Hover States**: Subtle `translateY(-1px)` elevation with smooth cubic-bezier timing (`180ms ease`).
- **Modal Transitions**: Backdrop blur with centered card scaling from `0.96` to `1.0` (`200ms cubic-bezier(0.4, 0, 0.2, 1)`).
- **Toast Notifications**: Slide-in from top with automatic 4-second decay and status color coding (emerald for save/success, amber for warnings, rose for errors).
- **Live Preview Synchronization**: Instant zero-lag reactive DOM updates on keystroke without page reloads.

---

### 5. Accessibility & Inclusivity Specifications
- **Color Contrast**: All text elements adhere to WCAG 2.1 AA standard with contrast ratios exceeding 4.5:1 against dark backgrounds.
- **Keyboard Navigation**: Full tab ordering across all form inputs, tab buttons, modal close triggers, and download actions with distinct `focus-visible` outline rings (`2px solid #59d5bb`).
- **Semantic Roles**: Proper `role="status"` on notifications, `role="alert"` on error banners, and descriptive `aria-label` tags on input fields and swatch selectors.
