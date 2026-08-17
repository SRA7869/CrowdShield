"""
CrowdShield AI Service - Phase 4, Steps 9-13
Run: uvicorn main:app --reload --port 8001

Express backend calls POST /analyze/{zone_id} with an image (multipart)
and gets back count, density, congestion status, risk level, and a
recommendation - ready to forward straight into Socket.io / MongoDB.
"""

import time
from collections import deque

import cv2
import numpy as np
from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO

app = FastAPI(title="CrowdShield AI Service")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

# ---- Step 9: Load model once at startup ----
model = YOLO("yolov8n.pt")  # nano = fastest, swap to yolov8s.pt for better accuracy
PERSON_CLASS_ID = 0  # COCO class 0 = "person"

# per-zone history of centroids, used to estimate movement speed (Step 11)
zone_history: dict[str, deque] = {}

# ---- thresholds (tune these from your dataset / venue) ----
DENSITY_THRESHOLD = 2.0       # people per sqm -> "very crowded"
SPEED_THRESHOLD = 15.0        # px/frame average displacement -> "slow movement"
HIGH_RISK_DENSITY = 3.0


def detect_people(frame: np.ndarray):
    """Step 9: run YOLOv8, return count + centroids of detected people."""
    results = model(frame, classes=[PERSON_CLASS_ID], verbose=False)[0]
    centroids = []
    for box in results.boxes.xyxy.cpu().numpy():
        x1, y1, x2, y2 = box
        centroids.append(((x1 + x2) / 2, (y1 + y2) / 2))
    return len(centroids), centroids


def calc_density(people_count: int, area_sqm: float) -> float:
    """Step 10: density = people / area."""
    if area_sqm <= 0:
        return 0.0
    return round(people_count / area_sqm, 2)


def estimate_movement(zone_id: str, centroids: list, max_history: int = 5) -> float:
    """
    Step 11 (movement part): average frame-to-frame displacement of
    detected centroids, compared to the last stored frame for this zone.
    Returns average px displacement (lower = more congested/stuck).
    """
    history = zone_history.setdefault(zone_id, deque(maxlen=max_history))

    if not history or not centroids:
        history.append(centroids)
        return float("inf")  # no baseline yet -> treat as "moving fine"

    prev_centroids = history[-1]
    if not prev_centroids:
        history.append(centroids)
        return float("inf")

    # naive nearest-neighbor matching (good enough for a hackathon demo)
    displacements = []
    for c in centroids:
        dists = [np.hypot(c[0] - p[0], c[1] - p[1]) for p in prev_centroids]
        displacements.append(min(dists))

    history.append(centroids)
    return round(float(np.mean(displacements)), 2) if displacements else float("inf")


def detect_congestion(density: float, avg_speed: float) -> dict:
    """Step 11: flag crowded zones, slow movement, bottlenecks."""
    very_crowded = density > DENSITY_THRESHOLD
    slow_movement = avg_speed < SPEED_THRESHOLD
    bottleneck = very_crowded and slow_movement
    return {
        "very_crowded": very_crowded,
        "slow_movement": slow_movement,
        "bottleneck": bottleneck,
    }


def predict_risk(density: float, avg_speed: float) -> str:
    """Step 12: simple rule-based risk classification. Swap for an ML
    model later (e.g. train a logistic regression / small MLP on
    density + speed + trend features once you have logged data)."""
    if density > HIGH_RISK_DENSITY and avg_speed < SPEED_THRESHOLD:
        return "high"
    if density > DENSITY_THRESHOLD or avg_speed < SPEED_THRESHOLD:
        return "medium"
    return "low"


def recommend_action(risk: str, congestion: dict, zone_id: str) -> list[str]:
    """Step 13: recommendation engine."""
    if risk == "high":
        return [
            f"Open alternate gate away from {zone_id}",
            "Redirect incoming crowd to adjacent zone",
            "Deploy security personnel immediately",
            "Trigger public announcement to ease inflow",
        ]
    if risk == "medium":
        if congestion["bottleneck"]:
            return ["Deploy additional stewards to ease bottleneck", "Monitor closely for next 2 minutes"]
        return ["Increase monitoring frequency", "Prepare gate/redirect plan on standby"]
    return ["No action needed", "Continue routine monitoring"]


@app.post("/analyze/{zone_id}")
async def analyze(zone_id: str, area_sqm: float = Form(...), file: UploadFile = File(...)):
    """
    Main endpoint your Express backend hits per zone.
    multipart/form-data: file=<image>, area_sqm=<float>
    """
    t0 = time.time()
    contents = await file.read()
    npimg = np.frombuffer(contents, np.uint8)
    frame = cv2.imdecode(npimg, cv2.IMREAD_COLOR)

    people_count, centroids = detect_people(frame)
    density = calc_density(people_count, area_sqm)
    avg_speed = estimate_movement(zone_id, centroids)
    congestion = detect_congestion(density, avg_speed)
    risk = predict_risk(density, avg_speed)
    recommendation = recommend_action(risk, congestion, zone_id)

    return {
        "zone_id": zone_id,
        "people_count": people_count,
        "area_sqm": area_sqm,
        "density": density,
        "avg_movement_px": None if avg_speed == float("inf") else avg_speed,
        "congestion": congestion,
        "risk": risk,
        "recommendation": recommendation,
        "processing_time_ms": round((time.time() - t0) * 1000, 1),
    }


@app.get("/health")
def health():
    return {"status": "ok"}
