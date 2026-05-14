from flask import Flask, jsonify, request
from flask_cors import CORS
import requests

app = Flask(__name__)
CORS(app)

# Using the key found in the codebase
GOOGLE_API_KEY = "AIzaSyDbzbOWisZVCtG6omn-BxqC3VB5Mi20-LI"

@app.route("/health")
def health():
    return jsonify({
        "status": "online"
    })

import base64
import numpy as np
import cv2
from io import BytesIO
from PIL import Image

# Global buffer for emotion smoothing
emotion_history = []
BUFFER_SIZE = 15

def extract_features(image_data, audio_intensity):
    """
    Advanced Feature Extraction Engine
    Analyzes visual and acoustic markers to generate a feature vector.
    """
    try:
        # Decode image
        header, encoded = image_data.split(",", 1)
        data = base64.b64decode(encoded)
        nparr = np.frombuffer(data, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if img is None:
            return None

        # 1. Edge Density (Tension)
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        edges = cv2.Canny(gray, 100, 200)
        edge_density = np.sum(edges > 0) / (img.shape[0] * img.shape[1])
        
        # 2. Brightness (Energy)
        brightness = np.mean(gray) / 255.0
        
        # 3. Saturation (Vibrancy)
        hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
        saturation = np.mean(hsv[:, :, 1]) / 255.0
        
        # 4. Color Peak (Warm vs Cool)
        # Warm colors (Red/Yellow) often correlate with higher arousal (Happy/Angry)
        avg_hue = np.mean(hsv[:, :, 0]) / 180.0
        
        # 5. Audio Intensity (Direct from frontend)
        audio = min(1.0, audio_intensity)

        # Feature Vector: [EdgeDensity, Brightness, Saturation, Audio, Hue]
        return np.array([edge_density, brightness, saturation, audio, avg_hue])
    except Exception as e:
        print(f"Feature Extraction Error: {e}")
        return None

def predict_emotion(features, pet_type):
    """
    Heuristic-based Weighted Classification Model
    Refined to prevent 'Playful' from being a catch-all.
    """
    # Index: [EdgeDensity, Brightness, Saturation, Audio, Hue]
    weights = {
        "Angry":    np.array([0.9, 0.5, 0.7, 0.9, 0.1]),  # High tension, high audio, low hue (reddish)
        "Sad":      np.array([0.1, 0.2, 0.2, 0.1, 0.6]),  # Low tension, dark, muted, cool colors
        "Playful":  np.array([0.5, 0.8, 0.9, 0.7, 0.3]),  # Moderate tension, bright, vibrant
        "Relaxed":  np.array([0.1, 0.6, 0.5, 0.0, 0.5]),  # Low tension, quiet
        "Nervous":  np.array([0.6, 0.5, 0.3, 0.2, 0.4]),  # Mid tension, lower energy
        "Scared":   np.array([0.8, 0.3, 0.3, 0.2, 0.7]),  # High tension, muted, cool/neutral
        "Excited":  np.array([0.7, 0.9, 1.0, 0.9, 0.2]),  # High arousal, high energy
    }

    scores = {}
    for emotion, weight_vec in weights.items():
        similarity = np.dot(features, weight_vec) / (np.linalg.norm(features) * np.linalg.norm(weight_vec) + 1e-6)
        scores[emotion] = similarity

    # Get dominant emotion
    emotion = max(scores, key=scores.get)
    confidence = scores[emotion] * 100

    return emotion, confidence

@app.route("/analyze", methods=["POST"])
def analyze():
    global emotion_history
    try:
        data = request.json or {}
        image_data = data.get("image")
        pet_type = data.get("petType", "Dog")
        audio_intensity = data.get("audioIntensity", 0)

        if not image_data:
            return jsonify({"error": "No image data provided"}), 400

        features = extract_features(image_data, audio_intensity)
        if features is None:
            return jsonify({"error": "Failed to process image"}), 500

        emotion, confidence = predict_emotion(features, pet_type)

        # Apply Confidence Threshold (Strict Requirement)
        if confidence < 60:
            return jsonify({
                "emotion": "Unable to confidently detect emotion",
                "confidence": round(confidence, 1),
                "interpretation": "The AI core requires a clearer view or more distinct behavioral markers.",
                "reason": "Feature match score below 60% threshold."
            })

        # Multi-frame smoothing (Majority Voting)
        emotion_history.append(emotion)
        if len(emotion_history) > BUFFER_SIZE:
            emotion_history.pop(0)
        
        # Get most common in history
        from collections import Counter
        stable_emotion = Counter(emotion_history).most_common(1)[0][0]

        # Interpretations based on Pet Type
        interpretations = {
            "Angry": f"Your {pet_type.lower()} is showing significant facial tension and vocal aggression.",
            "Sad": f"Low energy levels and muted colors suggest your {pet_type.lower()} might be feeling down.",
            "Playful": f"Vibrant markers and active audio indicate your {pet_type.lower()} is ready for engagement.",
            "Relaxed": f"Minimal tension and steady audio levels show a state of calm contentment.",
            "Scared": f"High visual tension combined with low audio suggests defensive anxiety.",
            "Excited": f"Peak activity levels across all sensors show maximum positive arousal!",
            "Nervous": f"Erratic edge density and moderate audio indicate uncertainty."
        }

        return jsonify({
            "emotion": stable_emotion,
            "confidence": round(confidence, 1),
            "interpretation": interpretations.get(stable_emotion, f"Behavioral markers consistent with {stable_emotion.lower()}."),
            "reason": f"Analyzed edge density ({features[0]:.2f}), luminance ({features[1]:.2f}), and acoustic peak ({features[3]:.2f})."
        })
    except Exception as e:
        print(f"Analysis Error: {e}")
        return jsonify({"error": str(e)}), 500

@app.route("/nearby-clinics")
def nearby_clinics():

    try:

        lat = request.args.get("lat")
        lng = request.args.get("lng")

        if not lat or not lng:
            return jsonify({
                "error": "GPS coordinates missing"
            }), 400

        url = (
            "https://maps.googleapis.com/maps/api/place/nearbysearch/json"
            f"?location={lat},{lng}"
            "&radius=10000"
            "&keyword=veterinary"
            f"&key={GOOGLE_API_KEY}"
        )

        # Log for debugging (internal only)
        # print(f"Fetching: {url}")

        response = requests.get(url, timeout=10)

        data = response.json()

        clinics = []

        for place in data.get("results", []):

            clinics.append({
                "id": place.get("place_id"),
                "name": place.get("name"),
                "rating": place.get("rating", "N/A"),
                "address": place.get("vicinity"),
                "lat": place.get("geometry", {}).get("location", {}).get("lat"),
                "lng": place.get("geometry", {}).get("location", {}).get("lng")
            })

        return jsonify(clinics)

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500

import os

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(
        host="0.0.0.0",
        port=port,
        debug=False,
        threaded=True
    )