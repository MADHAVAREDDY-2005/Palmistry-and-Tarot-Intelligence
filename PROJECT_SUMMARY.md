# Palmistry & Tarot Intelligence Platform — Project Summary

## Overview

An AI-powered web platform that analyzes palm images and tarot card
selections to generate personalized spiritual insights — covering
personality traits, relationships, career, life trends, and
self-reflection. Built across four milestones over an 8-week plan.

**Tech stack**: Python/FastAPI backend, React + Vite frontend,
PostgreSQL database, OpenCV/MediaPipe for palm analysis, OpenAI APIs
for AI interpretation, Docker for containerization, deployed on
Render.

---

## Milestone 1 — Authentication & Profile Setup

Built JWT-based registration and login with role-based access control
for four roles (User, Tarot Reader, Spiritual Consultant,
Administrator), each routing to its own dashboard. Passwords are
hashed before storage, and signup requires email verification via a
6-digit code before the account is activated.

## Milestone 2 — Palm Analysis & Tarot Engines

Built the palm analysis engine using MediaPipe hand landmark detection
combined with OpenCV's Hough transform to detect the major palm lines
(life, head, heart, fate, sun) and classify palm shape/finger
structure. Built the tarot engine as a virtual deck supporting several
spread types (single card, three card, relationship, career, Celtic
cross, life path), with random card selection and orientation per
reading. Both engines output structured, confidence-scored data that
later milestones build on.

## Milestone 3 — AI Interpretation & Recommendations

Built an AI interpretation engine that feeds the structured palm/tarot
data into the OpenAI API to generate personalized readings, plus a
personality intelligence module, a life trend analysis engine, and a
recommendation engine for growth/relationship/career guidance. All
scores (palm confidence, tarot relevance, personality alignment)
combine into one overall spiritual guidance score, calculated as a
visible weighted formula rather than a single opaque number.

## Milestone 4 — Dashboards, Testing & Deployment

**Deployment**: Containerized the backend and frontend with Docker
(multi-stage build for the frontend, served via Nginx), pushed both
images to Docker Hub, and deployed backend, frontend, and a PostgreSQL
database as separate Render Web Services — using Docker Hub images
rather than a connected Git repo, since the base repository is a
mentor-owned private repo. All secrets (database credentials, JWT
key, email API key) are set as environment variables in Render, not
committed to the repo. Along the way, fixed a broken Gmail SMTP
integration (Render's free tier blocks outbound SMTP) by switching to
Brevo's HTTP-based email API, and fixed a frontend routing issue where
direct navigation to a route caused a 404, by adding an Nginx fallback
to `index.html` for client-side routing.

**Dashboards**: Added a backend `analytics` module with role-gated
endpoints that aggregate existing reading data (counts, averages,
groupings) for the Tarot Reader and Spiritual Consultant dashboards,
and rewired the User dashboard to pull real stats instead of
placeholder numbers — no new database tables required.

**Forgot Password**: Reused the existing verification-code columns on
the User model (originally built for signup) to also handle password
resets, avoiding a database migration. Added matching
`/forgot-password` and `/reset-password` endpoints and frontend pages.

**UI polish**: Replaced native browser `alert()` popups with a custom
toast notification component matching the app's theme, and fixed the
dashboard sidebar to stay fixed in place while scrolling.

**Version control**: All work committed to a personal branch
(`jarusha`) off the shared repository, staged and pushed milestone by
milestone.

---

## Final Status

All four milestones are complete. The platform is fully deployed with
working end-to-end flows for registration, email verification,
password recovery, palm reading, tarot reading, AI-generated
insights, reading history with PDF/Excel export, and role-specific
dashboards for all four user roles.
