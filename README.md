# eLearning Mission Platform (MVP)

Lightweight e-learning platform for **SwiftUI 10 Missions**.
This version is designed for fast classroom use and easy future extension.

## What this system does

### 1) Authentication (Teacher / Student)
- Login with role-based account (mock users in JSON)
- Session is kept in browser localStorage

### 2) Mission tracking (1-10)
- Students can mark each mission as completed
- Completion is stored per-user in backend JSON database

### 3) Assignment submissions
- Students submit notes/links per mission
- Submissions are timestamped and persisted

### 4) Teacher dashboard
- View each student’s completion count
- View progress percentage
- View submission count

### 5) Extendable backend API
- Simple Node.js HTTP server (no framework)
- JSON file database for MVP stage
- Easy migration path to SQLite/PostgreSQL later

---

## Tech Stack
- **Backend:** Node.js built-in `http`, `fs`, `path`
- **Frontend:** HTML + CSS + Vanilla JavaScript
- **Storage:** `data/db.json`

---

## Project Structure

```text
platform/
├── server.js            # API + static file server
├── data/
│   └── db.json          # users, missions, progress, submissions
└── web/
    ├── index.html       # UI (login + mission + dashboard)
    ├── app.js           # frontend logic
    └── styles.css       # styling
```

---

## Installation

### Prerequisites
- Node.js 18+ (recommended)

### Steps

```bash
cd SwiftUI/Build_1_Real_App_in_10_Missions/platform
node server.js
```

Open in browser:

```text
http://localhost:8787
```

---

## Demo Accounts

- **Teacher**: `teacher` / `1234`
- **Student**: `student01` / `1234`

> You can edit users in `data/db.json`.

---

## API Reference (MVP)

### Auth
- `POST /api/auth/login`

Body:
```json
{ "username": "teacher", "password": "1234" }
```

### Missions
- `GET /api/missions`

### Users
- `GET /api/users?role=student`

### Progress
- `GET /api/progress?userId=u-student-01`
- `POST /api/progress`

Body:
```json
{ "userId": "u-student-01", "missionId": "mission-01", "completed": true }
```

### Submissions
- `GET /api/submissions?userId=u-student-01&missionId=mission-01`
- `POST /api/submissions`

Body:
```json
{ "userId": "u-student-01", "missionId": "mission-01", "note": "https://github.com/..." }
```

### Teacher Dashboard
- `GET /api/dashboard/summary`

---

## Roadmap

- Rubric scoring per mission
- Teacher review & feedback
- Attachment upload (file/image)
- Export report (CSV/PDF)
- Migrate storage to database + authentication hardening
