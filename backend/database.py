from flask_sqlalchemy import SQLAlchemy
import json

db = SQLAlchemy()

class UserMemory(db.Model):
    __tablename__ = 'user_memory'
    id = db.Column(db.Integer, primary_key=True)
    session_id = db.Column(db.String(100), nullable=False)
    topic = db.Column(db.String(50), nullable=False)
    
    user_level = db.Column(db.String(20), default="beginner")
    weak_areas = db.Column(db.Text, default="[]") 
    previous_questions = db.Column(db.Text, default="[]")
    chat_history = db.Column(db.Text, default="[]")
    quiz_scores = db.Column(db.Text, default="[]")

    __table_args__ = (db.UniqueConstraint('session_id', 'topic', name='_session_topic_uc'),)

    def to_dict(self):
        return {
            "user_level": self.user_level,
            "weak_areas": json.loads(self.weak_areas or "[]"),
            "previous_questions": json.loads(self.previous_questions or "[]"),
            "chat_history": json.loads(self.chat_history or "[]"),
            "quiz_scores": json.loads(self.quiz_scores or "[]")
        }

class UserStats(db.Model):
    __tablename__ = 'user_stats'
    session_id = db.Column(db.String(100), primary_key=True)
    last_active_date = db.Column(db.String(20)) # YYYY-MM-DD
    streak = db.Column(db.Integer, default=1)
    xp = db.Column(db.Integer, default=0)
    total_problems_solved = db.Column(db.Integer, default=0)
    topics_covered = db.Column(db.Text, default="[]")

    def to_dict(self):
        return {
            "streak": self.streak,
            "xp": self.xp,
            "total_problems_solved": self.total_problems_solved,
            "topics_covered": json.loads(self.topics_covered or "[]"),
            "level": (self.xp // 100) + 1
        }

def init_db(app):
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///mentor_memory.db'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    db.init_app(app)
    with app.app_context():
        db.create_all()

def get_user_stats(session_id):
    stats = UserStats.query.filter_by(session_id=session_id).first()
    if not stats:
        stats = UserStats(session_id=session_id)
        db.session.add(stats)
        db.session.commit()
    return stats

def get_or_create_memory(session_id, topic):
    record = UserMemory.query.filter_by(session_id=session_id, topic=topic).first()
    if not record:
        record = UserMemory(session_id=session_id, topic=topic)
        db.session.add(record)
        db.session.commit()
    return record.to_dict()

def save_memory(session_id, topic, memory_dict):
    record = UserMemory.query.filter_by(session_id=session_id, topic=topic).first()
    if not record:
        record = UserMemory(session_id=session_id, topic=topic)
        db.session.add(record)
    
    record.user_level = memory_dict.get("user_level", "beginner")
    record.weak_areas = json.dumps(memory_dict.get("weak_areas", []))
    record.previous_questions = json.dumps(memory_dict.get("previous_questions", []))
    record.chat_history = json.dumps(memory_dict.get("chat_history", []))
    record.quiz_scores = json.dumps(memory_dict.get("quiz_scores", []))
    db.session.commit()
