from fastapi import APIRouter, Depends, HTTPException
from typing import List, Dict, Any
from datetime import datetime

from app.database import get_mongo
from app.middleware.auth_middleware import require_user
from app.models.user import User
from app.schemas.report import ReportExportData

router = APIRouter()

@router.get("/export/portfolio", response_model=ReportExportData)
async def export_full_portfolio(
    current_user: User = Depends(require_user),
    mongo_db = Depends(get_mongo)
):
    """
    Fetch all reading history (Tarot, Palm, Insights) for the current user 
    and format it into a clean JSON structure ready for PDF/Excel generation on the frontend.
    """
    uid = str(current_user.id)
    
    tarot_readings = []
    palm_readings = []
    
    # 1. Fetch all Tarot Readings
    t_cur = mongo_db.tarot_readings.find({"user_id": uid}).sort("created_at", -1)
    async for doc in t_cur:
        # Clean up ObjectId and standardize
        tarot_readings.append({
            "id": str(doc["_id"]),
            "date": doc["created_at"].isoformat() if isinstance(doc["created_at"], datetime) else str(doc["created_at"]),
            "spread": doc.get("spread_name", "Unknown"),
            "question": doc.get("question", "N/A"),
            "insight": doc.get("interpretation", {}).get("report", "No report generated")
        })
        
    # 2. Fetch all Palm Readings
    p_cur = mongo_db.palm_readings.find({"user_id": uid}).sort("created_at", -1)
    async for doc in p_cur:
        palm_readings.append({
            "id": str(doc["_id"]),
            "date": doc["created_at"].isoformat() if isinstance(doc["created_at"], datetime) else str(doc["created_at"]),
            "primary_shape": doc.get("raw_analysis", {}).get("hand_shape", {}).get("primary_element", "Unknown"),
            "insight": doc.get("interpretation", {}).get("report", "No report generated")
        })

    # You could also fetch personality & trend data here if desired
    
    return ReportExportData(
        user_id=uid,
        user_name=current_user.name,
        export_type="full_portfolio",
        generated_at=datetime.utcnow().isoformat(),
        data={
            "tarot_history": tarot_readings,
            "palm_history": palm_readings
        }
    )
