import json

from sqlalchemy.orm import Session

from ..models import PalmReading, User
from .detector import PalmDetector
from .features import PalmShapeAnalyzer
from .interpreter import PalmInterpreter
from .lines import PalmLineDetector
from .preprocess import PalmPreprocessor


class PalmService:

    def __init__(self):
        self.detector = PalmDetector()
        self.line_detector = PalmLineDetector()
        self.interpreter = PalmInterpreter()

    def analyze(self, image_path: str, db: Session, email: str | None = None):
        processed = PalmPreprocessor.preprocess(image_path)

        detection = self.detector.detect(processed["original"])

        if detection is None:
            return {
                "success": False,
                "message": (
                    "No hand detected. Try a clearer, well-lit photo of an "
                    "open palm facing the camera."
                ),
            }

        landmarks = detection["landmarks"]

        line_features = self.line_detector.detect(
            processed["enhanced"], landmarks, processed["original"].shape
        )
        shape_features = PalmShapeAnalyzer.analyze(landmarks)

        user = None
        if email:
            user = db.query(User).filter(User.email == email).first()

        user_context = None
        if user:
            user_context = {
                "life_focus": user.life_focus,
                "reading_style": user.reading_style,
                "dominant_hand": user.dominant_hand,
            }

        reading_result = self.interpreter.interpret(line_features, shape_features, user_context)

        def line_label(name):
            feat = line_features[name]
            if not feat["present"]:
                return "Not clearly visible"
            return f"{feat['length_label'].capitalize()}, {feat['clarity']}"

        reading = PalmReading(
            user_id=user.id if user else None,
            image_path=image_path,
            life_line=line_label("life_line"),
            head_line=line_label("head_line"),
            heart_line=line_label("heart_line"),
            fate_line=line_label("fate_line"),
            sun_line=line_label("sun_line"),
            palm_shape=shape_features["palm_shape"],
            finger_structure=shape_features["finger_structure"],
            confidence=reading_result["confidence"],
            summary=reading_result["overall_summary"],
            features=json.dumps({"lines": line_features, "shape": shape_features}),
            insights=json.dumps(reading_result["insights"]),
        )

        db.add(reading)
        db.commit()
        db.refresh(reading)

        return {
            "success": True,
            "id": reading.id,
            "palm_shape": reading.palm_shape,
            "finger_structure": reading.finger_structure,
            "life_line": reading.life_line,
            "head_line": reading.head_line,
            "heart_line": reading.heart_line,
            "fate_line": reading.fate_line,
            "sun_line": reading.sun_line,
            "confidence": reading.confidence,
            "summary": reading.summary,
            "insights": reading_result["insights"],
        }

    def get_history(self, db: Session, email: str):
        user = db.query(User).filter(User.email == email).first()
        if not user:
            return []

        readings = (
            db.query(PalmReading)
            .filter(PalmReading.user_id == user.id)
            .order_by(PalmReading.created_at.desc())
            .all()
        )

        return [
            {
                "id": r.id,
                "palm_shape": r.palm_shape,
                "confidence": r.confidence,
                "summary": r.summary,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in readings
        ]

    def get_reading(self, db: Session, reading_id: int):
        reading = db.query(PalmReading).filter(PalmReading.id == reading_id).first()
        if not reading:
            return None

        return {
            "success": True,
            "id": reading.id,
            "palm_shape": reading.palm_shape,
            "finger_structure": reading.finger_structure,
            "life_line": reading.life_line,
            "head_line": reading.head_line,
            "heart_line": reading.heart_line,
            "fate_line": reading.fate_line,
            "sun_line": reading.sun_line,
            "confidence": reading.confidence,
            "summary": reading.summary,
            "insights": json.loads(reading.insights) if reading.insights else {},
        }