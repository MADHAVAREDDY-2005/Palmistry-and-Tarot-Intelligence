# Setup Guide

## Requirements
- Docker Desktop (or Docker Engine + Docker Compose) installed on your machine.
- An active `GEMINI_API_KEY`.

## Running the Platform in Production (Docker)

This is the recommended approach for mentors and reviewers. The entire platform (Frontend, Backend, PostgreSQL, and MongoDB) has been containerized.

1. Ensure Docker is running.
2. Open a terminal in the root project directory (`infosys-proj`).
3. Set your Gemini API Key in the `.env` file or export it:
   ```bash
   export GEMINI_API_KEY="your-api-key"
   ```
4. Run the master build command:
   ```bash
   docker-compose up --build -d
   ```
5. Wait ~60 seconds for the databases to initialize and the containers to start.

### Accessing the Platform
- **Frontend App:** Navigate to `http://localhost:3000`
- **Backend API:** Navigate to `http://localhost:8000/api`
- **API Swagger Docs:** Navigate to `http://localhost:8000/docs`

## Running Locally (Development Mode)

If you need to run the application outside of Docker for active development:

1. **Start the Databases** (PostgreSQL & MongoDB):
   ```bash
   docker-compose up postgres mongodb -d
   ```

2. **Start the Backend**:
   ```bash
   cd backend
   pip install -r requirements.txt
   uvicorn app.main:app --reload
   ```

3. **Start the Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
