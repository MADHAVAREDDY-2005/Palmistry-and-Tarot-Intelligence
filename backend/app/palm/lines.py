"""
Palm line detection.

Real palmistry-grade line detection is an open research problem, so this module
uses a practical heuristic instead of claiming clinical accuracy:

1. Detect crease-like edges in the palm region with Canny + a probabilistic
   Hough transform.
2. Classify each detected segment into one of the five named lines (life,
   head, heart, fate, sun) using its position *relative to the hand
   landmarks* (wrist + finger-base knuckles), since palm size/rotation varies
   a lot between photos.
3. Summarize each line's presence, length and "clarity" (how consistent the
   matching segments are) into a small feature dict that the interpreter can
   turn into human-readable text.

This is intentionally simple and explainable rather than a black-box model,
which makes it easy to tune the region boundaries below as you test with
real photos.
"""

import math

import cv2
import numpy as np

# MediaPipe hand landmark indices we care about
WRIST = 0
THUMB_CMC = 1
INDEX_MCP = 5
MIDDLE_MCP = 9
RING_MCP = 13
PINKY_MCP = 17


class PalmLineDetector:

    # Region boundaries are expressed as fractions of the palm ROI's
    # width (x) and height (y), with (0, 0) at the top-left of the ROI and
    # (1, 1) at the bottom-right. Tune these if a line consistently gets
    # misclassified against real sample images.
    REGIONS = {
        "heart_line": {"x": (0.05, 0.95), "y": (0.05, 0.30), "angle": (0, 40)},
        "head_line": {"x": (0.10, 0.95), "y": (0.35, 0.60), "angle": (0, 35)},
        "life_line": {"x": (0.0, 0.45), "y": (0.15, 0.95), "angle": (35, 90)},
        "fate_line": {"x": (0.40, 0.65), "y": (0.30, 0.95), "angle": (55, 90)},
        "sun_line": {"x": (0.60, 0.90), "y": (0.10, 0.55), "angle": (55, 90)},
    }

    def _palm_roi(self, landmarks, image_shape):
        """
        Build a bounding box around the palm (wrist + the four finger-base
        knuckles), padded a little so the crease lines near the edges aren't
        clipped.
        """
        h, w = image_shape[:2]

        points = [
            landmarks[WRIST],
            landmarks[THUMB_CMC],
            landmarks[INDEX_MCP],
            landmarks[MIDDLE_MCP],
            landmarks[RING_MCP],
            landmarks[PINKY_MCP],
        ]

        xs = [p[0] for p in points]
        ys = [p[1] for p in points]

        pad_x = int((max(xs) - min(xs)) * 0.25) + 10
        pad_y = int((max(ys) - min(ys)) * 0.25) + 10

        x1 = max(0, min(xs) - pad_x)
        x2 = min(w, max(xs) + pad_x)
        y1 = max(0, min(ys) - pad_y)
        y2 = min(h, max(ys) + pad_y)

        return x1, y1, x2, y2

    def _segment_angle(self, x1, y1, x2, y2):
        angle = math.degrees(math.atan2(abs(y2 - y1), abs(x2 - x1) + 1e-6))
        return angle

    def detect(self, enhanced_image, landmarks, image_shape):
        """
        enhanced_image: full-frame CLAHE-enhanced grayscale image
        landmarks: list of (x, y) pixel coordinates from PalmDetector
        image_shape: shape of the *original* image the landmarks were computed on
        """

        x1, y1, x2, y2 = self._palm_roi(landmarks, image_shape)
        roi = enhanced_image[y1:y2, x1:x2]

        if roi.size == 0:
            return self._empty_result()

        roi_h, roi_w = roi.shape[:2]

        edges = cv2.Canny(roi, 40, 120)
        edges = cv2.dilate(edges, np.ones((2, 2), np.uint8), iterations=1)

        segments = cv2.HoughLinesP(
            edges,
            rho=1,
            theta=np.pi / 180,
            threshold=25,
            minLineLength=int(min(roi_w, roi_h) * 0.18),
            maxLineGap=8,
        )

        # Each bucket collects the endpoints of every matching segment (not
        # just their individual lengths) so we can measure the overall span
        # the line covers - Hough often returns many overlapping short
        # segments along the same crease, and summing their lengths would
        # wildly overcount the line's true length.
        buckets = {name: [] for name in self.REGIONS}

        if segments is not None:
            for seg in segments:
                sx1, sy1, sx2, sy2 = seg[0]

                nx = ((sx1 + sx2) / 2) / roi_w
                ny = ((sy1 + sy2) / 2) / roi_h
                angle = self._segment_angle(sx1, sy1, sx2, sy2)

                for name, region in self.REGIONS.items():
                    xr, yr, ar = region["x"], region["y"], region["angle"]
                    if xr[0] <= nx <= xr[1] and yr[0] <= ny <= yr[1] and ar[0] <= angle <= ar[1]:
                        buckets[name].append((sx1, sy1))
                        buckets[name].append((sx2, sy2))
                        break  # a segment only ever counts toward one line

        roi_diag = math.hypot(roi_w, roi_h)

        # segment_count (for clarity) is tracked separately from the point
        # list used for span, since each segment contributes 2 points.
        segment_counts = {
            name: len(points) // 2 for name, points in buckets.items()
        }

        return {
            name: self._summarize(name, points, segment_counts[name], roi_diag)
            for name, points in buckets.items()
        }

    def _summarize(self, name, points, segment_count, roi_diag):
        present = segment_count > 0

        # Span = the greatest distance between any two matched endpoints,
        # i.e. how far the line actually stretches across the palm - not
        # the sum of every overlapping segment's own length.
        span = 0.0
        for i in range(len(points)):
            for j in range(i + 1, len(points)):
                d = math.hypot(points[i][0] - points[j][0], points[i][1] - points[j][1])
                if d > span:
                    span = d

        # Normalize against the ROI diagonal so results are comparable
        # regardless of image resolution.
        relative_length = round(span / roi_diag, 3) if roi_diag else 0.0

        if not present:
            clarity = "not clearly visible"
        elif segment_count <= 4:
            clarity = "clear and continuous"
        elif segment_count <= 15:
            clarity = "slightly broken"
        else:
            clarity = "fragmented"

        if relative_length >= 0.35:
            length_label = "long"
        elif relative_length >= 0.15:
            length_label = "medium"
        else:
            length_label = "short"

        return {
            "line": name,
            "present": present,
            "relative_length": relative_length,
            "length_label": length_label if present else "not detected",
            "segment_count": segment_count,
            "clarity": clarity,
        }

    def _empty_result(self):
        return {
            name: {
                "line": name,
                "present": False,
                "relative_length": 0.0,
                "length_label": "not detected",
                "segment_count": 0,
                "clarity": "not clearly visible",
            }
            for name in self.REGIONS
        }