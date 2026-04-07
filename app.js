// ==============================
// Personal AI Mentor — App Logic
// ==============================

const TOPICS = {
  java: {
    icon: '☕', title: 'Java Programming', desc: 'Master object-oriented programming',
    curriculum: ['Variables & Data Types','Control Flow','OOP Basics','Inheritance','Polymorphism','Abstraction','Interfaces','Collections Framework','Exception Handling','Generics','Multithreading','Design Patterns'],
    welcome: "Welcome to Java Programming! I'm your AI mentor. Let's start your journey into Java. What would you like to learn? You can ask about any concept, or type **\"start\"** to begin from the basics."
  },
  ml: {
    icon: '🤖', title: 'Machine Learning', desc: 'From basics to neural networks',
    curriculum: ['What is ML?','Supervised vs Unsupervised','Linear Regression','Logistic Regression','Decision Trees','Random Forest','SVM','K-Means Clustering','Neural Networks','CNN Basics','NLP Basics','Model Evaluation'],
    welcome: "Welcome to Machine Learning! I'll guide you from fundamentals to advanced concepts. Ask me anything or type **\"start\"** to begin from scratch."
  },
  leetcode: {
    icon: '🧩', title: 'Problem Solving', desc: 'LeetCode-style DSA practice',
    curriculum: ['Arrays & Hashing','Two Pointers','Sliding Window','Stack','Binary Search','Linked Lists','Trees','Graphs','Dynamic Programming','Backtracking','Greedy','Bit Manipulation'],
    welcome: "Ready to sharpen your problem-solving skills! Ask about any data structure or algorithm, or type **\"start\"** for a structured learning path."
  },
  communication: {
    icon: '💬', title: 'Communication Skills', desc: 'Vocabulary & professional writing',
    curriculum: ['Common Vocabulary','Business English','Email Writing','Presentation Skills','Interview Communication','Technical Writing','Grammar Essentials','Idioms & Phrases','Active Listening','Public Speaking','Negotiation','Cross-cultural Comm'],
    welcome: "Let's improve your communication skills! I'll help with vocabulary, grammar, and professional writing. Ask a question or type **\"start\"** to begin."
  }
};

// Knowledge base for AI responses
const KNOWLEDGE = {
  java: {
    'variables': { section: '📘 Explanation', text: "In Java, **variables** are containers that hold data values. Every variable has a **type** that determines what kind of data it can store.\n\nThere are 3 types:\n- **Local variables** — declared inside methods\n- **Instance variables** — declared inside a class but outside methods\n- **Static variables** — declared with the `static` keyword", example: "Think of a variable like a **labeled jar** in your kitchen. The jar labeled \"Sugar\" can only hold sugar (its type), and the amount inside can change.", code: "int age = 21;\nString name = \"Shalini\";\ndouble gpa = 8.5;\nboolean isStudent = true;", quiz: [{q:"What keyword is used to declare a constant in Java?",a:"final"},{q:"Can a local variable be accessed outside its method?",a:"No, local variables have method scope only."}], next: "Control Flow (if-else, loops)", leetcode: {name:"Two Sum",diff:"Easy",why:"Tests your understanding of arrays and variable usage"}, word: {w:"Mutable",m:"Capable of being changed",u:"Variables in Java are mutable by default, meaning their values can be changed after initialization."}},
    'oop': { section: '📘 Explanation', text: "**Object-Oriented Programming (OOP)** is a paradigm where we organize code around **objects** — bundles of data (fields) and behavior (methods).\n\nThe 4 pillars of OOP:\n1. **Encapsulation** — Hiding internal details\n2. **Inheritance** — Reusing code from parent classes\n3. **Polymorphism** — Same method, different behavior\n4. **Abstraction** — Showing only essential features", example: "Think of a **car**. You don't need to know how the engine works internally (abstraction). The car inherits properties from 'Vehicle' (inheritance). Different cars honk differently (polymorphism). The dashboard hides complexity (encapsulation).", code: "class Animal {\n  String name;\n  void speak() {\n    System.out.println(\"...\");\n  }\n}\n\nclass Dog extends Animal {\n  void speak() {\n    System.out.println(\"Woof!\");\n  }\n}", quiz: [{q:"Which OOP principle allows a subclass to provide a specific implementation of a method already defined in its superclass?",a:"Polymorphism (specifically method overriding)"},{q:"What is the purpose of the 'private' access modifier in encapsulation?",a:"It restricts access to the member, hiding it from outside classes."}], next: "Inheritance — to deepen your OOP understanding", leetcode: {name:"Design a Parking System",diff:"Easy",why:"Practices OOP class design"}, word: {w:"Paradigm",m:"A typical example or pattern of something; a model",u:"OOP is a programming paradigm that uses objects and classes."}},
    'default': { section: '📘 Explanation', text: "Great question! In Java, this is an important concept. Let me break it down for you step by step.\n\nJava is a **statically-typed, object-oriented** language. Every concept builds on the fundamentals of classes, objects, and type safety.", example: "Think of Java like building with **LEGO blocks**. Each class is a blueprint for a specific type of block, and objects are the actual blocks you snap together to build something amazing.", code: "public class Main {\n  public static void main(String[] args) {\n    System.out.println(\"Hello, Shalini!\");\n  }\n}", quiz: [{q:"What is the entry point of any Java program?",a:"The main() method with signature: public static void main(String[] args)"},{q:"Is Java compiled or interpreted?",a:"Both! Java is compiled to bytecode, then interpreted by the JVM."}], next: "Variables & Data Types", leetcode: {name:"Fizz Buzz",diff:"Easy",why:"Great for practicing loops and conditionals in Java"}, word:{w:"Compile",m:"To convert source code into machine-readable code",u:"You must compile your Java file before running it."}}
  },
  ml: {
    'regression': { section:'📘 Explanation', text:"**Linear Regression** finds the best-fitting straight line through your data points. It predicts a **continuous output** based on input features.\n\nThe formula: **y = mx + b**\n- y = predicted value\n- m = slope (weight)\n- x = input feature\n- b = y-intercept (bias)", example:"Imagine predicting **house prices** based on square footage. More area → higher price. Linear regression finds the exact relationship: Price = (₹5000 × sqft) + ₹200000.", code:"from sklearn.linear_model import LinearRegression\n\nmodel = LinearRegression()\nmodel.fit(X_train, y_train)\npredictions = model.predict(X_test)", quiz:[{q:"What type of variable does linear regression predict — categorical or continuous?",a:"Continuous"},{q:"What does the 'slope' represent in y = mx + b?",a:"The rate of change — how much y changes for each unit change in x."}], next:"Logistic Regression (for classification problems)", leetcode:{name:"N/A for ML, but try: Best Time to Buy and Sell Stock",diff:"Easy",why:"Involves finding optimal points in data — similar thinking to regression"}, word:{w:"Correlation",m:"A mutual relationship between two or more things",u:"There is a strong correlation between study hours and exam scores."}},
    'default': { section:'📘 Explanation', text:"**Machine Learning** is a subset of AI where computers learn patterns from data without being explicitly programmed.\n\nThree main types:\n1. **Supervised Learning** — learns from labeled data\n2. **Unsupervised Learning** — finds patterns in unlabeled data\n3. **Reinforcement Learning** — learns by trial and error", example:"Think of teaching a child to identify fruits. You show them labeled pictures (supervised). Or, you give them a basket and they group similar ones together (unsupervised).", code:"# Supervised Learning Example\nfrom sklearn.tree import DecisionTreeClassifier\n\nclf = DecisionTreeClassifier()\nclf.fit(X_train, y_train)\nprint(clf.predict(X_test))", quiz:[{q:"What type of ML uses labeled data for training?",a:"Supervised Learning"},{q:"Name one example of unsupervised learning.",a:"Clustering (e.g., K-Means, customer segmentation)"}], next:"Linear Regression — your first ML algorithm", leetcode:{name:"Majority Element",diff:"Easy",why:"Builds intuition for frequency-based pattern recognition"}, word:{w:"Empirical",m:"Based on observation or experience rather than theory",u:"Machine learning takes an empirical approach — learning from data rather than rules."}}
  },
  leetcode: {
    'arrays': { section:'📘 Explanation', text:"**Arrays** are the most fundamental data structure. In DSA problems, you'll use techniques like:\n\n- **Two Pointers** — scan from both ends\n- **Sliding Window** — track a moving subset\n- **Prefix Sum** — precompute cumulative sums\n- **Hash Map** — O(1) lookups for complements", example:"Imagine a **bookshelf**. Arrays are like numbered slots. You can instantly grab book #5 (O(1) access), but inserting a book in the middle means shifting everything.", code:"// Two Sum — HashMap approach\npublic int[] twoSum(int[] nums, int target) {\n  Map<Integer, Integer> map = new HashMap<>();\n  for (int i = 0; i < nums.length; i++) {\n    int complement = target - nums[i];\n    if (map.containsKey(complement))\n      return new int[]{map.get(complement), i};\n    map.put(nums[i], i);\n  }\n  return new int[]{};\n}", quiz:[{q:"What is the time complexity of accessing an element by index in an array?",a:"O(1) — constant time"},{q:"Why is HashMap useful in the Two Sum problem?",a:"It provides O(1) lookup to check if the complement exists."}], next:"Two Pointers technique — builds on array fundamentals", leetcode:{name:"Two Sum",diff:"Easy",why:"The classic starter problem — tests HashMap + array traversal"}, word:{w:"Iterate",m:"To perform repeatedly",u:"We iterate through the array to find the target element."}},
    'default': { section:'📘 Explanation', text:"**Data Structures and Algorithms** are the backbone of problem solving.\n\nKey categories:\n- **Arrays & Strings** — foundation of everything\n- **Linked Lists** — dynamic data\n- **Trees & Graphs** — hierarchical/connected data\n- **Dynamic Programming** — optimize overlapping subproblems", example:"Think of DSA like a **toolbox**. Each data structure is a different tool. A hammer (array) is great for nails, but you need a screwdriver (tree) for screws. Knowing which tool to use is the real skill.", code:"// Start with Arrays\nint[] nums = {2, 7, 11, 15};\nint target = 9;\n// Find two numbers that add up to target", quiz:[{q:"What is the difference between an Array and a Linked List?",a:"Arrays have fixed size with O(1) access; Linked Lists have dynamic size with O(n) access."},{q:"When should you use a Stack vs a Queue?",a:"Stack for LIFO (undo, DFS); Queue for FIFO (BFS, scheduling)."}], next:"Arrays & Hashing — the most common interview topic", leetcode:{name:"Contains Duplicate",diff:"Easy",why:"Perfect starter — teaches HashSet usage"}, word:{w:"Algorithm",m:"A step-by-step procedure for solving a problem",u:"Binary search is an efficient algorithm for finding elements in a sorted array."}}
  },
  communication: {
    'default': { section:'📘 Explanation', text:"Effective communication is crucial for your career. Let's focus on:\n\n1. **Vocabulary Building** — Learn 5 new words daily\n2. **Grammar** — Master common mistakes\n3. **Professional Email** — Write clear, concise emails\n4. **Interview Skills** — Answer confidently", example:"Consider the difference: \"I done the work\" vs \"I have completed the task.\" The second sounds professional and confident. Small improvements make a big impact!", code:"// Email Template\nSubject: Project Update — [Module Name]\n\nDear [Name],\n\nI hope this email finds you well.\n\nI wanted to update you on the progress of [project].\nWe have completed [X] and are currently working on [Y].\n\nPlease let me know if you need any clarification.\n\nBest regards,\nShalini", quiz:[{q:"Which is correct: 'Me and John went' or 'John and I went'?",a:"'John and I went' — always put yourself last and use subject pronouns."},{q:"What does 'RSVP' stand for?",a:"'Répondez s'il vous plaît' — French for 'Please respond.'"}], next:"Business Email Writing — essential for professional life", leetcode:{name:"N/A",diff:"N/A",why:"Focus on communication practice today"}, word:{w:"Articulate",m:"To express fluently and coherently",u:"Being able to articulate your ideas clearly is essential in technical interviews."}}
  }
};

const WORDS_OF_DAY = [
  {w:"Ephemeral",m:"Lasting for a very short time.",u:"The success of the project was not ephemeral; it had a lasting impact on the industry."},
  {w:"Pragmatic",m:"Dealing with things practically rather than theoretically.",u:"A pragmatic approach to debugging is to check the simplest possible cause first."},
  {w:"Ubiquitous",m:"Present, appearing, or found everywhere.",u:"Smartphones have become ubiquitous in modern society."},
  {w:"Resilient",m:"Able to recover quickly from difficulties.",u:"A good developer is resilient — they learn from failures and keep improving."},
  {w:"Eloquent",m:"Fluent or persuasive in speaking or writing.",u:"Her eloquent presentation impressed the entire panel."},
  {w:"Cognizant",m:"Having knowledge or awareness.",u:"As developers, we must be cognizant of security vulnerabilities."},
  {w:"Synergy",m:"The interaction of elements that produces a combined effect greater than individual parts.",u:"The synergy between the frontend and backend teams led to a great product."},
];

// ==============================
// STATE & PERSISTENCE
// ==============================
function getSessionId() {
  let id = localStorage.getItem("session_id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("session_id", id);
  }
  return id;
}

let state = {
  sessionId: getSessionId(),
  isLoggedIn: false,
  userName: '',
  currentView: 'welcome',
  currentTopic: null,
  chatHistory: {},
  progress: { java: 0, ml: 0, leetcode: 0, communication: 0 },
  topicsDone: { java: 0, ml: 0, leetcode: 0, communication: 0 },
  quizScores: [],
  weaknesses: [],
  streak: 1,
  totalProblems: 0
};

let isRunning = false;
let quizState = { topic: null, questions: [], current: 0, score: 0, total: 0, wrongSubtopics: [] };

// Load state
function loadState() {
  try {
    const saved = localStorage.getItem('aiMentorState');
    if (saved) state = { ...state, ...JSON.parse(saved) };
    
    if (state.isLoggedIn) {
      document.getElementById('view-login').style.display = 'none';
      document.getElementById('sidebar').style.display = 'flex';
      document.getElementById('main-content').style.display = 'block';
      const sideToggle = document.getElementById('sidebar-toggle');
      if (sideToggle) sideToggle.style.display = 'flex';
      updateUserUI();
      switchView(state.currentView || 'welcome');
    } else {
      document.getElementById('view-login').style.display = 'flex';
      document.getElementById('sidebar').style.display = 'none';
      document.getElementById('main-content').style.display = 'none';
      const sideToggle = document.getElementById('sidebar-toggle');
      if (sideToggle) sideToggle.style.display = 'none';
    }
  } catch(e) {}
}

function saveState() {
  try { localStorage.setItem('aiMentorState', JSON.stringify(state)); } catch(e) {}
}

function handleLogin() {
  const nameInput = document.getElementById('login-username');
  const name = nameInput.value.trim();
  if (!name) return;
  
  state.userName = name;
  state.isLoggedIn = true;
  saveState();
  
  updateUserUI();
  
  // Dynamic transition
  const loginView = document.getElementById('view-login');
  loginView.classList.add('hidden');
  
  setTimeout(() => {
    loginView.style.display = 'none';
    document.getElementById('sidebar').style.display = 'flex';
    document.getElementById('main-content').style.display = 'block';
    const sideToggle = document.getElementById('sidebar-toggle');
    if (sideToggle) sideToggle.style.display = 'flex';
    switchView('welcome');
  }, 600);
}

function updateUserUI() {
  if (!state.isLoggedIn) return;
  const name = state.userName || 'Student';
  const headerName = document.getElementById('header-user-name');
  const sidebarName = document.getElementById('sidebar-user-name');
  const sidebarAvatar = document.getElementById('sidebar-user-avatar');
  
  if (headerName) headerName.textContent = name;
  if (sidebarName) sidebarName.textContent = name;
  if (sidebarAvatar) sidebarAvatar.textContent = name.charAt(0).toUpperCase();
}

function handleLogout() {
  state.isLoggedIn = false;
  state.userName = '';
  localStorage.removeItem('aiMentorState');
  location.reload();
}

// Make functions global
window.handleLogin = handleLogin;
window.handleLogout = handleLogout;

// ==============================
// INITIALIZATION
// ==============================
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  initWordOfDay();
  updateDashboardStats();
  bindEvents();
  initVoiceInput();
});

function initWordOfDay() {
  const day = new Date().getDate() % WORDS_OF_DAY.length;
  const word = WORDS_OF_DAY[day];
  document.getElementById('wod-word').textContent = word.w;
  document.getElementById('wod-meaning').innerHTML = `<strong>Meaning:</strong> ${word.m}`;
  document.getElementById('wod-usage').innerHTML = `<strong>Usage:</strong> "${word.u}"`;
}

async function updateDashboardStats() {
  try {
    const res = await fetch(`${API_BASE}/api/user/stats?session_id=${state.sessionId}`);
    const stats = await res.json();

    // Update Global Cards
    document.getElementById('streak-count').textContent = stats.streak;
    document.getElementById('topics-count').textContent = stats.topics_covered.length;
    document.getElementById('problems-count').textContent = stats.total_problems_solved;

    // Build unique topics list for display
    const topicsEl = document.getElementById('topics-covered-list');
    if (topicsEl) {
      topicsEl.innerHTML = stats.topics_covered.length 
        ? stats.topics_covered.map(t => `<span class="topic-tag">${t.toUpperCase()}</span>`).join('')
        : '<em>No topics studied yet</em>';
    }

    // Update Sidebar Level
    const levelEl = document.getElementById('user-level-badge');
    if (levelEl) levelEl.textContent = `Level ${stats.level}`;

    // Update Progress Bars per topic (local + potentially synced)
    ['java','ml','leetcode','communication'].forEach(t => {
      const pct = Math.min(state.progress[t] || 0, 100);
      const bar = document.getElementById(`${t}-progress-bar`);
      const pctEl = document.getElementById(`${t}-progress-pct`);
      const topEl = document.getElementById(`${t}-topics-done`);
      
      if(bar) bar.style.width = Math.round(pct)+'%';
      if(pctEl) pctEl.textContent = Math.round(pct)+'%';
      
      if(topEl) {
        const count = state.topicsDone[t] || 0;
        const label = t==='leetcode' ? 'problems attempted' : t==='communication' ? 'words learned' : 'topics completed';
        topEl.textContent = `${count} ${label}`;
      }
    });

    // Update Weaknesses
    const wl = document.getElementById('weakness-list');
    if(wl) {
      const allWeakness = state.weaknesses;
      if(allWeakness.length === 0) {
        wl.innerHTML = '<div class="weakness-empty">No weaknesses detected yet. Keep learning!</div>';
      } else {
        wl.innerHTML = allWeakness.map(w => `<div class="weakness-item"><strong>⚠️ ${w.area}</strong> — ${w.reason}</div>`).join('');
      }
    }

    // Recommendation logic
    const recEl = document.getElementById('next-topic-suggestion');
    if (recEl) {
      const weak = state.weaknesses[0];
      if (weak) {
        recEl.innerHTML = `🎯 <strong>Suggested Next:</strong> Review <strong>${weak.area}</strong> to strengthen your foundations.`;
      } else {
        recEl.innerHTML = `🎯 <strong>Suggested Next:</strong> Explore <strong>Problem Solving</strong> to build DSA skills.`;
      }
    }
  } catch (err) {
    console.warn("Failed to sync stats with backend:", err);
  }
}

// ==============================
// EVENTS
// ==============================
function bindEvents() {
  // Nav items
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const topic = btn.dataset.topic;
      if (topic === 'welcome' || topic === 'progress' || topic === 'quiz') {
        if (topic === 'welcome' || topic === 'progress') updateDashboardStats();
        switchView(topic);
      } else {
        openChat(topic);
      }
      setActiveNav(btn);
      closeMobileSidebar();
    });
  });

  // Quick start cards
  document.querySelectorAll('.quick-card').forEach(btn => {
    btn.addEventListener('click', () => {
      const topic = btn.dataset.start;
      openChat(topic);
      setActiveNav(document.querySelector(`[data-topic="${topic}"]`));
    });
  });

  // Chat input
  const input = document.getElementById('chat-input');
  const sendBtn = document.getElementById('btn-send');

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  });
  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 120) + 'px';
  });
  sendBtn.addEventListener('click', sendMessage);

  // Clear chat
  document.getElementById('btn-clear-chat').addEventListener('click', () => {
    if (state.currentTopic) {
      state.chatHistory[state.currentTopic] = [];
      renderChat();
      addAIMessage(TOPICS[state.currentTopic].welcome);
      saveState();
    }
  });

  // Quiz buttons
  document.querySelectorAll('.difficulty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  document.querySelectorAll('.quiz-subject-btn').forEach(btn => {
    btn.addEventListener('click', () => startQuiz(btn.dataset.quizTopic));
  });
  document.getElementById('quiz-retry-btn').addEventListener('click', resetQuiz);
  document.getElementById('quiz-next-btn').addEventListener('click', nextQuizQuestion);

  // Unified Sidebar Toggle (handles both mobile open and desktop collapse)
  const sidebarControl = document.getElementById('sidebar-toggle');
  if (sidebarControl) {
    sidebarControl.addEventListener('click', () => {
      const sidebar = document.getElementById('sidebar');
      if (window.innerWidth <= 768) {
        sidebar.classList.toggle('open');
      } else {
        sidebar.classList.toggle('collapsed');
      }
    });
  }
}

function setActiveNav(el) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  el.classList.add('active');
}

function closeMobileSidebar() {
  document.getElementById('sidebar').classList.remove('open');
}

// ==============================
// VIEW SWITCHING
// ==============================
function switchView(view) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const target = view === 'welcome' ? 'view-welcome' : view === 'progress' ? 'view-progress' : view === 'quiz' ? 'view-quiz' : 'view-chat';
  document.getElementById(target).classList.add('active');
  state.currentView = view;
  if (view === 'progress') updateDashboardStats();
}

function openChat(topic) {
  state.currentTopic = topic;
  const t = TOPICS[topic];
  document.getElementById('chat-topic-icon').textContent = t.icon;
  document.getElementById('chat-topic-title').textContent = t.title;
  document.getElementById('chat-topic-desc').textContent = t.desc;
  switchView('chat');

  if (!state.chatHistory[topic] || state.chatHistory[topic].length === 0) {
    state.chatHistory[topic] = [];
    renderChat();
    addAIMessage(t.welcome);
  } else {
    renderChat();
  }
}

// ==============================
// CHAT
// ==============================
function renderChat() {
  const container = document.getElementById('chat-messages');
  const msgs = state.chatHistory[state.currentTopic] || [];
  container.innerHTML = msgs.map(m => createMessageHTML(m.role, m.content)).join('');
  container.scrollTop = container.scrollHeight;
}

function createMessageHTML(role, content) {
  const label = role === 'user' ? 'You' : 'AI Mentor';
  return `<div class="message ${role}"><div class="message-label">${label}</div><div class="message-content">${formatContent(content)}</div></div>`;
}

function formatContent(text) {
  return text
    .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    .replace(/^### (.*$)/gm, '<h3>$1</h3>')
    .replace(/^- (.*$)/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>');
}

function addAIMessage(content) {
  const container = document.getElementById('chat-messages');
  // Typing indicator
  const typing = document.createElement('div');
  typing.className = 'message ai';
  typing.innerHTML = `<div class="message-label">AI Mentor</div><div class="message-content"><div class="typing-indicator"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div></div>`;
  container.appendChild(typing);
  container.scrollTop = container.scrollHeight;

  setTimeout(() => {
    typing.remove();
    if (!state.chatHistory[state.currentTopic]) state.chatHistory[state.currentTopic] = [];
    state.chatHistory[state.currentTopic].push({ role: 'ai', content });
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message ai';
    msgDiv.innerHTML = `<div class="message-label">AI Mentor</div><div class="message-content">${formatContent(content)}</div>`;
    container.appendChild(msgDiv);
    container.scrollTop = container.scrollHeight;
    saveState();
  }, 800 + Math.random() * 600);
}

// Backend API base URL
const API_BASE = 'http://localhost:5000';
let backendOnline = false;

// Check backend health on load
async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE}/api/health`, { signal: AbortSignal.timeout(3000) });
    const data = await res.json();
    backendOnline = data.status === 'ok';
    updateAIStatus(backendOnline ? (data.api_key_configured ? 'online' : 'no-key') : 'offline');
  } catch {
    backendOnline = false;
    updateAIStatus('offline');
  }
}

function updateAIStatus(status) {
  let badge = document.getElementById('ai-status');
  if (!badge) {
    // Create status badge in chat header
    const header = document.querySelector('.chat-header-actions');
    if (header) {
      badge = document.createElement('span');
      badge.id = 'ai-status';
      badge.className = 'ai-status';
      header.prepend(badge);
    }
  }
  if (badge) {
    if (status === 'online') {
      badge.className = 'ai-status online';
      badge.textContent = '● AI Connected';
    } else if (status === 'no-key') {
      badge.className = 'ai-status offline';
      badge.textContent = '● No API Key';
    } else {
      badge.className = 'ai-status offline';
      badge.textContent = '● Offline Mode';
    }
  }
}

// Health check on load
checkBackendHealth();

async function sendMessage() {
  const input = document.getElementById('chat-input');
  const sendBtn = document.getElementById('btn-send');
  const text = input.value.trim();
  
  if (!text || !state.currentTopic || isRunning) return;
  
  // Lock execution and disable UI
  isRunning = true;
  sendBtn.disabled = true;
  input.disabled = true;

  // Add user message to state
  if (!state.chatHistory[state.currentTopic]) state.chatHistory[state.currentTopic] = [];
  state.chatHistory[state.currentTopic].push({ role: 'user', content: text });

  // Render user bubble
  const container = document.getElementById('chat-messages');
  const msgDiv = document.createElement('div');
  msgDiv.className = 'message user';
  const msgIndex = state.chatHistory[state.currentTopic].length;
  msgDiv.innerHTML = `
    <div class="message-label">You</div>
    <div class="message-content">${formatContent(text)}</div>
    <button class="message-bookmark" onclick="toggleBookmark(${msgIndex})" title="Bookmark">📌</button>
  `;
  container.appendChild(msgDiv);
  container.scrollTop = container.scrollHeight;

  input.value = '';
  input.style.height = 'auto';

  // Show typing indicator
  const typing = document.createElement('div');
  typing.className = 'message ai';
  typing.id = 'typing-indicator';
  typing.innerHTML = `<div class="message-label">AI Mentor</div><div class="message-content"><div class="typing-indicator"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div></div>`;
  container.appendChild(typing);
  container.scrollTop = container.scrollHeight;

  let aiReply = null;

  try {
    // ── Layer 1: Try real backend ──
    if (backendOnline) {
      const fetchOptions = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, topic: state.currentTopic, session_id: state.sessionId }),
      };
      // AbortSignal.timeout may not be supported in all browsers
      if (typeof AbortSignal.timeout === 'function') {
        fetchOptions.signal = AbortSignal.timeout(60000);
      }
      const res = await fetch(`${API_BASE}/api/chat`, fetchOptions);
      const data = await res.json();

      if (data.success && data.reply) {
        aiReply = data.reply;
        if (data.meta) {
          if (data.meta.level) state.userLevel = data.meta.level;
          if (data.meta.topics_covered) {
            state.topicsDone[state.currentTopic] = data.meta.topics_covered;
          }
        }
      }
      if (data.use_local) {
        if (data.error && (data.error.includes('API_KEY_INVALID') || data.error.includes('API key not valid') || data.error.includes('key'))) {
          aiReply = "⚠️ **Gemini API Error**: Your requested API key is invalid or not configured correctly.\n\nPlease check your .env file!";
          backendOnline = false;
        } else {
          aiReply = null;
        }
      }
    }

    // ── Layer 2: Local knowledge base fallback ──
    if (!aiReply) {
      aiReply = generateResponse(text, state.currentTopic);
    }

    // Remove typing indicator and show response
    const typingEl = document.getElementById('typing-indicator');
    if (typingEl) typingEl.remove();

    // Save and render AI reply
    state.chatHistory[state.currentTopic].push({ role: 'ai', content: aiReply });
    const aiMsgIndex = state.chatHistory[state.currentTopic].length - 1;
    const aiMsgDiv = document.createElement('div');
    aiMsgDiv.className = 'message ai';
    aiMsgDiv.innerHTML = `
      <div class="message-label">AI Mentor</div>
      <div class="message-content">${formatContent(aiReply)}</div>
      <button class="message-bookmark" onclick="toggleBookmark(${aiMsgIndex})" title="Bookmark">📌</button>
    `;
    container.appendChild(aiMsgDiv);
    container.scrollTop = container.scrollHeight;

    // Update progress
    state.topicsDone[state.currentTopic] = (state.topicsDone[state.currentTopic] || 0) + 1;
    state.progress[state.currentTopic] = Math.min(100, (state.topicsDone[state.currentTopic] / TOPICS[state.currentTopic].curriculum.length) * 100);
    saveState();

  } catch (err) {
    console.error('[AI Mentor] Error in sendMessage:', err);
    const typingEl = document.getElementById('typing-indicator');
    if (typingEl) typingEl.remove();
    addAIMessage("⚠️ System Error: Unable to process your request at this moment.");
  } finally {
    // Release lock and enable UI
    isRunning = false;
    sendBtn.disabled = false;
    input.disabled = false;
    input.focus();
  }
}

function generateResponse(userMsg, topic) {
  const msg = userMsg.toLowerCase();
  const kb = KNOWLEDGE[topic] || KNOWLEDGE.java;
  let entry = kb.default;

  // Find matching knowledge entry
  for (const [key, val] of Object.entries(kb)) {
    if (key !== 'default' && msg.includes(key)) { entry = val; break; }
  }
  // Extra keyword matching
  if (msg.includes('variable') || msg.includes('data type')) entry = kb.variables || entry;
  if (msg.includes('oop') || msg.includes('object') || msg.includes('class')) entry = kb.oop || entry;
  if (msg.includes('regress')) entry = kb.regression || entry;
  if (msg.includes('array') || msg.includes('hash')) entry = kb.arrays || entry;

  // Weakness detection
  const confusionWords = ['confused','don\'t understand','what is','help','stuck','difficult','hard','struggling'];
  const isStruggling = confusionWords.some(w => msg.includes(w));
  let weaknessInsight = '';
  if (isStruggling) {
    const area = TOPICS[topic].title;
    const w = { area, reason: `Based on your question, you might need more practice with fundamentals.` };
    if (!state.weaknesses.find(x => x.area === area)) { state.weaknesses.push(w); saveState(); }
    weaknessInsight = `\n\n### 📊 Weakness Insight\nYou seem to need more practice in **${area}** because your question suggests some gaps in foundational understanding. Don't worry — let's build up step by step! 🚀`;
  }

  // Build structured response
  let response = `### ${entry.section}\n${entry.text}`;
  response += `\n\n### 🌍 Real-Life Example\n${entry.example}`;
  if (entry.code) response += `\n\n\`\`\`\n${entry.code}\n\`\`\``;
  response += `\n\n### 🧪 Quiz Time!\n**Q1:** ${entry.quiz[0].q}\n**Q2:** ${entry.quiz[1].q}\n\n*Take a moment to think, then type your answers!*`;
  if (weaknessInsight) response += weaknessInsight;
  response += `\n\n### 🚀 Next Step\n**Recommended:** ${entry.next}`;
  if (entry.leetcode && entry.leetcode.name !== 'N/A') {
    response += `\n\n### 💻 LeetCode Practice\n**Problem:** ${entry.leetcode.name} (${entry.leetcode.diff})\n**Why:** ${entry.leetcode.why}`;
  }
  if (entry.word) {
    response += `\n\n### 💬 Word of the Day\n**${entry.word.w}** — ${entry.word.m}\n*Usage:* "${entry.word.u}"`;
  }
  return response;
}

// ==============================
// QUIZ SYSTEM
// ==============================
const QUIZ_BANKS = {
  java: [
    {q:"What is the default value of an int variable in Java?",opts:["0","null","undefined","1"],correct:0,explain:"Primitive int defaults to 0 in Java."},
    {q:"Which keyword is used to inherit a class?",opts:["implements","inherits","extends","super"],correct:2,explain:"'extends' is used for class inheritance."},
    {q:"What does JVM stand for?",opts:["Java Virtual Machine","Java Variable Method","Java Verified Module","Java Visual Manager"],correct:0,explain:"JVM = Java Virtual Machine, which runs Java bytecode."},
    {q:"Which collection allows duplicate elements?",opts:["Set","List","Map","HashSet"],correct:1,explain:"List allows duplicates; Set does not."},
    {q:"What is method overloading?",opts:["Same method name, different parameters","Overriding a parent method","Creating multiple classes","None of the above"],correct:0,explain:"Overloading = same name, different parameter lists (compile-time polymorphism)."},
  ],
  ml: [
    {q:"Which algorithm is used for classification, not regression?",opts:["Linear Regression","Logistic Regression","Both","Neither"],correct:1,explain:"Logistic Regression is for classification despite its name."},
    {q:"What does 'overfitting' mean?",opts:["Model is too simple","Model memorizes training data","Model is not trained","Model uses too few features"],correct:1,explain:"Overfitting = model learns noise in training data, performs poorly on new data."},
    {q:"What is a feature in ML?",opts:["A bug","An input variable","The output","A library"],correct:1,explain:"Features are input variables used to make predictions."},
    {q:"K-Means is what type of learning?",opts:["Supervised","Unsupervised","Reinforcement","Semi-supervised"],correct:1,explain:"K-Means is unsupervised learning — it clusters without labels."},
    {q:"What metric measures classification accuracy?",opts:["MSE","R-squared","F1 Score","MAE"],correct:2,explain:"F1 Score balances precision and recall for classification."},
  ],
  leetcode: [
    {q:"What is the time complexity of binary search?",opts:["O(n)","O(log n)","O(n²)","O(1)"],correct:1,explain:"Binary search halves the search space each step → O(log n)."},
    {q:"Which data structure uses FIFO?",opts:["Stack","Queue","Heap","Tree"],correct:1,explain:"Queue = First In, First Out. Stack = Last In, First Out."},
    {q:"What is the best case time for QuickSort?",opts:["O(n)","O(n log n)","O(n²)","O(log n)"],correct:1,explain:"QuickSort best/average case is O(n log n)."},
    {q:"HashMap lookup time complexity?",opts:["O(n)","O(log n)","O(1) average","O(n²)"],correct:2,explain:"HashMap provides O(1) average-case lookup using hashing."},
    {q:"DFS uses which data structure internally?",opts:["Queue","Stack","Heap","Array"],correct:1,explain:"DFS uses a Stack (or recursion call stack)."},
  ],
  communication: [
    {q:"Which is grammatically correct?",opts:["Their going home","They're going home","There going home","Theyre going home"],correct:1,explain:"They're = They are. Their = possessive. There = location."},
    {q:"What does 'ameliorate' mean?",opts:["To worsen","To improve","To maintain","To destroy"],correct:1,explain:"Ameliorate means to make something better."},
    {q:"Which is a professional email closing?",opts:["Later!","Best regards","Bye bye","XOXO"],correct:1,explain:"'Best regards' is standard professional closing."},
    {q:"What is an antonym of 'verbose'?",opts:["Lengthy","Concise","Detailed","Elaborate"],correct:1,explain:"Verbose = using many words. Concise = brief and clear."},
    {q:"'Per se' means?",opts:["By itself","For example","In addition","However"],correct:0,explain:"'Per se' is Latin for 'by itself' or 'intrinsically'."},
  ]
};

async function startQuiz(topic) {
  // Get selected difficulty
  const diffBtn = document.querySelector('.difficulty-btn.active');
  const difficulty = diffBtn ? diffBtn.dataset.difficulty : 'easy';

  // Reset state and show loading
  quizState = { topic, difficulty, questions: [], current: 0, score: 0, total: 0, wrongSubtopics: [] };
  document.getElementById('quiz-setup').style.display = 'none';
  const qContainer = document.getElementById('quiz-active');
  const qTitle = document.getElementById('quiz-question');
  
  qContainer.style.display = 'block';
  qTitle.textContent = `🧠 AI is generating your ${difficulty} quiz...`;
  document.getElementById('quiz-options').innerHTML = '';

  try {
    const res = await fetch(`${API_BASE}/api/quiz`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ topic, difficulty, session_id: state.sessionId })
    });
    const data = await res.json();
    
    if (data.success && data.questions.length > 0) {
      quizState.questions = data.questions;
      quizState.total = data.questions.length;
      showQuizQuestion();
    } else {
      throw new Error(data.error || "Failed to generate quiz");
    }
  } catch (err) {
    console.error("Quiz generation error:", err);
    qTitle.textContent = "⚠️ Error generating quiz. Please try again.";
    setTimeout(() => {
      resetQuiz();
    }, 2000);
  }
}

function showQuizQuestion() {
  const q = quizState.questions[quizState.current];
  document.getElementById('quiz-q-number').textContent = `Question ${quizState.current+1} of ${quizState.total}`;
  document.getElementById('quiz-question').textContent = q.q;
  document.getElementById('quiz-progress-fill').style.width = ((quizState.current)/quizState.total*100)+'%';
  document.getElementById('quiz-feedback').style.display = 'none';
  document.getElementById('quiz-next-btn').style.display = 'none';

  const optContainer = document.getElementById('quiz-options');
  const letters = ['A','B','C','D'];
  optContainer.innerHTML = q.opts.map((o,i) =>
    `<button class="quiz-option" data-idx="${i}" onclick="selectAnswer(${i})"><span class="quiz-option-letter">${letters[i]}</span><span>${o}</span></button>`
  ).join('');
}

function selectAnswer(idx) {
  const q = quizState.questions[quizState.current];
  const opts = document.querySelectorAll('.quiz-option');
  opts.forEach(o => { o.classList.add('disabled'); });
  opts[q.correct].classList.add('correct');

  const fb = document.getElementById('quiz-feedback');
  const fbc = document.getElementById('quiz-feedback-content');
  fb.style.display = 'block';

  if (idx === q.correct) {
    quizState.score++;
    fb.className = 'quiz-feedback correct';
    fbc.textContent = '✅ Correct! ' + q.explain;
  } else {
    opts[idx].classList.add('incorrect');
    fb.className = 'quiz-feedback incorrect';
    fbc.textContent = '❌ Incorrect. ' + q.explain;
    if (q.subtopic) {
      quizState.wrongSubtopics.push(q.subtopic);
    }
  }
  document.getElementById('quiz-next-btn').style.display = 'inline-flex';
}

function nextQuizQuestion() {
  quizState.current++;
  if (quizState.current >= quizState.total) {
    showQuizResults();
  } else {
    showQuizQuestion();
  }
}

function showQuizResults() {
  document.getElementById('quiz-active').style.display = 'none';
  document.getElementById('quiz-results').style.display = 'block';
  const pct = Math.round((quizState.score / quizState.total) * 100);
  document.getElementById('quiz-final-score').textContent = pct + '%';
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (pct / 100) * circumference;
  setTimeout(() => {
    document.getElementById('quiz-score-ring').style.strokeDashoffset = offset;
  }, 100);

  const msg = pct >= 80 ? "Excellent work! You're mastering this topic! 🎉" : pct >= 50 ? "Good effort! Review the concepts you missed and try again. 💪" : "Keep practicing! Revisit the fundamentals and you'll improve. 🚀";
  document.getElementById('quiz-result-msg').textContent = msg;

  state.quizScores.push(pct);
  state.progress[quizState.topic] = Math.min(100, (state.progress[quizState.topic]||0) + pct/5);
  if (pct < 50) {
    const area = TOPICS[quizState.topic].title + ' Quiz';
    if (!state.weaknesses.find(x=>x.area===area)) {
      state.weaknesses.push({area, reason: `Scored ${pct}% — needs more practice.`});
    }
  }
  // Report to backend and THEN update UI
  fetch(`${API_BASE}/api/quiz/score`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      topic: quizState.topic, 
      score: quizState.score, 
      total: quizState.total, 
      session_id: state.sessionId, 
      wrong_subtopics: quizState.wrongSubtopics 
    })
  })
  .then(() => updateDashboardStats())
  .catch(err => console.error("Score sync failed:", err));

  saveState();
}

function resetQuiz() {
  document.getElementById('quiz-setup').style.display = 'block';
  document.getElementById('quiz-active').style.display = 'none';
  document.getElementById('quiz-results').style.display = 'none';
  document.getElementById('quiz-score-ring').style.strokeDashoffset = 339.292;
}

// Voice Input logic
function initVoiceInput() {
  const voiceBtn = document.getElementById('btn-voice-input');
  const input = document.getElementById('chat-input');
  
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    voiceBtn.style.display = 'none';
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  let isRecording = false;

  voiceBtn.addEventListener('click', () => {
    if (!isRecording) {
      try {
        recognition.start();
        voiceBtn.classList.add('recording');
        isRecording = true;
      } catch (e) {
        console.error("Speech recognition error:", e);
      }
    } else {
      recognition.stop();
      voiceBtn.classList.remove('recording');
      isRecording = false;
    }
  });

  recognition.onresult = (event) => {
    const text = event.results[0][0].transcript;
    input.value = text;
    input.style.height = 'auto';
    input.style.height = input.scrollHeight + 'px';
    voiceBtn.classList.remove('recording');
    isRecording = false;
  };

  recognition.onspeechend = () => {
    recognition.stop();
    voiceBtn.classList.remove('recording');
    isRecording = false;
  };

  recognition.onerror = (event) => {
    console.error("Speech recognition error:", event.error);
    voiceBtn.classList.remove('recording');
    isRecording = false;
  };
}

// Make selectAnswer global
window.selectAnswer = selectAnswer;

// ==============================
// DARK/LIGHT MODE THEME TOGGLE
// ==============================
function initTheme() {
  // Check if user has a saved theme preference
  const savedTheme = localStorage.getItem('aiMentorTheme') || 'dark';
  setTheme(savedTheme);
  updateThemeToggleIcon(savedTheme);
}

function setTheme(theme) {
  if (theme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('aiMentorTheme', 'light');
  } else {
    document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('aiMentorTheme', 'dark');
  }
}

function toggleTheme() {
  const currentTheme = localStorage.getItem('aiMentorTheme') || 'dark';
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  setTheme(newTheme);
  updateThemeToggleIcon(newTheme);
}

function updateThemeToggleIcon(theme) {
  const sunIcon = document.querySelector('#theme-toggle .icon-sun');
  const moonIcon = document.querySelector('#theme-toggle .icon-moon');
  
  if (sunIcon && moonIcon) {
    if (theme === 'light') {
      // Light mode: show moon icon
      sunIcon.style.display = 'none';
      moonIcon.style.display = 'block';
    } else {
      // Dark mode: show sun icon
      sunIcon.style.display = 'block';
      moonIcon.style.display = 'none';
    }
  }
}

// ============================================
// SEARCH, BOOKMARKS, AND STATS FEATURES
// ============================================

async function toggleBookmark(messageIndex) {
  const sessionId = state.sessionId;
  const topic = state.currentTopic;
  
  try {
    const response = await fetch(`${API_BASE}/api/bookmarks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'add',
        message_index: messageIndex,
        topic: topic,
        session_id: sessionId
      })
    });
    
    const data = await response.json();
    if (data.success) {
      const btn = document.querySelectorAll('.message-bookmark')[messageIndex];
      if (btn) btn.style.opacity = '0.5';  // Visual feedback
    }
  } catch (error) {
    console.error('Bookmark error:', error);
  }
}

function openSearchModal() {
  document.getElementById('search-modal').style.display = 'flex';
  document.getElementById('modal-overlay').style.display = 'block';
  document.getElementById('search-input').focus();
}

function closeSearchModal() {
  document.getElementById('search-modal').style.display = 'none';
  document.getElementById('modal-overlay').style.display = 'none';
}

async function performSearch() {
  const query = document.getElementById('search-input').value.trim();
  if (!query || query.length < 2) {
    alert('Search query must be at least 2 characters');
    return;
  }

  const topic = state.currentTopic || 'java';
  const sessionId = state.sessionId;

  try {
    const response = await fetch(`${API_BASE}/api/search?q=${encodeURIComponent(query)}&topic=${topic}&session_id=${sessionId}`);
    const data = await response.json();

    const resultsContainer = document.getElementById('search-results');
    resultsContainer.innerHTML = '';

    if (data.success && data.results && data.results.length > 0) {
      data.results.forEach(item => {
        const div = document.createElement('div');
        div.className = `search-result-item ${item.role}`;
        const role = item.role === 'user' ? 'You' : 'AI Mentor';
        const content = item.content || 'No content';
        div.innerHTML = `<strong>${role}:</strong> ${content.substring(0, 150)}${content.length > 150 ? '...' : ''}`;
        resultsContainer.appendChild(div);
      });
    } else {
      resultsContainer.innerHTML = `<p style="color: var(--text-muted); text-align: center; padding: 1.5rem;">No results found for "${query}"</p>`;
    }
  } catch (error) {
    console.error('Search error:', error);
    alert('Error searching chat history: ' + error.message);
  }
}

function openBookmarksModal() {
  document.getElementById('bookmarks-modal').style.display = 'flex';
  document.getElementById('modal-overlay').style.display = 'block';
  loadBookmarks();
}

function closeBookmarksModal() {
  document.getElementById('bookmarks-modal').style.display = 'none';
  document.getElementById('modal-overlay').style.display = 'none';
}

async function loadBookmarks() {
  const topic = state.currentTopic || 'java';
  const sessionId = state.sessionId;

  try {
    const response = await fetch(`${API_BASE}/api/bookmarks?topic=${topic}&session_id=${sessionId}`);
    const data = await response.json();

    const listContainer = document.getElementById('bookmarks-list');
    listContainer.innerHTML = '';

    if (data.success && data.bookmarks && data.bookmarks.length > 0) {
      data.bookmarks.forEach(item => {
        const div = document.createElement('div');
        div.className = 'bookmark-item';
        const date = new Date(item.bookmarked_at).toLocaleString();
        const content = item.message && item.message.content ? item.message.content : 'No content';
        div.innerHTML = `
          <p>${content.substring(0, 200)}${content.length > 200 ? '...' : ''}</p>
          <div class="bookmark-time">📌 Bookmarked: ${date}</div>
        `;
        listContainer.appendChild(div);
      });
    } else {
      listContainer.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 1.5rem;">No bookmarks yet. Click on messages to bookmark them!</p>';
    }
  } catch (error) {
    console.error('Bookmarks error:', error);
    const listContainer = document.getElementById('bookmarks-list');
    listContainer.innerHTML = `<p style="color: var(--accent-danger); text-align: center;">Error loading bookmarks: ${error.message}</p>`;
  }
}

function openStatsModal() {
  document.getElementById('stats-modal').style.display = 'flex';
  document.getElementById('modal-overlay').style.display = 'block';
  loadStats();
}

function closeStatsModal() {
  document.getElementById('stats-modal').style.display = 'none';
  document.getElementById('modal-overlay').style.display = 'none';
}

async function loadStats() {
  const topic = state.currentTopic || 'java';
  const sessionId = state.sessionId;

  try {
    const response = await fetch(`${API_BASE}/api/stats/detailed?topic=${topic}&session_id=${sessionId}`);
    const data = await response.json();

    const statsContainer = document.getElementById('stats-display');
    statsContainer.innerHTML = '';

    if (data.success && data.session_stats) {
      const stats = data.session_stats;
      const html = `
        <div class="stat-row">
          <span class="stat-label">Total Interactions</span>
          <span class="stat-value">${stats.total_interactions || 0}</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">Questions Asked</span>
          <span class="stat-value">${stats.user_questions || 0}</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">Answers Received</span>
          <span class="stat-value">${stats.ai_responses || 0}</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">Total Characters</span>
          <span class="stat-value">${stats.total_characters || 0}</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">Avg Question Length</span>
          <span class="stat-value">${stats.avg_question_length || 0} chars</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">Avg Answer Length</span>
          <span class="stat-value">${stats.avg_answer_length || 0} chars</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">Level</span>
          <span class="stat-value">Level ${Math.floor((data.xp || 0) / 100) + 1}</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">Bookmarks</span>
          <span class="stat-value">${data.bookmarks_count || 0}</span>
        </div>
      `;
      statsContainer.innerHTML = html;
    } else {
      // Show empty state with message
      statsContainer.innerHTML = `
        <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
          <p>No statistics available yet.</p>
          <p style="font-size: 0.85rem;">Ask some questions to see statistics!</p>
        </div>
      `;
    }
  } catch (error) {
    console.error('Stats error:', error);
    const statsContainer = document.getElementById('stats-display');
    statsContainer.innerHTML = `
      <div style="text-align: center; padding: 2rem; color: var(--accent-danger);">
        <p>Error loading statistics</p>
        <p style="font-size: 0.85rem;">${error.message}</p>
      </div>
    `;
  }
}

function closeAllModals() {
  document.getElementById('search-modal').style.display = 'none';
  document.getElementById('bookmarks-modal').style.display = 'none';
  document.getElementById('stats-modal').style.display = 'none';
  document.getElementById('modal-overlay').style.display = 'none';
}

// Attach event listeners to modal buttons
document.addEventListener('DOMContentLoaded', () => {
  const btnSearch = document.getElementById('btn-search');
  const btnBookmarks = document.getElementById('btn-bookmarks');
  const btnStats = document.getElementById('btn-stats');

  if (btnSearch) btnSearch.addEventListener('click', openSearchModal);
  if (btnBookmarks) btnBookmarks.addEventListener('click', openBookmarksModal);
  if (btnStats) btnStats.addEventListener('click', openStatsModal);
});

// Initialize theme on page load
window.addEventListener('DOMContentLoaded', () => {
  initTheme();
});
