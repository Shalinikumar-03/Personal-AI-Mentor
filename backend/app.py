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

# Set higher timeout for long-running Gemini API calls (120 seconds)
app.config['JSON_SORT_KEYS'] = False
app.config['SEND_FILE_MAX_AGE_DEFAULT'] = 31536000

# --- FAVICON FIX (404 prevention) ---
@app.route('/favicon.ico')
def favicon():
    return '', 204  # Return 204 No Content instead of 404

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
        
        # Ensure previous_questions is populated from chat history if empty
        if not memory.get("previous_questions") and memory.get("chat_history"):
            # Extract user messages from chat history as previously asked questions
            memory["previous_questions"] = [
                entry["content"] for entry in memory["chat_history"] 
                if entry.get("role") == "user"
            ][-50:]
        
        ai_reply, error = get_ai_response(user_message, topic, memory)
        if error or not ai_reply:
            # ✅ BETTER ERROR MESSAGES - Now catches quota exceeded
            error_msg = str(error).lower()
            
            # Quota exceeded (free tier limit hit)
            if "quota" in error_msg or "resource exhausted" in error_msg or "429" in error_msg:
                user_error = "📊 FREE TIER QUOTA EXCEEDED: You've hit the 20 requests/day limit. Wait 24 hours OR upgrade to a paid plan at https://aistudio.google.com/app/billing"
            # Invalid/expired API key
            elif "invalid api key" in error_msg or "authentication" in error_msg or "unauthenticated" in error_msg:
                user_error = "🔑 INVALID API KEY: Your Gemini API key is invalid or expired. Get a new one at https://aistudio.google.com/app/apikeys"
            # Rate limit (too many in short time)
            elif "rate_limit" in error_msg:
                user_error = "⏳ RATE LIMIT: Too fast. Wait a moment and try again."
            # Network issues
            elif "network" in error_msg or "connection" in error_msg:
                user_error = "🌐 NETWORK ERROR: Can't reach Gemini API."
            # Timeout
            elif "timeout" in error_msg or "deadline" in error_msg:
                user_error = "⚠️ TIMEOUT: Request took too long."
            else:
                user_error = f"❌ ERROR: {error_msg[:100] if error_msg else 'Unknown error'}"
            
            return jsonify({"success": False, "reply": user_error, "use_local": True, "error": str(error)}), 503

        # Memory Update
        memory["chat_history"].append({"role": "user", "content": user_message})
        memory["chat_history"].append({"role": "assistant", "content": ai_reply})
        memory["chat_history"] = memory["chat_history"][-30:]
        
        # Track previous questions to prevent AI from repeating answers
        previous_questions = memory.get("previous_questions", [])
        previous_questions.append(user_message)
        memory["previous_questions"] = previous_questions[-50:]  # Keep last 50 questions
        
        # Simple progress tracking (counting interactions)
        memory["progress_count"] = memory.get("progress_count", 0) + 1
        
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
        # ✅ BETTER ERROR HANDLING
        print(f"[API Error] Chat endpoint error: {str(e)}")
        return jsonify({"success": False, "error": "⚠️ Server error. Please try again."}), 500

@app.route("/api/quiz", methods=["POST"])
def generate_quiz():
    data = request.json
    topic = data.get("topic", "java")
    difficulty = data.get("difficulty", "easy")
    session_id = data.get("session_id", "default_user")
    
    memory = get_or_create_memory(session_id, topic)
    quiz_data, err = generate_quiz_content(topic, difficulty, memory["previous_questions"])
    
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

@app.route("/api/export-chat", methods=["POST"])
def export_chat():
    """
    ✅ NEW FEATURE: Export chat history as TXT or JSON
    User can download their entire conversation with the AI
    """
    try:
        data = request.json
        topic = data.get("topic", "java")
        session_id = data.get("session_id", "default_user")
        export_format = data.get("format", "txt")  # "txt" or "json"
        
        memory = get_or_create_memory(session_id, topic)
        chat_history = memory.get("chat_history", [])
        
        if not chat_history:
            return jsonify({"success": False, "error": "No chat history to export"}), 400
        
        if export_format == "json":
            # Export as JSON
            export_data = {
                "topic": topic,
                "session_id": session_id,
                "exported_at": datetime.datetime.now().isoformat(),
                "messages": chat_history
            }
            content = json.dumps(export_data, indent=2)
            filename = f"chat_{topic}_{session_id}.json"
            
        else:  # txt format (default)
            # Export as readable TXT
            lines = [
                f"=== AI Mentor Chat Export ===",
                f"Topic: {topic.upper()}",
                f"Exported: {datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
                f"Messages: {len(chat_history)}",
                f"{'=' * 40}\n"
            ]
            
            for i, msg in enumerate(chat_history, 1):
                role = "You" if msg.get("role") == "user" else "AI Mentor"
                content_text = msg.get("content", "")
                lines.append(f"\n[{i}] {role}:")
                lines.append(content_text)
                lines.append("-" * 40)
            
            content = "\n".join(lines)
            filename = f"chat_{topic}_{session_id}.txt"
        
        return jsonify({
            "success": True,
            "content": content,
            "filename": filename,
            "format": export_format
        })
        
    except Exception as e:
        print(f"[Export Error] {str(e)}")
        return jsonify({"success": False, "error": "Failed to export chat"}), 500

# --- SEARCH CHAT HISTORY ---
@app.route("/api/search", methods=["GET"])
def search_chat():
    try:
        query = request.args.get("q", "").strip().lower()
        topic = request.args.get("topic", "java")
        session_id = request.args.get("session_id", "default_user")
        
        if not query or len(query) < 2:
            return jsonify({"success": False, "message": "Query too short (min 2 chars)"}), 400
        
        memory = get_or_create_memory(session_id, topic)
        chat_history = memory.get("chat_history", [])
        
        # ✅ SEARCH: Find matching messages (user questions + AI answers)
        results = []
        for i, msg in enumerate(chat_history):
            content = msg.get("content", "").lower()
            if query in content:
                results.append({
                    "index": i,
                    "role": msg.get("role"),
                    "content": msg.get("content"),
                    "match_position": content.find(query)
                })
        
        return jsonify({
            "success": True,
            "query": query,
            "matches_found": len(results),
            "results": results[:20]  # Limit to 20 results
        })
    
    except Exception as e:
        print(f"[Search Error] {str(e)}")
        return jsonify({"success": False, "error": "Search failed"}), 500


# --- BOOKMARK MANAGEMENT ---
bookmarks_storage = {}  # {session_id: {message_index: timestamp}}

@app.route("/api/bookmarks", methods=["POST"])
def manage_bookmarks():
    try:
        data = request.json
        action = data.get("action", "add")  # add or remove
        message_index = data.get("message_index")
        topic = data.get("topic", "java")
        session_id = data.get("session_id", "default_user")
        
        if session_id not in bookmarks_storage:
            bookmarks_storage[session_id] = {}
        
        if action == "add":
            bookmarks_storage[session_id][str(message_index)] = datetime.datetime.now().isoformat()
            return jsonify({"success": True, "action": "bookmarked", "message_index": message_index})
        
        elif action == "remove":
            bookmarks_storage[session_id].pop(str(message_index), None)
            return jsonify({"success": True, "action": "unbookmarked", "message_index": message_index})
        
        else:
            return jsonify({"success": False, "error": "Invalid action"}), 400
    
    except Exception as e:
        print(f"[Bookmark Error] {str(e)}")
        return jsonify({"success": False, "error": "Bookmark operation failed"}), 500


@app.route("/api/bookmarks", methods=["GET"])
def get_bookmarks():
    try:
        topic = request.args.get("topic", "java")
        session_id = request.args.get("session_id", "default_user")
        
        memory = get_or_create_memory(session_id, topic)
        chat_history = memory.get("chat_history", [])
        
        bookmarked_indices = bookmarks_storage.get(session_id, {})
        bookmarked_messages = []
        
        for idx_str, timestamp in bookmarked_indices.items():
            idx = int(idx_str)
            if idx < len(chat_history):
                bookmarked_messages.append({
                    "index": idx,
                    "message": chat_history[idx],
                    "bookmarked_at": timestamp
                })
        
        return jsonify({
            "success": True,
            "total_bookmarks": len(bookmarked_messages),
            "bookmarks": bookmarked_messages
        })
    
    except Exception as e:
        print(f"[Get Bookmarks Error] {str(e)}")
        return jsonify({"success": False, "error": "Failed to retrieve bookmarks"}), 500


# --- CHAT STATISTICS ---
@app.route("/api/stats/detailed", methods=["GET"])
def detailed_stats():
    try:
        topic = request.args.get("topic", "java")
        session_id = request.args.get("session_id", "default_user")
        
        memory = get_or_create_memory(session_id, topic)
        chat_history = memory.get("chat_history", [])
        stats = get_user_stats(session_id)
        
        # ✅ Calculate stats
        user_messages = [m for m in chat_history if m.get("role") == "user"]
        ai_messages = [m for m in chat_history if m.get("role") == "assistant"]
        
        total_chars = sum(len(m.get("content", "")) for m in chat_history)
        avg_question_length = sum(len(m.get("content", "")) for m in user_messages) / len(user_messages) if user_messages else 0
        avg_answer_length = sum(len(m.get("content", "")) for m in ai_messages) / len(ai_messages) if ai_messages else 0
        
        return jsonify({
            "success": True,
            "topic": topic,
            "session_stats": {
                "total_interactions": len(user_messages),
                "user_questions": len(user_messages),
                "ai_responses": len(ai_messages),
                "total_characters": int(total_chars),
                "avg_question_length": int(avg_question_length),
                "avg_answer_length": int(avg_answer_length)
            },
            "user_level": memory.get("user_level", "beginner"),
            "bookmarks_count": len(bookmarks_storage.get(session_id, {})),
            "xp": stats.xp,
            "streak": stats.streak
        })
    
    except Exception as e:
        print(f"[Stats Error] {str(e)}")
        return jsonify({"success": False, "error": "Failed to calculate stats"}), 500


@app.route("/api/health")
def health():
    # Properly check if API Key is configured to remove the UI warning
    has_key = bool(os.getenv("GEMINI_API_KEY", "").strip())
    return jsonify({"status": "ok", "api_key_configured": has_key})

if __name__ == "__main__":
    app.run(debug=True, port=5000)
