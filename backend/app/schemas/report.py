from pydantic import BaseModel, ConfigDict
from typing import List, Dict, Any, Optional
from datetime import datetime

class ReportExportData(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    user_id: str
    user_name: str
    export_type: str # 'full_portfolio', 'tarot_history', 'palm_history'
    generated_at: str
    data: Dict[str, Any] # Flexible dict to hold the actual records
