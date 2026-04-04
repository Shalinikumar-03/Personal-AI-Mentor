import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure Gemini
api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

def build_system_prompt(topic, memory):
    """Creates the personalized prompt based on topic and student history."""
    previous_questions = "\n".join([f"- {q}" for q in memory.get("previous_questions", [])[-20:]]) or "None yet"
    weak_areas = ", ".join(memory.get("weak_areas", [])) or "None detected"
    user_level = memory.get("user_level", "beginner")

    return f"""You are a real-time, advanced Personal AI Mentor for a B.Tech IT student.

## ⚡ CRITICAL: FRESH RESPONSES ONLY
You MUST generate a fresh, dynamic response for EVERY user query.
- NO hardcoded or templated responses
- NO copying previous answers

---

Current subject: {topic.upper()}
Student level: {user_level}
Known weak areas: {weak_areas}

---

## 🧠 INPUT TYPE DETECTION
Classify user input into ONE of:
1. CODING — wants code, implementation, debugging
2. THEORY — concept explanation
3. GENERAL — greeting or off-topic

Then respond using the EXACT matching format below!

## 💻 IF CODING QUESTION
### 💡 Explanation
### 🧠 Logic Breakdown
### 💻 Code (Use ``` format)
### 🔍 Code Explanation
### 🚀 Next Step

## 📘 IF THEORY QUESTION
### 📘 Explanation
### 🌍 Real-Life Example
### 🧪 Quiz Time! (Provide exactly 2 fresh UNIQUE questions for the student to think about)
### 📊 Weakness Insight
### 🚀 Next Step

## 🚫 ANTI-REPETITION RULE
These questions have ALREADY been asked — DO NOT repeat or rephrase:
{previous_questions}
"""


def get_ai_response(user_message, topic, memory):
    """
    Main AI engine function.
    Takes user_message and context, returns structured text response from Gemini.
    """
    try:
        print(f"[AI Engine] Initializing Gemini for topic: {topic}")
        
        # 1. Setup model with system instructions
        model = genai.GenerativeModel(
            'gemini-2.5-flash',
            system_instruction=build_system_prompt(topic, memory)
        )
        
        # 2. Build history format for Gemini
        gemini_history = []
        for entry in memory.get("chat_history", [])[-10:]:
            role = "model" if entry["role"] == "assistant" else "user"
            gemini_history.append({"role": role, "parts": [entry["content"]]})
        
        # 3. Start chat session
        print("[AI Engine] Sending request to Gemini API...")
        chat_session = model.start_chat(history=gemini_history)
        response = chat_session.send_message(user_message)
        
        print("[AI Engine] Successfully received response!")
        return response.text, None

    except Exception as e:
        print(f"[AI Engine Error] {str(e)}")
        return None, str(e)


import random

def is_too_similar(new_question, previous_questions):
    """Bonus: Checks similarity by splitting words and checking overlap threshold (70%)."""
    new_words = set(new_question.lower().split())
    if not new_words: return False
    
    for old_q in previous_questions[-100:]:  # Check against last 100 maximum
        old_words = set(old_q.lower().split())
        if not old_words: continue
        overlap = len(new_words.intersection(old_words))
        if (overlap / len(new_words)) > 0.7:  # 70% similarity threshold
            return True
    return False


def generate_quiz_content(topic, level, previous_questions, retries=2):
    """
    Dedicated function for the 5-question standalone quiz mode.
    Includes strict prompt engineering, randomization, and fallback loop.
    """
    # 1. Expand the prompt format to enforce logic deeply
    previous_qs = "\n".join([f"- {q}" for q in previous_questions[-100:]]) or "None yet"
    
    import time
    seed = time.time()
    
    # 2. Expanded subtopics library for variety
    subtopics = {
        "java": ["OOP Principles", "Collections & Generics", "Exception Handling", "Multithreading & Concurrency", "Memory Management", "Java 8 Streams", "Serialization", "JVM Internals"],
        "ml":   ["Supervised Regression", "Classification Metrics", "Neural Network Layers", "Clustering Algorithms", "Data Overfitting", "Bias & Variance", "Random Forest Logic", "NLP Fundamentals"],
        "leetcode": ["Arrays & Hashing", "Two Pointers", "Binary Search Logic", "Binary Trees & BST", "Stack & Queue Logic", "DFS & BFS Traversal", "Backtracking Concepts", "Sliding Window"],
        "communication": ["Vocabulary Depth", "Email Professionalism", "Presentation Structure", "Common Grammar Errors", "Interview Logic", "Conflict Resolution", "Technical Summarization"]
    }
    
    topic_focus = random.choice(subtopics.get(topic.lower(), ["Fundamentals", "Problem Solving"]))
    
    base_prompt = f"""Generate EXACTLY 5 high-quality, diverse multiple-choice questions for {topic.upper()} specifically focusing on {topic_focus}.
Current Level: {level}.
Entropy Seed: {seed}

## ⚡ ANTI-REPETITION PROTOCOL
DO NOT REPEAT or REPHRASE any of these:
{previous_qs}

## 🧠 MIXED QUESTION TYPES (MANDATORY)
Your set of 5 MUST include:
1. **Conceptual**: "Why is...?" or "What is the core idea...?"
2. **Scenario-based**: "A developer is... what should they do?"
3. **Debug/Analysis**: "What is the output of this code snippet?" or "Find the error..."
4. **Best Practice**: "Which is the preferred industry standard for...?"

Return ONLY a valid JSON array of objects with exactly these keys: 
"q" (string), "opts" (list of 4 strings), "correct" (int 0-3), "explain" (string), "subtopic" (string keyword)."""

    quiz_model = genai.GenerativeModel('gemini-2.5-flash')
    
    for attempt in range(retries):
        try:
            print(f"[AI Engine] Quiz Generation Attempt {attempt + 1}")
            response = quiz_model.generate_content(base_prompt)
            text = response.text.strip()
            
            if text.startswith("```json"): text = text[7:]
            if text.startswith("```"): text = text[3:]
            if text.endswith("```"): text = text[:-3]
                
            quiz_data = json.loads(text.strip())
            
            # 2. Filter for similarity
            valid_questions = []
            for q_obj in quiz_data:
                question_text = q_obj.get("q", "")
                if not is_too_similar(question_text, previous_questions):
                    valid_questions.append(q_obj)
            
            # If we didn't get enough valid questions, fallback and instruct stricter!
            if len(valid_questions) < 5 and attempt < retries - 1:
                print("[AI Engine] Detected repeated or similar questions! Retrying...")
                base_prompt += "\n\nWARNING: You are repeating questions! You MUST generate completely entirely different, unprecedented questions this time."
                continue
                
            return quiz_data, None

        except Exception as e:
            print(f"[AI Engine Fix] Quiz Gen Error on attempt {attempt}: {e}")
            if attempt == retries - 1: # Failed all retries
                return None, str(e)
