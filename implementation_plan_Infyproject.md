# AI Palmistry & Tarot Intelligence Platform — Implementation Plan

## 1. Project Understanding

### What We're Building
An **AI-powered spiritual intelligence platform** that:
1. **Analyzes palm images** using computer vision (line detection, shape recognition, feature extraction)
2. **Simulates tarot card readings** with multiple spread types and AI-generated interpretations
3. **Generates personalized spiritual insights** covering personality, relationships, career, health, and growth
4. **Provides dashboards** for users, tarot readers, spiritual consultants, and admins

### Target Users
- Spiritual enthusiasts & self-development seekers
- Tarot practitioners & life coaches
- Wellness platform operators

### Core Value Proposition
Combine **Computer Vision** (palm analysis) + **NLP/LLM** (interpretation generation) + **Interactive UX** (tarot flows, dashboards) into one cohesive platform.

---

## 2. Architecture Overview

```mermaid
graph TB
    subgraph Frontend["Frontend (React.js + Next.js + Tailwind CSS)"]
        UI[UI Components]
        Auth[Auth Pages]
        Palm[Palm Upload & Results]
        Tarot[Tarot Reading Flow]
        Dash[Dashboards]
        Reports[Reports & Export]
    end

    subgraph Backend["Backend (FastAPI + Python)"]
        API[REST API Layer]
        AuthSvc[Auth Service - JWT/OAuth2]
        PalmEngine[Palm Analysis Engine]
        TarotEngine[Tarot Reading Engine]
        AIEngine[AI Interpretation Engine]
        PersonalityMod[Personality Intelligence]
        TrendEngine[Life Trend Analysis]
        ScoringEngine[Spiritual Guidance Scoring]
        RecoEngine[Recommendation Engine]
        NotifSvc[Notification Service]
        ReportSvc[Report Generation Service]
    end

    subgraph AI_ML["AI/ML Layer"]
        CV[Computer Vision - OpenCV/MediaPipe/YOLO]
        TF[TensorFlow/PyTorch Models]
        LLM[LLM - LangChain + OpenAI/HuggingFace]
        SentTrans[Sentence Transformers]
    end

    subgraph Data["Data Layer"]
        PG[(PostgreSQL - Structured Data)]
        Mongo[(MongoDB - Readings/Interpretations)]
    end

    subgraph Infra["Infrastructure"]
        Docker[Docker & Docker Compose]
        Cloud[AWS / Azure]
        CI[GitHub Actions CI/CD]
    end

    Frontend --> API
    API --> AuthSvc
    API --> PalmEngine
    API --> TarotEngine
    API --> AIEngine
    API --> PersonalityMod
    API --> TrendEngine
    API --> ScoringEngine
    API --> RecoEngine
    API --> NotifSvc
    API --> ReportSvc

    PalmEngine --> CV
    PalmEngine --> TF
    TarotEngine --> LLM
    AIEngine --> LLM
    AIEngine --> SentTrans
    PersonalityMod --> LLM
    TrendEngine --> LLM

    AuthSvc --> PG
    PalmEngine --> Mongo
    TarotEngine --> Mongo
    AIEngine --> Mongo
    RecoEngine --> PG
    NotifSvc --> PG

    Backend --> Docker
    Docker --> Cloud
```

---

## 3. Tech Stack Decisions & Reasoning

| Layer | Technology | Reasoning |
|-------|-----------|-----------|
| **Frontend** | React.js + Next.js | SSR for SEO, file-based routing, API routes for BFF pattern |
| **Styling** | Tailwind CSS | Explicitly required in the spec; rapid UI development |
| **Backend** | Python + FastAPI | Async, high-performance, native Python ML ecosystem integration |
| **Primary DB** | PostgreSQL | Users, roles, profiles, scores — relational data with strong integrity |
| **Secondary DB** | MongoDB | Readings, interpretations, card data — semi-structured, flexible schema |
| **Computer Vision** | OpenCV + MediaPipe + TensorFlow/PyTorch | Palm line detection, hand landmark detection, feature extraction |
| **NLP/LLM** | LangChain + OpenAI API + HuggingFace | Interpretation generation, personality profiling, recommendations |
| **Auth** | JWT + OAuth2 | Secure, stateless auth with social login support |
| **Charts** | Chart.js + Plotly | Dashboard visualizations, analytics charts |
| **DevOps** | Docker + Docker Compose + GitHub Actions | Containerized deployment, CI/CD pipeline |

---

## 4. Database Schema Design

### PostgreSQL (Relational — Users, Roles, Scores, Notifications)

```mermaid
erDiagram
    users {
        uuid id PK
        string email
        string password_hash
        string name
        string age_group
        string role
        jsonb interests
        jsonb spiritual_goals
        jsonb reading_preferences
        timestamp created_at
        timestamp updated_at
    }

    reading_sessions {
        uuid id PK
        uuid user_id FK
        string type
        string status
        float insight_score
        timestamp created_at
    }

    notifications {
        uuid id PK
        uuid user_id FK
        string type
        string title
        string message
        boolean is_read
        timestamp created_at
    }

    recommendations {
        uuid id PK
        uuid user_id FK
        uuid session_id FK
        string category
        text content
        float relevance_score
        timestamp created_at
    }

    users ||--o{ reading_sessions : has
    users ||--o{ notifications : receives
    users ||--o{ recommendations : gets
    reading_sessions ||--o{ recommendations : generates
```

### MongoDB (Document — Readings, Interpretations, Card Data)

```
palm_readings: {
    _id, user_id, session_id,
    image_path, preprocessed_image_path,
    features: {
        life_line: { detected, confidence, interpretation },
        head_line: { ... },
        heart_line: { ... },
        fate_line: { ... },
        sun_line: { ... },
        palm_shape: { ... },
        finger_structure: { ... }
    },
    analysis_confidence, created_at
}

tarot_readings: {
    _id, user_id, session_id,
    spread_type, deck_type,
    cards: [{ position, card_name, orientation, image_url, interpretation }],
    overall_interpretation, created_at
}

interpretations: {
    _id, session_id, user_id, type,
    insights: {
        personality: "...", relationships: "...",
        career: "...", finance: "...",
        health: "...", personal_growth: "...",
        life_opportunities: "..."
    },
    scores: {
        palm_analysis_confidence, tarot_relevance,
        personality_alignment, context_relevance,
        reading_consistency, overall_insight_score
    },
    created_at
}

tarot_cards: {
    _id, name, arcana, number, suit,
    image_url, upright_meaning, reversed_meaning,
    keywords, element, zodiac
}
```

---

## 5. Project Structure

```
infosys-proj/
├── frontend/                          # Next.js + React Frontend
│   ├── public/
│   │   ├── images/
│   │   │   ├── tarot-cards/           # Tarot card images (78 cards)
│   │   │   └── ui/                    # UI assets
│   │   └── favicon.ico
│   ├── src/
│   │   ├── app/                       # Next.js App Router
│   │   │   ├── layout.js
│   │   │   ├── page.js                # Landing page
│   │   │   ├── login/page.js
│   │   │   ├── register/page.js
│   │   │   ├── dashboard/
│   │   │   │   ├── page.js            # User dashboard
│   │   │   │   ├── admin/page.js
│   │   │   │   ├── reader/page.js
│   │   │   │   └── consultant/page.js
│   │   │   ├── palm-reading/
│   │   │   │   ├── page.js            # Upload + analysis
│   │   │   │   └── [id]/page.js       # Reading results
│   │   │   ├── tarot-reading/
│   │   │   │   ├── page.js            # Spread selection + flow
│   │   │   │   └── [id]/page.js       # Reading results
│   │   │   ├── profile/page.js
│   │   │   ├── history/page.js
│   │   │   └── reports/page.js
│   │   ├── components/
│   │   │   ├── ui/                    # Reusable UI components
│   │   │   ├── palm/                  # Palm analysis components
│   │   │   ├── tarot/                 # Tarot reading components
│   │   │   ├── dashboard/             # Dashboard widgets
│   │   │   └── charts/               # Chart components
│   │   ├── lib/
│   │   │   ├── api.js                 # API client
│   │   │   ├── auth.js                # Auth utilities
│   │   │   └── utils.js
│   │   ├── hooks/                     # Custom React hooks
│   │   └── styles/
│   │       └── globals.css
│   ├── package.json
│   ├── tailwind.config.js
│   └── next.config.js
│
├── backend/                           # FastAPI Backend
│   ├── app/
│   │   ├── main.py                    # FastAPI app entry point
│   │   ├── config.py                  # Settings & environment config
│   │   ├── database.py                # DB connections (PG + Mongo)
│   │   ├── models/                    # SQLAlchemy + Pydantic models
│   │   │   ├── user.py
│   │   │   ├── session.py
│   │   │   ├── notification.py
│   │   │   └── recommendation.py
│   │   ├── schemas/                   # Pydantic request/response schemas
│   │   │   ├── auth.py
│   │   │   ├── palm.py
│   │   │   ├── tarot.py
│   │   │   ├── interpretation.py
│   │   │   └── dashboard.py
│   │   ├── routers/                   # API route handlers
│   │   │   ├── auth.py
│   │   │   ├── users.py
│   │   │   ├── palm.py
│   │   │   ├── tarot.py
│   │   │   ├── interpretation.py
│   │   │   ├── recommendation.py
│   │   │   ├── dashboard.py
│   │   │   ├── notification.py
│   │   │   └── reports.py
│   │   ├── services/                  # Business logic
│   │   │   ├── auth_service.py
│   │   │   ├── palm_service.py
│   │   │   ├── tarot_service.py
│   │   │   ├── ai_interpretation_service.py
│   │   │   ├── personality_service.py
│   │   │   ├── trend_service.py
│   │   │   ├── scoring_service.py
│   │   │   ├── recommendation_service.py
│   │   │   ├── notification_service.py
│   │   │   └── report_service.py
│   │   ├── ml/                        # ML/AI modules
│   │   │   ├── palm_analyzer.py       # OpenCV + MediaPipe palm processing
│   │   │   ├── palm_model.py          # TF/PyTorch palm classification model
│   │   │   ├── tarot_interpreter.py   # LangChain tarot interpretation
│   │   │   ├── insight_generator.py   # LLM-based insight generation
│   │   │   └── embeddings.py          # Sentence transformer utilities
│   │   ├── utils/
│   │   │   ├── image_processing.py    # Pillow/Albumentations utilities
│   │   │   ├── pdf_generator.py       # ReportLab PDF export
│   │   │   └── excel_generator.py     # openpyxl Excel export
│   │   └── middleware/
│   │       ├── auth_middleware.py
│   │       └── cors.py
│   ├── data/
│   │   ├── tarot_deck.json            # 78-card tarot deck metadata
│   │   └── palm_reference.json        # Palm feature reference data
│   ├── tests/
│   │   ├── test_auth.py
│   │   ├── test_palm.py
│   │   ├── test_tarot.py
│   │   └── test_interpretation.py
│   ├── requirements.txt
│   └── Dockerfile
│
├── docker-compose.yml                 # Multi-container orchestration
├── .github/
│   └── workflows/
│       └── ci.yml                     # GitHub Actions CI/CD
├── .env.example
└── README.md
```

---

## 6. Module-by-Module Implementation Plan

### Module 1: Authentication & User Management
**Files:** `backend/app/routers/auth.py`, `backend/app/services/auth_service.py`, `backend/app/models/user.py`, `frontend/src/app/login/page.js`, `frontend/src/app/register/page.js`

**What it does:**
- JWT-based registration & login with password hashing (bcrypt)
- OAuth2 social login (Google)
- Role-based access control (User, Tarot Reader, Spiritual Consultant, Admin)
- User profile CRUD with spiritual interests, goals, and preferences

**Key Design Decisions:**
- Use **SQLAlchemy** for PostgreSQL ORM with Alembic migrations
- Store JWT tokens in **httpOnly cookies** for security
- Role hierarchy: Admin > Spiritual Consultant > Tarot Reader > User

---

### Module 2: Palm Analysis Engine
**Files:** `backend/app/ml/palm_analyzer.py`, `backend/app/ml/palm_model.py`, `backend/app/services/palm_service.py`, `backend/app/routers/palm.py`

**What it does:**
- Accepts palm image upload → preprocesses (resize, normalize, enhance contrast)
- Uses **MediaPipe Hands** for hand landmark detection (21 keypoints)
- Uses **OpenCV** for line detection (Canny edge + Hough Transform) to find Life, Head, Heart, Fate, Sun lines
- Classifies palm shape and finger structure
- Stores detected features with confidence scores in MongoDB

**Key Design Decisions:**
- **MediaPipe** is chosen over training a custom model because it provides robust hand landmark detection out of the box — reliable, fast, and doesn't require large labeled training data
- OpenCV Hough Line Transform maps detected lines to palmistry lines based on their position relative to MediaPipe landmarks
- A **pre-trained CNN** (fine-tuned on palmistry datasets) provides secondary validation
- Results are passed to the AI Interpretation Engine for narrative generation

**Palm Analysis Pipeline:**
```
Image Upload → Resize/Normalize → MediaPipe Hand Detection → 
Landmark Extraction → ROI Cropping → Edge Detection (Canny) → 
Line Detection (Hough) → Line Classification (position-based) → 
Feature Vector → Confidence Scoring → Store in MongoDB
```

---

### Module 3: Tarot Reading Engine
**Files:** `backend/app/services/tarot_service.py`, `backend/app/routers/tarot.py`, `backend/data/tarot_deck.json`, `frontend/src/app/tarot-reading/page.js`

**What it does:**
- Manages a full 78-card tarot deck (Major + Minor Arcana) with metadata
- Implements card shuffling (cryptographic random) and selection workflows
- Supports 6 spread types: Single Card, Three Card, Relationship, Career, Celtic Cross, Life Path
- Each card position has contextual meaning within the spread
- Card orientation (upright/reversed) affects interpretation

**Key Design Decisions:**
- Tarot deck data stored as a **JSON reference file** loaded at startup, not in DB (it's static)
- Card images will be **generated assets** or sourced from open-license datasets
- Shuffling uses Python's `secrets` module for true randomness
- The reading flow is **interactive on the frontend** — user clicks to "flip" cards with animations

---

### Module 4: AI Interpretation Engine
**Files:** `backend/app/ml/insight_generator.py`, `backend/app/services/ai_interpretation_service.py`, `backend/app/routers/interpretation.py`

**What it does:**
- Takes palm features OR tarot card selections + user context
- Generates rich, personalized interpretations using **LangChain + OpenAI GPT API**
- Produces insights across 7 categories: Personality, Relationships, Career, Finance, Health, Personal Growth, Life Opportunities
- Synthesizes palm + tarot readings when both are available

**Key Design Decisions:**
- **LangChain** provides prompt templating, output parsing, and chain composition
- Prompts are engineered with **user context injection** (age group, interests, goals) for personalization
- Interpretations are stored in MongoDB for history and trend analysis
- A **fallback to HuggingFace models** (e.g., Mistral-7B) is available if OpenAI is unavailable
- Temperature is set to 0.7–0.8 for creative yet coherent interpretations

---

### Module 5: Personality Intelligence & Life Trend Analysis
**Files:** `backend/app/services/personality_service.py`, `backend/app/services/trend_service.py`

**What it does:**
- Builds a **personality profile** from accumulated readings (strengths, weaknesses, traits)
- Analyzes life trends over multiple sessions using reading history
- Identifies patterns, opportunities, and challenges
- Generates personal development recommendations

**Key Design Decisions:**
- Uses **Sentence Transformers** to embed readings and find semantic similarity across sessions
- Personality traits are scored on a normalized scale and stored in PostgreSQL
- Trend analysis uses temporal aggregation of insight scores

---

### Module 6: Spiritual Guidance Scoring Engine
**Files:** `backend/app/services/scoring_service.py`

**What it does:**
Computes the **Weighted Insight Score** per the spec:

```
Insight Score = Palm Analysis Confidence (30%)
             + Tarot Interpretation Relevance (25%)
             + Personality Alignment (20%)
             + User Context Relevance (15%)
             + Reading Consistency (10%)
```

**Key Design Decisions:**
- Each sub-score is computed by its respective service and normalized to 0–100
- Scores are stored per session in PostgreSQL for analytics
- Threshold alerts when a sub-score drops below a configurable minimum

---

### Module 7: Recommendation Engine
**Files:** `backend/app/services/recommendation_service.py`, `backend/app/routers/recommendation.py`

**What it does:**
- Generates recommendations across 5 categories: Personal growth, Relationships, Career, Goals, Spiritual development
- Uses LLM with reading context + personality profile as input
- Ranks recommendations by relevance score

---

### Module 8: Dashboards & Analytics
**Files:** `frontend/src/app/dashboard/` (all pages), `frontend/src/components/dashboard/`, `backend/app/routers/dashboard.py`

**4 Dashboard types:**

| Dashboard | Key Widgets |
|-----------|------------|
| **User** | Reading history, personality chart, latest insights, recommendations |
| **Tarot Reader** | Session analytics, user engagement, reading stats |
| **Spiritual Consultant** | Trend analysis, guidance effectiveness, consultation metrics |
| **Admin** | User management, platform analytics, system health |

**Key Design Decisions:**
- **Chart.js** for simple charts (bar, line, pie) — lightweight
- **Plotly** for complex interactive visualizations (radar charts for personality, trend lines)
- Dashboard data is aggregated via dedicated API endpoints with caching

---

### Module 9: Notifications & Reports
**Files:** `backend/app/services/notification_service.py`, `backend/app/services/report_service.py`, `backend/app/utils/pdf_generator.py`

**What it does:**
- Push notifications for daily guidance, reading reminders, insight updates
- PDF export of reading reports using **ReportLab**
- Excel export of analytics data using **openpyxl**

---

## 7. Milestone-Aligned Execution Plan

### Milestone 1: Weeks 1–2 — Foundation & Auth

| # | Task | Files |
|---|------|-------|
| 1 | Initialize Next.js frontend with Tailwind CSS | `frontend/` |
| 2 | Initialize FastAPI backend with project structure | `backend/` |
| 3 | Set up PostgreSQL + MongoDB with Docker Compose | `docker-compose.yml` |
| 4 | Implement User model + Alembic migrations | `backend/app/models/user.py` |
| 5 | Build JWT auth + OAuth2 endpoints | `backend/app/routers/auth.py` |
| 6 | Build Login/Register/Profile UI pages | `frontend/src/app/login/`, etc. |
| 7 | Implement role-based access middleware | `backend/app/middleware/auth_middleware.py` |
| 8 | Build user profile management (CRUD) | `backend/app/routers/users.py` |
| 9 | Create tarot deck JSON + collect palm reference data | `backend/data/` |
| 10 | Build landing page with premium design | `frontend/src/app/page.js` |

---

### Milestone 2: Weeks 3–4 — Palm & Tarot Engines

| # | Task | Files |
|---|------|-------|
| 1 | Build palm image upload API with preprocessing | `backend/app/routers/palm.py`, `palm_service.py` |
| 2 | Implement MediaPipe hand landmark detection | `backend/app/ml/palm_analyzer.py` |
| 3 | Implement OpenCV line detection + classification | `backend/app/ml/palm_analyzer.py` |
| 4 | Build palm analysis results storage (MongoDB) | `backend/app/services/palm_service.py` |
| 5 | Build palm reading upload + results UI | `frontend/src/app/palm-reading/` |
| 6 | Build tarot deck management + shuffling logic | `backend/app/services/tarot_service.py` |
| 7 | Implement 6 tarot spread types | `backend/app/services/tarot_service.py` |
| 8 | Build interactive tarot card selection UI | `frontend/src/app/tarot-reading/page.js` |
| 9 | Implement basic interpretation generation | `backend/app/ml/tarot_interpreter.py` |
| 10 | Build reading history API + UI | `frontend/src/app/history/page.js` |

---

### Milestone 3: Weeks 5–6 — AI Interpretation & Recommendations

| # | Task | Files |
|---|------|-------|
| 1 | Build LangChain interpretation pipeline | `backend/app/ml/insight_generator.py` |
| 2 | Implement context-aware prompt engineering | `backend/app/services/ai_interpretation_service.py` |
| 3 | Build personality intelligence module | `backend/app/services/personality_service.py` |
| 4 | Build life trend analysis engine | `backend/app/services/trend_service.py` |
| 5 | Implement weighted insight scoring | `backend/app/services/scoring_service.py` |
| 6 | Build recommendation engine | `backend/app/services/recommendation_service.py` |
| 7 | Build personalized user dashboard | `frontend/src/app/dashboard/page.js` |
| 8 | Add personality radar chart + trend visualizations | `frontend/src/components/charts/` |
| 9 | Implement combined palm+tarot reading synthesis | `backend/app/services/ai_interpretation_service.py` |

---

### Milestone 4: Weeks 7–8 — Analytics, Testing & Deployment

| # | Task | Files |
|---|------|-------|
| 1 | Build admin + reader + consultant dashboards | `frontend/src/app/dashboard/admin/`, etc. |
| 2 | Implement notification system | `backend/app/services/notification_service.py` |
| 3 | Build PDF + Excel report generation | `backend/app/utils/pdf_generator.py` |
| 4 | Write API tests (pytest) | `backend/tests/` |
| 5 | End-to-end workflow testing | Manual + automated |
| 6 | Security testing (auth, input validation) | `backend/tests/` |
| 7 | Build Dockerfiles + docker-compose.yml | Root |
| 8 | Set up GitHub Actions CI/CD pipeline | `.github/workflows/ci.yml` |
| 9 | Performance optimization (caching, query optimization) | Throughout |
| 10 | Documentation + README | `README.md` |

---

## 8. Key API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | User registration |
| POST | `/api/auth/login` | JWT login |
| POST | `/api/auth/oauth/google` | Google OAuth2 |
| GET | `/api/users/me` | Get current user profile |
| PUT | `/api/users/me` | Update profile |
| POST | `/api/palm/upload` | Upload palm image for analysis |
| GET | `/api/palm/readings/{id}` | Get palm reading result |
| POST | `/api/tarot/start` | Start tarot reading session |
| POST | `/api/tarot/select-cards` | Select cards for spread |
| GET | `/api/tarot/readings/{id}` | Get tarot reading result |
| GET | `/api/interpretations/{session_id}` | Get AI interpretation |
| GET | `/api/personality/profile` | Get personality profile |
| GET | `/api/trends/analysis` | Get life trend analysis |
| GET | `/api/recommendations` | Get recommendations |
| GET | `/api/dashboard/user` | User dashboard data |
| GET | `/api/dashboard/admin` | Admin dashboard data |
| GET | `/api/notifications` | Get user notifications |
| GET | `/api/reports/{session_id}/pdf` | Export reading as PDF |
| GET | `/api/reports/{session_id}/excel` | Export reading as Excel |

---

## 9. Open Questions

> [!IMPORTANT]
> **OpenAI API Key**: The AI Interpretation Engine requires an OpenAI API key. Do you have one, or should we plan for a fully offline alternative using open-source models (e.g., Ollama + Mistral)?

> [!IMPORTANT]
> **Tarot Card Images**: Should we generate the 78 tarot card images using AI image generation, source them from an open-license dataset, or use simple illustrated placeholders?

> [!NOTE]
> **OAuth2 Provider**: The spec mentions OAuth2. Should we implement Google OAuth only, or also add other providers (GitHub, Facebook)?

> [!NOTE]
> **Cloud Deployment Target**: The spec mentions AWS/Azure. Which cloud provider should we target, or should we keep it Docker-only for now and deploy to any platform?

> [!NOTE]
> **Palm Dataset**: Do you have a specific palmistry image dataset, or should we set up the system to work with any uploaded palm image and rely on MediaPipe + OpenCV for feature extraction without a custom-trained model?

---

## 10. Verification Plan

### Automated Tests
- `pytest` for all backend API endpoints
- `pytest` for ML pipeline unit tests (palm analyzer, tarot interpreter)
- React Testing Library for critical frontend components
- `npm run build` to verify frontend compiles without errors

### Manual Verification
- Upload a palm image → verify line detection and interpretation generation
- Complete a full tarot reading flow → verify card selection, spread display, and interpretation
- Test all 4 role-based dashboards with appropriate test users
- Verify PDF/Excel export downloads correctly
- Test responsive design on mobile viewports
- Docker Compose full stack deployment test
