from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import engine
from .models import Base
from .auth import router
from .palm.router import router as palm_router
from .tarot.router import router as tarot_router
from .insights.router import router as insights_router
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Palmistry & Tarot Intelligence Platform API",
    version="1.0.0"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)
app.include_router(palm_router)
app.include_router(tarot_router)
app.include_router(insights_router)

@app.get("/")
def home():
    return {
        "message": "Palmistry & Tarot Backend Running"
    }