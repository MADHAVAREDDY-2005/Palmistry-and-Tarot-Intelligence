from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, users, palm, tarot, personality, trend, scoring, recommendation, dashboard
from app.database import Base, engine

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Palmistry & Tarot Intelligence Platform API",
    description="API for Authentication and RBAC - Module 1",
    version="1.0.0"
)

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

@app.get("/health")
def health_check():
    return {"status": "healthy"}
