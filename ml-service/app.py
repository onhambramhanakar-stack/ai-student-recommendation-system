"""
Flask ML Microservice for AI-Based Personalized Career Recommendation System.
Runs on port 5001 by default.
"""

from __future__ import annotations

import os
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS

from recommender import CareerRecommender
from agent_mentor import CareerMentorAgent

load_dotenv()

app = Flask(__name__)
CORS(app)

recommender = CareerRecommender()
mentor_agent = CareerMentorAgent(recommender)


@app.route("/health", methods=["GET"])
def health_check():
    """Verify ML service availability and dataset health."""
    return jsonify(
        {
            "status": "ok",
            "service": "python-ml-recommender",
            "model": "TfidfVectorizer + Cosine Similarity + Multi-Factor Weighted Scoring",
            "careers_loaded": len(recommender.careers_df),
            "courses_loaded": len(recommender.courses_df),
        }
    )


@app.route("/api/ml/recommend", methods=["POST"])
def recommend_careers():
    """Score and rank careers for a student profile payload."""
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Invalid JSON payload. Expected student profile object."}), 400

    result = recommender.recommend(payload)
    return jsonify(result), 200


@app.route("/api/ml/skill-gap", methods=["POST"])
def skill_gap_analysis():
    """Compute matched vs missing skills and learning resources for a target career."""
    payload = request.get_json(silent=True) or {}
    career_slug = str(payload.get("career_slug") or "").strip()
    student_skills = payload.get("technical_skills") or []

    if not career_slug:
        return jsonify({"error": "career_slug is required."}), 400

    analysis = recommender.analyze_skill_gap(student_skills, career_slug)
    if analysis is None:
        return jsonify({"error": f"Career '{career_slug}' not found in dataset."}), 404

    return jsonify(analysis), 200


@app.route("/api/ml/careers", methods=["GET"])
def list_careers():
    """Return the full career catalog loaded from careers_dataset.csv."""
    return jsonify({"careers": recommender.get_careers_catalog()}), 200


@app.route("/api/ml/courses", methods=["GET"])
def list_courses():
    """Return courses loaded from courses_dataset.csv with optional comma-separated skills filter."""
    skills_param = request.args.get("skills", "").strip()
    target_skills = [s.strip() for s in skills_param.split(",") if s.strip()] if skills_param else None
    return jsonify({"courses": recommender.get_courses_catalog(target_skills)}), 200


@app.route("/api/ml/agent/monitor", methods=["POST"])
def agent_monitor():
    """Monitor all student work across profile, assessments, skills, and roadmap."""
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Invalid JSON payload for AI Agent monitoring."}), 400
    report = mentor_agent.monitor_student(payload)
    return jsonify(report), 200


@app.route("/api/ml/agent/chat", methods=["POST"])
def agent_chat():
    """Interactive AI Career Mentor coaching endpoint grounded in student telemetry."""
    payload = request.get_json(silent=True) or {}
    message = str(payload.get("message") or "").strip()
    if not message:
        return jsonify({"error": "message is required."}), 400
    response = mentor_agent.chat(message, payload)
    return jsonify(response), 200


if __name__ == "__main__":
    port = int(os.getenv("ML_PORT", "5001"))
    debug = os.getenv("FLASK_DEBUG", "false").lower() == "true"
    print(f"[ML Service] Starting Scikit-learn Career Recommender API on http://localhost:{port}")
    app.run(host="0.0.0.0", port=port, debug=debug)
