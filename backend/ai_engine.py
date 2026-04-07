import os
import json
import google.generativeai as genai
from dotenv import load_dotenv
import hashlib

# Load environment variables
load_dotenv()

# Configure Gemini
api_key = os.getenv("GEMINI_API_KEY")
print(f"[AI Engine Init] API Key loaded: {bool(api_key)}")
if api_key:
    print(f"[AI Engine Init] API Key (first 10 chars): {api_key[:10]}...")
    # Validate API key format (should start with 'AIza')
    if not api_key.startswith('AIza'):
        print("[AI Engine Init] ⚠️  WARNING: API key doesn't look valid (doesn't start with 'AIza')")
    genai.configure(api_key=api_key)
else:
    print("[AI Engine Init] ❌ ERROR: No API key found in .env!")

# ==============================
# RESPONSE CACHE - Reduces API calls (cleared on restart)
# ==============================
response_cache = {}  # Fresh cache on every restart

def get_cache_key(user_message, topic):
    """Generate cache key from message and topic"""
    key_str = f"{user_message.lower()}:{topic.lower()}"
    return hashlib.md5(key_str.encode()).hexdigest()

def get_cached_response(cache_key):
    """Retrieve cached response if exists"""
    return response_cache.get(cache_key)

def cache_response(cache_key, response):
    """Store response in cache (limit to 100 entries)"""
    if len(response_cache) > 100:
        # Remove oldest entry if cache is full
        response_cache.pop(next(iter(response_cache)))
    response_cache[cache_key] = response

def build_system_prompt(topic, memory):
    """Creates a STRICT system prompt - NO FORMATTING, NO TEMPLATES"""
    return f"""You are a tutor for {topic.upper()}. 
Answer questions ONLY with plain text.
NO headers, emojis, bullet points, or markdown.
Use simple paragraphs only."""


def detect_question_type(user_message):
    """
    Analyzes the user message to determine response type.
    Returns: 'CODING', 'THEORY', or 'GENERAL'
    
    Fallback: If unclear, default to THEORY (safest bet)
    """
    message_lower = user_message.lower()
    
    # Coding keywords - questions asking for implementation/code
    coding_keywords = [
        'code', 'program', 'write', 'implement', 'function', 'algorithm', 
        'debug', 'error', 'output', 'compile', 'run', 'syntax', 
        'fibonacci', 'array', 'string', 'loop', 'leetcode', 'problem', 
        'logic', 'script', 'solve', 'find the', 'calculate', 'reverse',
        'sort', 'search', 'print', 'input', 'variable', 'class', 'method'
    ]
    
    # Theory keywords - questions asking for explanations/concepts
    theory_keywords = [
        'what is', 'define', 'explain', 'concept', 'principle', 'why', 'how',
        'difference', 'oops', 'inheritance', 'polymorphism', 'encapsulation',
        'advantages', 'disadvantages', 'features', 'properties', 'abstract',
        'interface', 'constructor', 'scope', 'this', 'super', 'access',
        'modifier', 'static', 'final', 'instance', 'class variable'
    ]
    
    coding_score = sum(1 for kw in coding_keywords if kw in message_lower)
    theory_score = sum(1 for kw in theory_keywords if kw in message_lower)
    
    # Classification logic with safe fallback
    if coding_score > theory_score and coding_score > 0:
        return 'CODING'
    elif theory_score > 0:
        return 'THEORY'
    elif coding_score > 0:
        return 'CODING'
    else:
        # Default: If no keywords match, check if it looks like a question
        if any(char in message_lower for char in ['?', 'what', 'how', 'why', 'is', 'are', 'can', 'do']):
            return 'THEORY'  # Assume theory/explanation for generic questions
        else:
            return 'GENERAL'


def detect_preferred_version(user_message):
    """
    Detects if user wants a specific version: SHORT, MEDIUM, or DETAILED
    Returns: 'SHORT', 'MEDIUM', or 'DETAILED'
    DEFAULT: 'MEDIUM' (balanced learning)
    """
    message_lower = user_message.lower()
    
    # Check for SHORT version keywords
    if any(word in message_lower for word in ['short', 'briefly', 'quick', 'concise', 'tldr', 'summary', 'small']):
        return 'SHORT'
    # Check for DETAILED version keywords
    elif any(word in message_lower for word in ['detailed', 'detail', 'long', 'comprehensive', 'explain in detail', 'full', 'complete']):
        return 'DETAILED'
    # Default: return MEDIUM version
    else:
        return 'MEDIUM'


def get_ai_response(user_message, topic, memory):
    """
    Main AI engine function with DYNAMIC prompt engineering.
    Takes user_message and context, returns structured text response from Gemini.
    """
    try:
        print(f"\n[AI Engine] ========== NEW REQUEST ==========")
        print(f"[AI Engine] User Input: '{user_message}'")
        print(f"[AI Engine] Topic: {topic}")
        
        # ⚠️ CACHING DISABLED - Each question gets fresh response
        # (Caching was causing duplicate responses for different questions)
        
        # Detect question type
        question_type = detect_question_type(user_message)
        print(f"[AI Engine] Detected Question Type: {question_type}")
        
        # Detect preferred version
        preferred_version = detect_preferred_version(user_message)
        print(f"[AI Engine] Preferred Version: {preferred_version}")
        
        # Get previous questions for context
        previous_questions = memory.get("previous_questions", [])[-10:]
        print(f"[AI Engine] Previous questions in session: {len(previous_questions)}")
        
        # Build DYNAMIC prompt based on question type AND version preference
        dynamic_prompt = build_dynamic_prompt(user_message, question_type, topic, memory, preferred_version)
        print(f"[AI Engine] Dynamic prompt length: {len(dynamic_prompt)} chars")
        
        # Setup model with system instructions
        print(f"[AI Engine] Initializing Gemini (gemini-2.5-flash)...")
        model = genai.GenerativeModel(
            'gemini-2.5-flash',
            system_instruction=build_system_prompt(topic, memory)
        )
        
        # Build history format for Gemini (last 10 exchanges)
        gemini_history = []
        for entry in memory.get("chat_history", [])[-10:]:
            role = "model" if entry["role"] == "assistant" else "user"
            gemini_history.append({"role": role, "parts": [entry["content"]]})
        
        print(f"[AI Engine] Chat history length: {len(gemini_history)} messages")
        print(f"[AI Engine] Sending request to Gemini API...")
        
        # Start chat session with FULL HISTORY
        chat_session = model.start_chat(history=gemini_history)
        
        # Send the DYNAMIC prompt with user message embedded
        response = chat_session.send_message(dynamic_prompt)
        
        print(f"[AI Engine] ✓ Successfully received response!")
        print(f"[AI Engine] Response length: {len(response.text)} chars")
        print(f"[AI Engine] ========== END REQUEST ==========\n")
        
        return response.text, None

    except Exception as e:
        error_str = str(e)
        print(f"[AI Engine Error] {error_str}")
        import traceback
        traceback.print_exc()
        
        # Return detailed error for debugging
        return None, f"API_ERROR: {error_str}"


def build_dynamic_prompt(user_message, question_type, topic, memory, preferred_version='ALL'):
    """Simple prompt: just ask for plain text answer with NO formatting."""
    return f"""Answer this question ONLY in plain text. NO headers, NO bullets, NO emojis, NO markdown.

Question: {user_message}

Answer:"""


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
Requested Difficulty: {level.upper()}. 
- Easy: Foundational concepts, basic syntax, and simple definitions.
- Medium: Application of concepts, intermediate logical problems, and core features.
- Hard: Complex scenarios, advanced features, optimization, and deep understanding of internals.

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
