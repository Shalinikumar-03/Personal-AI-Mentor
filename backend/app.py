"""
Personal AI Mentor — Flask Backend (Reverted to Session Mode)
"""

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from dotenv import load_dotenv
import os
import json
import datetime

# Import our custom logic
from ai_engine import get_ai_response, generate_quiz_content
from database import init_db, get_or_create_memory, save_memory, get_user_stats, db

load_dotenv()
app = Flask(__name__, static_folder='..', static_url_path='/static')
CORS(app)

# --- STATIC FILES ---
@app.route('/')
@app.route('/index.html')
def serve_index():
    return send_from_directory('..', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory('..', path)

# Initialize Database
init_db(app)

def update_streak_and_activity(stats):
    today = datetime.date.today().isoformat()
    if stats.last_active_date == today:
        return 
    
    if stats.last_active_date:
        last_date = datetime.date.fromisoformat(stats.last_active_date)
        if (datetime.date.today() - last_date).days == 1:
            stats.streak += 1
        else:
            stats.streak = 1
    
    stats.last_active_date = today
    db.session.commit()

# --- API ROUTES ---

@app.route("/api/user/stats", methods=["GET"])
def user_stats():
    session_id = request.args.get("session_id", "default_user")
    stats = get_user_stats(session_id)
    update_streak_and_activity(stats)
    return jsonify(stats.to_dict())

@app.route("/api/chat", methods=["POST"])
def chat():
    try:
        data = request.json
        user_message = data.get("message", "").strip()
        topic = data.get("topic", "java")
        session_id = data.get("session_id", "default_user")

        if not user_message:
            return jsonify({"success": False, "reply": "Empty message."}), 400

        memory = get_or_create_memory(session_id, topic)
        stats = get_user_stats(session_id)
        update_streak_and_activity(stats)
        
        ai_reply, error = get_ai_response(user_message, topic, memory)
        if error or not ai_reply:
            return jsonify({"success": False, "reply": None, "use_local": True, "error": str(error)}), 503

        # Memory Update
        memory["chat_history"].append({"role": "user", "content": user_message})
        memory["chat_history"].append({"role": "assistant", "content": ai_reply})
        memory["chat_history"] = memory["chat_history"][-30:]
        save_memory(session_id, topic, memory)
        
        # Stats Update
        stats.xp += 5
        covered = json.loads(stats.topics_covered or "[]")
        if topic not in covered:
            covered.append(topic)
            stats.topics_covered = json.dumps(covered)
        db.session.commit()

        return jsonify({"success": True, "reply": ai_reply, "meta": {"level": (stats.xp // 100) + 1, "xp": stats.xp}})

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route("/api/quiz", methods=["POST"])
def generate_quiz():
    data = request.json
    topic = data.get("topic", "java")
    session_id = data.get("session_id", "default_user")
    
    memory = get_or_create_memory(session_id, topic)
    quiz_data, err = generate_quiz_content(topic, memory["user_level"], memory["previous_questions"])
    
    if err or not quiz_data:
        return jsonify({"success": False, "error": err}), 500
        
    return jsonify({"success": True, "questions": quiz_data})

@app.route("/api/quiz/score", methods=["POST"])
def save_score():
    data = request.json
    topic = data.get("topic", "java")
    session_id = data.get("session_id", "default_user")
    score = data.get("score", 0)
    total = data.get("total", 5)
    wrong_subtopics = data.get("wrong_subtopics", [])
    
    memory = get_or_create_memory(session_id, topic)
    stats = get_user_stats(session_id)
    
    # Process Score
    memory["quiz_scores"].append(round((score / total) * 100))
    for sub in wrong_subtopics:
        if sub not in memory["weak_areas"]:
            memory["weak_areas"].append(sub)
    
    # Adaptive Difficulty
    avg = sum(memory["quiz_scores"][-5:]) / len(memory["quiz_scores"][-5:])
    if avg >= 80: memory["user_level"] = "advanced"
    elif avg >= 50: memory["user_level"] = "intermediate"
    
    save_memory(session_id, topic, memory)
    
    # Award XP + Total Problems
    update_streak_and_activity(stats)
    stats.xp += (score * 10)
    stats.total_problems_solved += score
    db.session.commit()
    
    return jsonify({"success": True})

@app.route("/api/health")
def health():
    # Properly check if API Key is configured to remove the UI warning
    has_key = bool(os.getenv("GEMINI_API_KEY", "").strip())
    return jsonify({"status": "ok", "api_key_configured": has_key})

if __name__ == "__main__":
    app.run(debug=True, port=5000)
