# MY JOURNEY – AI-Powered 3D Personal Development Ecosystem
### Windows Desktop & Android Cross-Platform Application

> *"Your Life. Your Goals. Your Journey."*  
> *"Don't just discover your future. Build it every day."*

---

## 🌟 Executive Overview
**MY JOURNEY** is a production-oriented cross-platform ecosystem designed to guide users through interest discovery, career roadmaps, skill building, physical fitness biomechanics, daily habit organization, and synchronized AI coaching.

### Core Pillars
1. **Interactive 3D / 2.5D Interface**:
   - 3D Personal Growth Sphere rendered with mathematical quaternion/Euler angle perspective projection and interactive drag gestures.
   - 3D Interactive Human Anatomy model with Front/Back switching, clickable muscle groups, and targeted exercise cue cards.
   - Glassmorphism panels, glowing borders (`#9366FF` / `#00E5FF`), and dynamic starfield particles.
2. **Career Constellation Roadmaps**:
   - 50+ career fields (Engineering, Medical, Defence, Aviation, Arts, Business, Science, Law).
   - 9-stage progression roadmap with durations, milestones, and project goals.
3. **Legitimate Verified Free Learning Hub**:
   - Curated courses from SWAYAM/NPTEL, Infosys Springboard, freeCodeCamp, Microsoft Learn, Cisco Networking Academy, Khan Academy, and IBM SkillsBuild.
   - Strict no-paywall policy: highlights zero-cost courses with verified certificates.
4. **Intelligent Practice & Habit System**:
   - Daily structured activities (Tutorial, Concepts, Coding/Practice, Reflection).
   - Streak tracker with sustainable non-punitive momentum.
5. **MY LIFE Hub**:
   - Unified daily timetable, hierarchical goal breakdowns, private journal, and habit tracker.
6. **AI Companion & 8 Specialized Agents**:
   - Central Coordinator routing queries across Career, Learning, Practice, Fitness, Nutrition, Emotional Support, Planning, and Analytics agents.
   - Offline heuristic fallback ensures 100% operation even without an active internet connection or paid API key.

---

## 🎨 Color Palette & Design System
- **Background**: `#080A12`
- **Secondary Background**: `#111421`
- **Primary Purple**: `#9366FF`
- **Light Violet**: `#B69AFF`
- **Glow Cyan Accent**: `#00E5FF`
- **Success**: `#32D583`
- **Warning**: `#FFB020`
- **Error**: `#F04438`
- **Typography**: Google Fonts *Plus Jakarta Sans*

---

## 📁 Project Architecture

```
upgrade for life/
├── lib/
│   ├── main.dart                          # App entry point with storage initialization
│   ├── app.dart                           # MultiProvider setup & dark theme
│   ├── core/
│   │   ├── constants/                     # Colors, typography, constants & philosophy
│   │   ├── theme/                         # Flutter ThemeData & input styling
│   │   ├── services/                      # StorageService, ApiService, MockDataService
│   │   └── widgets/                       # ThreeDSphere, InteractiveAnatomy, GlassContainer, GlowButton
│   ├── features/
│   │   ├── authentication/                # Welcome, Email, Phone OTP, Google Sign-in
│   │   ├── onboarding/                    # 4-step discovery & career interest selector
│   │   ├── dashboard/                     # Main navigation shell (Desktop sidebar & Mobile bar)
│   │   ├── career/                        # 9-stage constellation roadmap & catalog
│   │   ├── learning/                      # Verified free educational resource library
│   │   ├── practice/                      # Daily tasks, streak, XP rewards & timer
│   │   ├── personal_life/                 # Timetable, habits, goals & private journal
│   │   ├── fitness/                       # 3D Anatomy viewer, splits & biomechanics cues
│   │   ├── nutrition/                     # Macro progress bars, water tracker & meal diary
│   │   ├── ai_companion/                  # Conversational AI with specialized agent routing
│   │   ├── analytics/                     # Velocity tracking, weekly trends & XP levels
│   │   └── settings/                      # Sync status, offline cache & account control
│   └── shared/
│       └── utils/                         # ResponsiveLayout (Desktop / Tablet / Mobile)
│
├── backend/                               # Python FastAPI AI Coordination Service
│   ├── main.py                            # FastAPI app, CORS middleware & health check
│   ├── requirements.txt                   # fastapi, uvicorn, pydantic
│   ├── agents/
│   │   └── coordinator.py                 # Central AI Coordinator + 8 Specialized Agents
│   ├── api/
│   │   └── routes.py                      # /api/chat, /api/roadmap/generate, /api/schedule/harmonize
│   └── models/
│       └── schemas.py                     # Pydantic schemas for requests and responses
│
└── pubspec.yaml                           # Cross-platform dependencies
```

---

## 🚀 How to Run the Project

### 1. Run the Python AI Backend
```bash
cd backend
pip install -r requirements.txt
python main.py
```
*The server will start at `http://127.0.0.1:8000`. You can inspect the interactive OpenAPI docs at `http://127.0.0.1:8000/docs`.*

### 2. Run the Flutter Frontend (Windows Desktop or Android)
Once the Flutter SDK is installed and configured on your machine:
```bash
# Get dependencies
flutter pub get

# Run on Windows Desktop
flutter run -d windows

# Run on Android
flutter run -d android
```

*Note: Even without the Python backend running, the frontend automatically falls back to its local heuristic AI engine and in-memory/SharedPreferences storage.*

---

## 🌐 Live Web App (GitHub Pages)
- **FitForge × MY JOURNEY (Web):** `https://shivbiss91-dev.github.io/MY-JOURNEY-/` (deployed automatically from `fitforge/` via GitHub Actions on every push to `main`).

---

## 🏋️ FitForge × MY JOURNEY Unified Ecosystem (`fitforge/`, `backend/`, `desktop/`)
Built with **Expo (`~58.1`), React Native, Expo Router, TypeScript, Reanimated, Three.js WebGL, Electron Desktop, FastAPI, and SQLAlchemy + Alembic (PostgreSQL / SQLite dev fallback)**:
- **My Identity, Auth & Sync:** JWT registration/login/refresh (`/api/v1/auth/*`), AsyncStorage offline persistence, idempotent delta sync (`/api/v1/sync/push`, `/pull`), Growth DNA breakdown, and granular AI Memory & Autonomous Permission controls.
- **Career OS, Learn OS & Practice OS:** Career Discovery & Compatibility rankings, 9-stage persistent Roadmaps, Internship/Job Tracker, Career Readiness Engine, Verified Free Courses, SM-2 Spaced Repetition Flashcards, Study Notes, and Interactive Skill Verification Challenges.
- **FitForge & Nutrition:** Three.js WebGL interactive 3D Athlete, 3D Anatomy Muscle Selection connected to live recovery, 3D Exercise Demos, Progressive Overload recommendations, Indian Food Database (`Paneer Bhurji`, `Moong Dal Tadka`, `Idli Sambar`, `Besan Chilla`, `Tandoori Chicken Tikka`, etc.), Body Measurements & Comparison Slider.
- **My Life & Analytics:** Daily Planner, Focus Timer (25m / 50m), Habits & Streaks, Private Local-by-Default Journal, Sleep Logs, Due Reminders/Notifications, and Cross-Module Analytics with transparent formulas.
- **Autonomous 8-Agent Coordinator & Intelligence:** Intent-routing Coordinator across all 8 specialized agents, Scoped Memory Privacy, Permissioned AI Action Engine (pre-authorized low-risk auto-execution vs explicit user approval ledger), Digital Twin, Future Self 90-day Simulator, Skill Universe Constellation, Life Sync Conflict Detector, and Unified Timeline.

### Run Locally (Web, Android, Windows Desktop & Backend)
1. **Backend (FastAPI + Alembic DB Migrations):**
```bash
cd backend
pip install -r requirements.txt
alembic upgrade head
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```
2. **Web & Mobile (Expo):**
```bash
cd fitforge
npm install
npx expo start
```
3. **Windows Desktop App (Electron WebView Shell):**
```bash
cd fitforge && npx expo export -p web
cd ../desktop && npm install && npm start
```
