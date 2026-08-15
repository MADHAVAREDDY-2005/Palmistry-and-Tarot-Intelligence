from datetime import datetime, timedelta, timezone

from sqlalchemy import func
from sqlalchemy.orm import Session

from ..models import PalmReading, TarotReading, User


class AnalyticsService:
    def __init__(self, db: Session):
        self.db = db

    def get_tarot_reader_overview(self) -> dict:
        total_tarot = self.db.query(func.count(TarotReading.id)).scalar() or 0
        avg_tarot_confidence = self.db.query(func.avg(TarotReading.confidence)).scalar()

        seven_days_ago = datetime.now(timezone.utc) - timedelta(days=7)
        readings_7d = (
            self.db.query(func.count(TarotReading.id))
            .filter(TarotReading.created_at >= seven_days_ago)
            .scalar()
            or 0
        )

        spread_counts = (
            self.db.query(TarotReading.spread_name, func.count(TarotReading.id))
            .group_by(TarotReading.spread_name)
            .all()
        )

        activity_chart = self._tarot_activity_last_n_days(days=14)
        recent_readings = self._recent_tarot_readings(limit=10)

        return {
            "total_tarot_readings": total_tarot,
            "avg_tarot_confidence": round(avg_tarot_confidence, 3) if avg_tarot_confidence else None,
            "readings_last_7_days": readings_7d,
            "readings_by_spread": {name: count for name, count in spread_counts},
            "activity_chart": activity_chart,
            "recent_readings": recent_readings,
        }

    def get_consultant_overview(self) -> dict:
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

        activity_chart = self._combined_activity_last_n_days(days=14)
        top_engaged_users = self._top_engaged_users(limit=5)

        return {
            "total_users": total_users,
            "total_readings": total_palm + total_tarot,
            "new_users_last_7_days": new_users_7d,
            "avg_palm_confidence": round(avg_palm_confidence, 3) if avg_palm_confidence else None,
            "avg_tarot_confidence": round(avg_tarot_confidence, 3) if avg_tarot_confidence else None,
            "activity_chart": activity_chart,
            "top_engaged_users": top_engaged_users,
        }

    def _tarot_activity_last_n_days(self, days: int) -> dict:
        start = datetime.now(timezone.utc) - timedelta(days=days - 1)

        rows = (
            self.db.query(func.date(TarotReading.created_at), func.count(TarotReading.id))
            .filter(TarotReading.created_at >= start)
            .group_by(func.date(TarotReading.created_at))
            .all()
        )
        by_date = {str(d): c for d, c in rows}

        labels, series = [], []
        for i in range(days):
            day = (start + timedelta(days=i)).date()
            labels.append(day.strftime("%b %d"))
            series.append(by_date.get(str(day), 0))

        return {"labels": labels, "tarot": series}

    def _combined_activity_last_n_days(self, days: int) -> dict:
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

        labels, palm_series, tarot_series = [], [], []
        for i in range(days):
            day = (start + timedelta(days=i)).date()
            key = str(day)
            labels.append(day.strftime("%b %d"))
            palm_series.append(palm_by_date.get(key, 0))
            tarot_series.append(tarot_by_date.get(key, 0))

        return {"labels": labels, "palm": palm_series, "tarot": tarot_series}

    def _recent_tarot_readings(self, limit: int = 10) -> list:
        rows = (
            self.db.query(TarotReading, User)
            .join(User, TarotReading.user_id == User.id)
            .order_by(TarotReading.created_at.desc())
            .limit(limit)
            .all()
        )

        return [
            {
                "id": reading.id,
                "user_email": user.email,
                "spread_name": reading.spread_name,
                "confidence": reading.confidence,
                "created_at": reading.created_at.isoformat() if reading.created_at else None,
            }
            for reading, user in rows
        ]

    def _top_engaged_users(self, limit: int = 5) -> list:
        palm_counts = dict(
            self.db.query(PalmReading.user_id, func.count(PalmReading.id))
            .group_by(PalmReading.user_id)
            .all()
        )
        tarot_counts = dict(
            self.db.query(TarotReading.user_id, func.count(TarotReading.id))
            .group_by(TarotReading.user_id)
            .all()
        )

        combined = {}
        for uid, count in palm_counts.items():
            combined[uid] = combined.get(uid, 0) + count
        for uid, count in tarot_counts.items():
            combined[uid] = combined.get(uid, 0) + count

        top_ids = sorted(combined.items(), key=lambda x: x[1], reverse=True)[:limit]

        result = []
        for uid, total in top_ids:
            user = self.db.query(User).filter(User.id == uid).first()
            if user:
                result.append(
                    {
                        "email": user.email,
                        "full_name": user.full_name,
                        "total_readings": total,
                    }
                )
        return result