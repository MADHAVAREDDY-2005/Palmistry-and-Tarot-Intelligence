# Vercel Deployment Guide

This guide explains how to deploy the AI Palmistry & Tarot Intelligence Platform to Vercel. Vercel is highly optimized for frontend frameworks like Next.js. While it can also host Python backends using Serverless Functions, your backend currently relies on long-running processes, Docker, PostgreSQL, and MongoDB (as seen in your `render.yaml`).

Therefore, the **recommended and most robust architecture** is to split the deployment:
1. **Frontend**: Hosted on Vercel (Next.js)
2. **Backend & Databases**: Hosted on Render or a similar platform (using your existing `render.yaml`)

---

## 🏗️ Option 1: Split Deployment (Highly Recommended)
Deploy the Next.js frontend to Vercel, and the FastAPI backend + DBs to Render.

### Step 1: Deploy Backend to Render
1. Push your code to a GitHub repository.
2. Log into [Render.com](https://render.com) and create a new **Blueprint Instance**.
3. Connect your GitHub repository and point it to the `render.yaml` file in the root directory.
4. Render will automatically provision your PostgreSQL, MongoDB, and FastAPI backend.
5. Once deployed, note the backend URL (e.g., `https://infosys-backend.onrender.com`).

### Step 2: Deploy Frontend to Vercel
1. Log into [Vercel](https://vercel.com) and click **Add New Project**.
2. Import your GitHub repository.
3. **Configure Project Settings**:
   - **Framework Preset**: Next.js
   - **Root Directory**: `frontend` (Click edit and select the `frontend` folder).
4. **Environment Variables**:
   - Expand the "Environment Variables" section.
   - Add `NEXT_PUBLIC_API_URL` and set its value to your Render backend URL + `/api` (e.g., `https://infosys-backend.onrender.com/api`).
5. Click **Deploy**. Vercel will build and launch your frontend.

---

## ⚡ Option 2: Deploy Everything on Vercel (Serverless Backend)

If you strictly want to deploy the *entire* codebase (Frontend + Backend) on Vercel, you will need to make architectural changes because Vercel doesn't run Docker containers or stateful databases natively. 

### Step 1: Move Databases to Cloud Providers
You must migrate your databases to managed cloud providers:
- **PostgreSQL**: Migrate to [Neon](https://neon.tech), [Supabase](https://supabase.com), or [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres).
- **MongoDB**: Migrate to [MongoDB Atlas](https://www.mongodb.com/atlas).

### Step 2: Prepare the Monorepo for Vercel
Vercel looks for an `api/` directory in the root for serverless functions, or uses `vercel.json` rewrites. 

Create a `vercel.json` file in your root directory:

```json
{
  "rewrites": [
    {
      "source": "/api/(.*)",
      "destination": "/backend/app/main.py"
    },
    {
      "source": "/(.*)",
      "destination": "/frontend/$1"
    }
  ],
  "builds": [
    {
      "src": "frontend/package.json",
      "use": "@vercel/next"
    },
    {
      "src": "backend/app/main.py",
      "use": "@vercel/python"
    }
  ]
}
```

### Step 3: Update `backend/requirements.txt`
Ensure all dependencies (FastAPI, SQLAlchemy, PyMongo, etc.) are explicitly listed in `backend/requirements.txt` for Vercel's Python builder.

### Step 4: Deploy to Vercel
1. In Vercel, import your project.
2. Keep the **Root Directory** as the root of the repo (do not select `frontend`).
3. Add all necessary environment variables:
   - `DATABASE_URL` (Your Neon/Supabase Postgres connection string)
   - `MONGO_URL` (Your MongoDB Atlas connection string)
   - `JWT_SECRET_KEY`
   - `GEMINI_API_KEY`
4. Click **Deploy**.

> [!WARNING]
> Serverless Python functions on Vercel have cold starts, a 10-second timeout on the Hobby plan (50MB function size limit), and cannot maintain persistent connections efficiently without connection pooling (e.g., PgBouncer). 

## Summary
For this specific project structure, **Option 1 (Vercel for Frontend, Render for Backend)** is the most reliable approach since it fully utilizes your existing `render.yaml` configuration.
