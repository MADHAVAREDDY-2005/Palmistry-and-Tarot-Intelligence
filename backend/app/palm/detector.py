import cv2
import mediapipe as mp


class PalmDetector:

    def __init__(self):
        self.mp_hands = mp.solutions.hands

        self.hands = self.mp_hands.Hands(
            static_image_mode=True,
            max_num_hands=1,
            min_detection_confidence=0.7
        )

        self.drawer = mp.solutions.drawing_utils

    def detect(self, image):

        rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)

        results = self.hands.process(rgb)

        if not results.multi_hand_landmarks:
            return None

        hand_landmarks = results.multi_hand_landmarks[0]

        landmark_points = []

        h, w, _ = image.shape

        for landmark in hand_landmarks.landmark:

            x = int(landmark.x * w)
            y = int(landmark.y * h)

            landmark_points.append((x, y))

        return {
            "landmarks": landmark_points,
            "mediapipe": hand_landmarks
        }