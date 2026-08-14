from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import io

from ..auth import get_current_user
from ..database import get_db
from ..models import PalmReading, TarotReading, User
from ..palm.service import PalmService
from ..tarot.service import TarotService
from .pdf_builder import build_palm_report, build_tarot_report
from .excel_builder import build_history_excel

router = APIRouter(prefix="/reports", tags=["Reports"])

palm_service = PalmService()
tarot_service = TarotService()


def _check_ownership(reading, current_user: User):
    if reading is None:
        raise HTTPException(status_code=404, detail="Reading not found.")
    if current_user.role != "Administrator" and reading.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="You can only export your own readings.")


@router.get("/palm/{reading_id}/pdf")
def export_palm_pdf(
    reading_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    reading_row = db.query(PalmReading).filter(PalmReading.id == reading_id).first()
    _check_ownership(reading_row, current_user)

    reading = palm_service.get_reading(db, reading_id)
    user = db.query(User).filter(User.id == reading_row.user_id).first()

    pdf_bytes = build_palm_report(user.full_name if user else "User", reading)

    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=palm_reading_{reading_id}.pdf"},
    )

@router.get("/history/excel")
def export_history_excel(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    palm_readings = palm_service.get_history(db, current_user.email)
    tarot_readings = tarot_service.get_history(db, current_user.email)

    excel_bytes = build_history_excel(current_user.full_name, palm_readings, tarot_readings)

    return StreamingResponse(
        io.BytesIO(excel_bytes),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=reading_history.xlsx"},
    )


@router.get("/tarot/{reading_id}/pdf")
def export_tarot_pdf(
    reading_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    reading_row = db.query(TarotReading).filter(TarotReading.id == reading_id).first()
    _check_ownership(reading_row, current_user)

    reading = tarot_service.get_reading(db, reading_id)
    user = db.query(User).filter(User.id == reading_row.user_id).first()

    pdf_bytes = build_tarot_report(user.full_name if user else "User", reading)

    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=tarot_reading_{reading_id}.pdf"},
    )