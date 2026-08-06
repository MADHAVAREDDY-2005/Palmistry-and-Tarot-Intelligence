# Architecture

This document describes the high-level architecture of the AI Palmistry & Tarot Intelligence Platform.

## System Architecture

The platform follows a modern separated client-server architecture with dedicated ML services.

### 1. Frontend (Client Layer)
- **Framework:** Next.js with React.js
- **Styling:** Tailwind CSS
- **Responsibilities:** UI rendering, routing, API communication (BFF pattern), interactive tarot flows, dashboard visualizations (Chart.js/Plotly).

### 2. Backend (API Layer)
- **Framework:** FastAPI (Python)
- **Responsibilities:** REST API exposure, authentication (JWT/OAuth2), business logic, workflow orchestration, PDF/Excel report generation.

### 3. AI/ML Layer
- **Computer Vision:** OpenCV + MediaPipe (for hand landmark detection and palm line extraction). Secondary models via TensorFlow/PyTorch.
- **NLP & Interpretation:** LangChain + OpenAI API / HuggingFace Transformers (for narrative insight generation).
- **Text Analysis:** Sentence Transformers (for finding semantic similarity in reading histories to build personality profiles).

### 4. Data Layer
- **Structured Data:** PostgreSQL (User data, roles, scoring history, notifications, recommendations).
- **Semi-Structured Data:** MongoDB (Detailed reading outputs, AI interpretations, tarot deck configurations).

### 5. Infrastructure Layer
- **Containerization:** Docker & Docker Compose
- **Hosting:** Cloud Platform (AWS/Azure target)
- **CI/CD:** GitHub Actions

## Data Flow Diagram
*(To be added / expanded as components are implemented)*
