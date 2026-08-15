from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import engine
from .models import Base
from .auth import router
from .palm.router import router as palm_router
from .tarot.router import router as tarot_router
from .insights.router import router as insights_router
from .admin.router import router as admin_router
from .reports.router import router as reports_router
from .analytics.router import router as analytics_router

import socket

_original_getaddrinfo = socket.getaddrinfo
def _getaddrinfo_ipv4(host, port, family=0, type=0, proto=0, flags=0):
    return _original_getaddrinfo(host, port, socket.AF_INET, type, proto, flags)
socket.getaddrinfo = _getaddrinfo_ipv4
app = FastAPI(
    title="Palmistry & Tarot Intelligence Platform API",
    version="1.0.0"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://palmistry-tarot-frontend.onrender.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)
app.include_router(palm_router)
app.include_router(tarot_router)
app.include_router(insights_router)
app.include_router(admin_router)
app.include_router(reports_router)
app.include_router(analytics_router)
@app.get("/")
def home():
    return {
        "message": "Palmistry & Tarot Backend Running"
    }