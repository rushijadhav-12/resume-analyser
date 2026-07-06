# System Architecture Documentation

This document describes the high-level system architecture of the Intelligent Candidate Discovery Platform (ICDP), detailing the components, data flow, security model, and intelligence layers.

## 1. High-Level Architecture Diagram

```mermaid
flowchart TB
    subgraph client [Client Layer]
        RecruiterUI[Recruiter Dashboard]
        CandidateUI[Candidate Dashboard]
        AuthUI[Login / Register]
    end

    subgraph vercel [Vercel - Frontend]
        SPA[Vite React SPA]
        StaticAssets[Static Assets]
    end

    subgraph railway [Railway - Backend]
        APIGateway[Spring Boot REST API]
        Security[JWT + Spring Security]
        ResumeParser[Resume Parser Service]
        MatchEngine[Matching Engine]
        AIService[AI Adapter Service]
        AnalyticsService[Analytics Service]
        FileStorage[Local/S3 File Storage]
    end

    subgraph ai [AI Providers]
        Gemini[Google Gemini API]
        OpenAI[OpenAI API]
    end

    subgraph data [Data Layer]
        Postgres[(PostgreSQL)]
    end

    RecruiterUI --> SPA
    CandidateUI --> SPA
    AuthUI --> SPA
    SPA -->|"HTTPS + JWT Bearer"| APIGateway
    APIGateway --> Security
    Security --> ResumeParser
    Security --> MatchEngine
    Security --> AIService
    Security --> AnalyticsService
    ResumeParser --> FileStorage
    ResumeParser --> AIService
    MatchEngine --> Postgres
    AIService --> Gemini
    AIService -->|"fallback on error/rate-limit"| OpenAI
    AnalyticsService --> Postgres
    APIGateway --> Postgres
```

---

## 2. Dynamic Request Flows

### Resume Upload, Parsing, and Analysis Flow

This sequence demonstrates how a Candidate uploads a resume, gets it parsed by Apache Tika, extracts structured profile information using the Gemini/OpenAI adapter, and returns matching/improvement results.

```mermaid
sequenceDiagram
    participant C as Candidate
    participant FE as React Frontend
    participant API as Spring Boot API
    participant Parser as Apache Tika Parser
    participant AI as AI Adapter
    participant DB as PostgreSQL

    C->>FE: Upload PDF/DOCX
    FE->>API: POST /api/resumes (multipart + JWT)
    API->>Parser: Extract raw text
    Parser->>AI: Structured extraction prompt
    AI->>AI: Gemini primary / OpenAI fallback
    AI-->>API: JSON profile (name, skills, education, experience)
    API->>DB: Save resume + parsed fields + skills
    API-->>FE: Parsed profile + improvement suggestions
```

### Recruiter Match and Ranking Flow

This sequence demonstrates how a Recruiter triggers candidate matching on a job posting.

```mermaid
sequenceDiagram
    participant R as Recruiter
    participant FE as React Frontend
    participant API as Spring Boot API
    participant MatchEngine as Matching Engine
    participant AI as AI Adapter
    participant DB as PostgreSQL

    R->>FE: Click "Match Candidates"
    FE->>API: POST /api/jobs/{id}/match (JWT)
    API->>DB: Fetch job details & candidate resumes
    API->>MatchEngine: Compute matching scores
    MatchEngine->>AI: Request candidate summary matching job
    AI-->>MatchEngine: AI summary & candidate overview
    MatchEngine->>DB: Save MatchResults (score, summary, etc.)
    API-->>FE: Return ranked candidate list with summaries
```

---

## 3. Layer Responsibilities

1. **Client / Presentation Layer**: Developed with Vite, React, and TypeScript. Implements Tailwind CSS and shadcn/ui. Built with role-based dashboard screens for Candidate (resume upload, job browsing, profile preview, insights) and Recruiter (dashboard stats, job creation, matching tables, candidate comparisons, charts).
2. **API & Security Layer**: Spring Security manages sessionless JWT-based authentication. Roles (`ROLE_RECRUITER`, `ROLE_CANDIDATE`) are enforced on REST endpoints.
3. **Core Domain & Match Engine**: Computes candidate suitability score using deterministic skill overlapping logic combined with AI enrichment.
4. **AI Adapter Layer**: Resolves queries to Google Gemini API (primary) and switches dynamically to OpenAI API (fallback) under rate limit (HTTP 429) or unexpected API failures (HTTP 5xx).
5. **Data Layer**: Relational schema powered by PostgreSQL. Uses Flyway for database migration versioning.

---

## 4. Matching & Ranking Algorithm

To ensure transparency and explainability for judges, matching is computed using a deterministic weighted overlap formula rather than letting the AI guess a score arbitrarily:

$$ \text{Match Percentage} = \left( \frac{\text{Weighted Matched Skills}}{\text{Total Required Skills Weight}} \right) \times 100 $$

### Scoring Adjustments
- **Experience Years Match**: Candidates receive a bonus if their experience meets or exceeds the job's minimum experience requirements:
  $$ \text{Experience Bonus} = \min\left(\frac{\text{Candidate Experience Years}}{\text{Job Min Experience Years}}, 1.0\right) \times 10 $$
- **Final Aggregated Score**:
  $$ \text{Final Score} = \min\left(\text{Match Percentage} \times 0.9 + \text{Experience Bonus}, 100\right) $$

For dashboard visualization, matching details are stored in the database as:
- **Matched Skills**: Array of overlapping skills.
- **Missing Skills**: Array of skills required by the job but missing from the resume.
