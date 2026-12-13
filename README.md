# Stellar — AI Interview Analyzer

An end-to-end AI-powered interview evaluation platform that records candidate video responses on mobile, analyzes speech and body language using local ML models, generates heuristic scores and PDF reports, and presents analytics in an admin dashboard.

---

## Architecture

This repository is organized as a monorepo with three main components:

| Component | Path | Stack | Purpose |
| --- | --- | --- | --- |
| **Backend API & ML Pipeline** | [`backend/`](./backend) | FastAPI, Prisma (PostgreSQL), OpenAI Whisper, MediaPipe, OpenCV, fpdf2 | REST API, JWT auth, audio/video ML analysis, and PDF report generation |
| **Admin Dashboard** | [`admin/`](./admin) | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Query, Recharts | Manage candidates & questions, view analytics, and inspect interview results |
| **Candidate Mobile App** | [`mobile_app/`](./mobile_app) | Flutter, Riverpod, GoRouter, Dio, Camera | Candidate login, video interview recording, and results viewing |

---

## Key Features

### ML & Media Analysis Pipeline (`backend/app/ml/`)
- **Speech Transcription & Filler Detection** (`process_audio.py`): Extracts 16 kHz mono WAV audio using FFmpeg (`imageio-ffmpeg`), transcribes speech with OpenAI Whisper (`base` model, automatically using CUDA when available), and counts filler words (`um`, `uh`, `like`, `umm`, `uhh`, `ah`, `hmm`).
- **Facial & Posture Analysis** (`process_video.py`): Uses OpenCV and the MediaPipe Tasks API (`face_landmarker.task` & `pose_landmarker_lite.task`) to compute blink counts via Eye Aspect Ratio (EAR) and detect poor posture from shoulder tilt angles.
- **Keyword Matching** (`keyword_matcher.py`): Compares expected question keywords against the Whisper transcript (word-boundary matching for single words, substring matching for multi-word phrases).
- **Heuristic Scoring & PDF Reports** (`score_generator.py`): Computes a weighted overall score (40% filler words, 20% keywords, 20% posture, 20% blinks) and generates a formatted PDF report via `fpdf2` served from `/uploads`.

### Admin Web Dashboard (`admin/`)
- **Overview Dashboard** (`/`) — Summary metrics and visual charts.
- **Candidate Management** (`/candidates`) — Create, view, and manage candidates.
- **Question Bank** (`/questions`) — Manage interview questions, expected keywords, and time limits.
- **Interview Results** (`/results`, `/results/:id`) — Inspect scores, transcripts, metrics, and downloadable PDF reports.

### Candidate Mobile App (`mobile_app/`)
- **Authentication** (`/login`) — Secure JWT login backed by `flutter_secure_storage`.
- **Interview Flow** (`/home`, `/record`) — View assigned questions and record video responses with the device camera.
- **Results & Profile** (`/results/:id`, `/profile`) — Review completed interview feedback and scores.

---

## Project Structure

```text
stellar-admin/
├── admin/                  # React + Vite + TypeScript admin dashboard
│   └── src/
│       ├── features/       # auth, candidates, dashboard, questions, results, sessions
│       ├── services/       # Central API client (apiClient.ts)
│       └── shared/         # Layout, header, sidebar, shared UI components
├── backend/                # FastAPI server, Prisma schema & ML pipeline
│   ├── app/
│   │   ├── ml/             # process_audio.py, process_video.py, keyword_matcher.py, score_generator.py
│   │   └── uploads/        # Temporary video uploads & generated PDF reports
│   ├── routers/            # auth, candidate_auth, candidates, interviews, sessions, feedback, questions, dashboard, interview_analysis
│   ├── main.py             # FastAPI entry point (/api/v1/*, /health, /uploads)
│   ├── schema.prisma       # PostgreSQL schema (Admin, Candidate, Interview, FeedbackReport, InterviewSession, Question)
│   └── seed.py             # Seeds initial admin account
└── mobile_app/             # Flutter candidate application
    └── lib/
        ├── app/            # App root & GoRouter configuration
        ├── core/           # Constants, theme, Dio API client
        └── features/       # auth, interview, profile, results
```

---

## Prerequisites

- **Python** 3.11+ (with NVIDIA CUDA 12.4 recommended for GPU-accelerated Whisper inference)
- **PostgreSQL** database
- **Node.js** 18+ and `npm` (or `bun`) for the admin dashboard
- **Flutter SDK** (`>=3.0.0 <4.0.0`) for the mobile app

---

## Getting Started

### 1. Backend Setup (`backend/`)

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:
- **Windows (PowerShell):** `.\venv\Scripts\Activate.ps1`
- **macOS/Linux:** `source venv/bin/activate`

Install PyTorch with CUDA 12.4 support (recommended for local GPU inference), then install the remaining dependencies:

```bash
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu124
pip install -r requirements.txt
```

Create a `backend/.env` file with your database connection string and JWT secret:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/stellar_db"
SECRET_KEY="your-secret-key"
# Optional overrides for seed.py:
# SEED_ADMIN_EMAIL="admin@stellar.local"
# SEED_ADMIN_PASSWORD="your-admin-password"
```

Push the Prisma schema, generate the Python client, and seed the default admin user:

```bash
prisma db push
prisma generate
python seed.py
```

Start the FastAPI server:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

- API base URL: `http://localhost:8000/api/v1`
- Interactive Swagger docs: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/health`

> **Note:** On the first video analysis run, `process_video.py` automatically downloads `face_landmarker.task` and `pose_landmarker_lite.task` into `backend/app/ml/models/`.

---

### 2. Admin Dashboard Setup (`admin/`)

```bash
cd admin
npm install
npm run dev
```

The admin dashboard runs at `http://localhost:8080`.

To point the frontend to a non-default backend URL, set `VITE_API_BASE_URL` in `admin/.env`:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Available scripts in `admin/`:
- `npm run dev` — Start Vite dev server
- `npm run build` — Production build
- `npm run lint` — Run ESLint
- `npm run test` — Run Vitest unit tests

---

### 3. Mobile App Setup (`mobile_app/`)

```bash
cd mobile_app
flutter pub get
flutter run
```

By default, the app connects to `http://localhost:8000/api/v1`.
- If testing on a physical Android device over USB, forward the backend port:
  ```bash
  adb reverse tcp:8000 tcp:8000
  ```
- Or pass a custom API URL at build/run time:
  ```bash
  flutter run --dart-define=API_BASE_URL=http://YOUR_HOST_IP:8000/api/v1
  ```

---

## API Overview

All application routes are mounted under `/api/v1`:

- **Auth**: `/auth/*` (Admin login/auth), `/candidate-auth/*` (Candidate login/auth)
- **Candidates**: `/candidates/*`
- **Questions**: `/questions/*`, `/candidate-questions/*`
- **Interviews & Sessions**: `/interviews/*`, `/sessions/*`
- **Analysis**: `POST /analyze-interview` (Accepts multipart video upload + `expected_keywords` JSON array, runs audio/video ML pipeline, cleans up temporary video, and returns metrics + PDF report URL)
- **Dashboard & Feedback**: `/dashboard/*`, `/feedback/*`
