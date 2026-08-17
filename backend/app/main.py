import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
import time
from app.routers import auth, users, palm, tarot, personality, trend, scoring, recommendation, dashboard, notifications, reports
from app.database import Base, engine
from app.models.user import User
from app.models.reading_session import ReadingSession

Base.metadata.create_all(bind=engine)

# Configure Logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("infosys-api")

app = FastAPI(
    title="AI Palmistry & Tarot Intelligence Platform API",
    description="API for Authentication and RBAC - Module 1",
    version="1.0.0"
)

@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    logger.info(
        f"Path: {request.url.path} | Method: {request.method} | Status: {response.status_code} | Time: {process_time:.4f}s"
    )
    return response

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])
app.include_router(palm.router, prefix="/api/palm", tags=["Palm Analysis"])
app.include_router(tarot.router, prefix="/api/tarot", tags=["Tarot Reading"])
app.include_router(personality.router, prefix="/api/personality", tags=["Personality Intelligence"])
app.include_router(trend.router, prefix="/api/trend", tags=["Life Trend Analysis"])
app.include_router(scoring.router, prefix="/api/scoring", tags=["Spiritual Guidance Scoring"])
app.include_router(recommendation.router, prefix="/api/recommendation", tags=["Recommendation Engine"])
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["Dashboard & Analytics"])
app.include_router(notifications.router, prefix="/api/notifications", tags=["Notification System"])
app.include_router(reports.router, prefix="/api/reports", tags=["Export & Reports"])
@app.get("/health")
def health_check():
    return {"status": "healthy"}
