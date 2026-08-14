import json
from datetime import datetime, timedelta, timezone

from sqlalchemy import func
from sqlalchemy.orm import Session

from ..models import PalmReading, TarotReading, User


class AdminService:
    def __init__(self, db: Session):
        self.db = db

    def get_overview(self) -> dict:
        total_users = self.db.query(func.count(User.id)).scalar() or 0
        total_palm = self.db.query(func.count(PalmReading.id)).scalar() or 0
        total_tarot = self.db.query(func.count(TarotReading.id)).scalar() or 0

        seven_days_ago = datetime.now(timezone.utc) - timedelta(days=7)
        new_users_7d = (
            self.db.query(func.count(User.id))
            .filter(User.created_at >= seven_days_ago)
            .scalar()
            or 0
        )

        avg_palm_confidence = self.db.query(func.avg(PalmReading.confidence)).scalar()
        avg_tarot_confidence = self.db.query(func.avg(TarotReading.confidence)).scalar()

        role_counts = (
            self.db.query(User.role, func.count(User.id))
            .group_by(User.role)
            .all()
        )

        activity_chart = self._activity_last_n_days(days=14)

        return {
            "total_users": total_users,
            "total_palm_readings": total_palm,
            "total_tarot_readings": total_tarot,
            "total_readings": total_palm + total_tarot,
            "new_users_last_7_days": new_users_7d,
            "avg_palm_confidence": round(avg_palm_confidence, 3) if avg_palm_confidence else None,
            "avg_tarot_confidence": round(avg_tarot_confidence, 3) if avg_tarot_confidence else None,
            "users_by_role": {role: count for role, count in role_counts},
            "activity_chart": activity_chart,
        }

    def _activity_last_n_days(self, days: int) -> dict:
        start = datetime.now(timezone.utc) - timedelta(days=days - 1)

        palm_rows = (
            self.db.query(func.date(PalmReading.created_at), func.count(PalmReading.id))
            .filter(PalmReading.created_at >= start)
            .group_by(func.date(PalmReading.created_at))
            .all()
        )
        tarot_rows = (
            self.db.query(func.date(TarotReading.created_at), func.count(TarotReading.id))
            .filter(TarotReading.created_at >= start)
            .group_by(func.date(TarotReading.created_at))
            .all()
        )

        palm_by_date = {str(d): c for d, c in palm_rows}
        tarot_by_date = {str(d): c for d, c in tarot_rows}

        labels = []
        palm_series = []
        tarot_series = []
        for i in range(days):
            day = (start + timedelta(days=i)).date()
            key = str(day)
            labels.append(day.strftime("%b %d"))
            palm_series.append(palm_by_date.get(key, 0))
            tarot_series.append(tarot_by_date.get(key, 0))

        return {"labels": labels, "palm": palm_series, "tarot": tarot_series}

    def get_users(self, limit: int = 100, offset: int = 0) -> list:
        users = (
            self.db.query(User)
            .order_by(User.created_at.desc())
            .offset(offset)
            .limit(limit)
            .all()
        )

        result = []
        for u in users:
            palm_count = (
                self.db.query(func.count(PalmReading.id))
                .filter(PalmReading.user_id == u.id)
                .scalar()
                or 0
            )
            tarot_count = (
                self.db.query(func.count(TarotReading.id))
                .filter(TarotReading.user_id == u.id)
                .scalar()
                or 0
            )
            result.append(
                {
                    "id": u.id,
                    "full_name": u.full_name,
                    "email": u.email,
                    "role": u.role,
                    "is_verified": u.is_verified,
                    "created_at": u.created_at.isoformat() if u.created_at else None,
                    "palm_readings": palm_count,
                    "tarot_readings": tarot_count,
                }
            )
        return result