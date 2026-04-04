# 🧠 Personal AI Mentor — B.Tech IT Learning Companion

A full-stack, real-time AI mentoring platform designed specifically for B.Tech IT students. It uses the Gemini API to provide personalized guidance in Java, Machine Learning, Problem Solving (DSA), and Communication Skills.

## 🚀 Key Features
- **Adaptive AI Mentoring**: Personalized explanations based on student history.
- **Voice-to-Text Interface**: Speak to your mentor directly.
- **Interactive Quizzes**: Test your knowledge with dynamically generated questions.
- **Progress Tracking**: Real-time dashboard showing streaks, XP, and topics mastered.
- **Persistent Memory**: Your progress is saved automatically via a local database.

## 🛠️ Tech Stack
- **Frontend**: Vanilla HTML5, Modern CSS3 (Glassmorphism), JavaScript (ES6).
- **Backend**: Flask (Python), Flask-SQLAlchemy (SQLite).
- **AI Engine**: Google Gemini Pro (Generative AI).

## ⚙️ How to Setup & Run

### 1. Prerequisite
- Python 3.9+ installed.
- A **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/).

### 2. Install Dependencies
```powershell
cd backend
pip install -r requirements.txt
```

### 3. Setup Environment Variables
Create a `.env` file in the `backend/` folder:
```text
GEMINI_API_KEY=your_actual_key_here
```

### 4. Run the Application
```powershell
cd backend
python app.py
```
Open **[http://localhost:5000](http://localhost:5000)** in your browser!

## 🛡️ License
MIT License.

---
*Built for excellence in B.Tech IT learning.* 🎓✨
