from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class NotificationBase(BaseModel):
    user_id: str
    title: str
    message: str
    type: str # 'guidance', 'reminder', 'alert', 'announcement'
    is_read: bool = False
    created_at: datetime = datetime.utcnow()

class NotificationCreate(NotificationBase):
    pass

class NotificationResponse(NotificationBase):
    model_config = ConfigDict(from_attributes=True)
    id: str
