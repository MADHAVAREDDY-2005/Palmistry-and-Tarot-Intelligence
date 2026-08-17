from fastapi import APIRouter, Depends, HTTPException
from typing import List
from datetime import datetime
from bson import ObjectId

from app.database import get_mongo
from app.middleware.auth_middleware import require_user, require_admin
from app.models.user import User
from app.schemas.notification import NotificationResponse, NotificationCreate
from app.services.llm_service import get_llm_client

router = APIRouter()

def doc_to_notification(doc: dict) -> NotificationResponse:
    return NotificationResponse(
        id=str(doc["_id"]),
        user_id=doc["user_id"],
        title=doc["title"],
        message=doc["message"],
        type=doc["type"],
        is_read=doc.get("is_read", False),
        created_at=doc["created_at"]
    )

@router.get("/", response_model=List[NotificationResponse])
async def get_notifications(
    current_user: User = Depends(require_user),
    mongo_db = Depends(get_mongo)
):
    """Get all notifications for the current user."""
    uid = str(current_user.id)
    cursor = mongo_db.notifications.find({"user_id": uid}).sort("created_at", -1).limit(50)
    
    notifications = []
    async for doc in cursor:
        notifications.append(doc_to_notification(doc))
        
    return notifications

@router.put("/{notification_id}/read", response_model=NotificationResponse)
async def mark_notification_read(
    notification_id: str,
    current_user: User = Depends(require_user),
    mongo_db = Depends(get_mongo)
):
    """Mark a specific notification as read."""
    if not ObjectId.is_valid(notification_id):
        raise HTTPException(status_code=400, detail="Invalid notification ID")
        
    result = await mongo_db.notifications.find_one_and_update(
        {"_id": ObjectId(notification_id), "user_id": str(current_user.id)},
        {"$set": {"is_read": True}},
        return_document=True
    )
    
    if not result:
        raise HTTPException(status_code=404, detail="Notification not found")
        
    return doc_to_notification(result)

@router.post("/generate-daily", response_model=NotificationResponse)
async def generate_daily_guidance(
    current_user: User = Depends(require_user),
    mongo_db = Depends(get_mongo)
):
    """Generate a daily spiritual guidance notification if one doesn't exist for today."""
    uid = str(current_user.id)
    
    # Check if a guidance notification was already generated today
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    
    existing = await mongo_db.notifications.find_one({
        "user_id": uid,
        "type": "guidance",
        "created_at": {"$gte": today_start}
    })
    
    if existing:
        return doc_to_notification(existing)
        
    # Generate new guidance
    client = get_llm_client()
    guidance_message = "Embrace the energy of the day. The universe aligns with your intentions. Seek balance in your actions."
    
    if client:
        try:
            prompt = f"Write a short, single-sentence daily spiritual guidance or daily horoscope for a user on a Tarot and Palmistry app. Make it inspiring and mystical."
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt
            )
            if response and response.text:
                guidance_message = response.text.strip().replace('"', '')
        except Exception as e:
            pass # fallback to default message

    new_notification = {
        "user_id": uid,
        "title": "Daily Spiritual Guidance",
        "message": guidance_message,
        "type": "guidance",
        "is_read": False,
        "created_at": datetime.utcnow()
    }
    
    result = await mongo_db.notifications.insert_one(new_notification)
    new_notification["_id"] = result.inserted_id
    
    return doc_to_notification(new_notification)

@router.post("/announce", response_model=dict)
async def create_platform_announcement(
    title: str,
    message: str,
    current_user: User = Depends(require_admin),
    mongo_db = Depends(get_mongo)
):
    """Admin endpoint to create a platform-wide announcement (simulated)."""
    # In a real app, this might broadcast or insert to all users, or save a global announcement
    # Here we just acknowledge the request for MVP
    return {"status": "success", "message": "Announcement broadcast triggered."}
