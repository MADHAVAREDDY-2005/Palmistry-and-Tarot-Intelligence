# API Documentation

This document catalogs the REST API endpoints provided by the FastAPI backend.

*(Note: Endpoints will be documented with exact request/response schemas as they are implemented.)*

## Auth & Users
- `POST /api/auth/register`: User registration.
- `POST /api/auth/login`: JWT login.
- `POST /api/auth/oauth/google`: Google OAuth2 login.
- `GET /api/users/me`: Get current user profile.
- `PUT /api/users/me`: Update profile preferences and goals.

## Palm Analysis Engine
- `POST /api/palm/upload`: Upload palm image for analysis (returns session ID).
- `GET /api/palm/readings/{id}`: Retrieve results of a palm reading session.

## Tarot Reading Engine
- `POST /api/tarot/start`: Start a new tarot reading session (select spread).
- `POST /api/tarot/select-cards`: Submit selected cards for interpretation.
- `GET /api/tarot/readings/{id}`: Retrieve full tarot reading interpretation.

## AI Interpretations & Trends
- `GET /api/interpretations/{session_id}`: Get synthesized AI interpretation.
- `GET /api/personality/profile`: Retrieve aggregated personality profile.
- `GET /api/trends/analysis`: Retrieve life trend analysis.
- `GET /api/recommendations`: Retrieve personalized recommendations.

## Dashboards
- `GET /api/dashboard/user`: Data for user dashboard.
- `GET /api/dashboard/admin`: Data for admin dashboard.
- `GET /api/dashboard/reader`: Data for tarot reader dashboard.
- `GET /api/dashboard/consultant`: Data for spiritual consultant dashboard.

## System Services
- `GET /api/notifications`: Get user notifications.
- `GET /api/reports/{session_id}/pdf`: Generate and download reading as PDF.
- `GET /api/reports/{session_id}/excel`: Generate and download analytics as Excel.
