# CodeCompete_

> **Competitive programming, reimagined as real-time 1v1 duels.**

This README update was prepared automatically by [Imperavis](https://github.com/madanVedansh21/Imperavis) — Vedansh's personal AI agent, built by him and connected to his developer/workflow accounts to inspect the project and maintain documentation.

CodeCompete_ is a full-stack competitive programming platform where developers can sign in, find an opponent, solve the same coding challenge in a live arena, submit code against test cases, and climb an Elo-based leaderboard. It combines the feel of LeetCode-style problem solving with multiplayer matchmaking, live presence, match history, streaks, rating graphs, friend requests, and profile analytics.

The project is built as a MERN-style app with a React/Vite frontend, an Express + Socket.IO backend, MongoDB for persistent user/match data, Redis for real-time queue/presence/rate-limit state, and OnlineCompiler.io's Piston-compatible API for sandboxed code execution.

---

## What this project does

CodeCompete_ turns coding practice into a competitive head-to-head experience:

1. Users authenticate with Google OAuth.
2. A logged-in user clicks **Find Duel / Initiate Duel**.
3. The backend places them in a Redis matchmaking queue.
4. Socket.IO pairs two active users and opens a shared match room.
5. Both players receive the same coding problem.
6. Each player writes a solution in a Monaco-powered editor.
7. Submissions are sent to the backend, executed through OnlineCompiler.io, and validated against test cases.
8. The first player to pass all tests wins; forfeits are also handled.
9. Match results are stored, Elo ratings update, streaks are tracked, and profile/leaderboard stats refresh.

---

## Key features

### Real-time coding duels

- Socket.IO powered matchmaking and match rooms
- Live 1v1 arena flow
- Queue join/leave events
- Forfeit handling
- Match completion broadcasts to both players

### Code execution and judging

- Monaco Editor integration for a professional coding experience
- OnlineCompiler.io integration for running submitted code
- Test-case based validation
- Per-submission result feedback
- Submission rate limiting through Redis
- Each published duel problem declares its supported languages and pins a judge revision for the match

### Competitive ranking system

- Elo-style rating updates after every completed match
- Match winner/loser rating deltas
- Global leaderboard sorted by rating
- Win/loss statistics
- Match history with pagination

### Profiles and progress tracking

- Public and private user profiles
- Rating graph from rating snapshots
- Daily activity heatmap
- Total matches, wins, losses, win rate, streaks, and weekly activity
- Avatar and profile banner support

### Social layer

- Friend list
- Friend request send/accept/reject flow
- Online friends using last-seen / Redis presence
- User search by name
- View other users' profiles

### Auth and session management

- Google OAuth login via Passport
- JWT access tokens
- Refresh token support
- Cookie-based WebSocket authentication
- Protected frontend routes

---

## Tech stack

### Frontend

- **React 19**
- **Vite**
- **React Router**
- **Tailwind CSS 4**
- **Socket.IO Client**
- **Monaco Editor**
- **Recharts** for rating graphs
- **Lucide React** for icons
- **React Split** for resizable arena panels

### Backend

- **Node.js**
- **Express 5**
- **Socket.IO**
- **MongoDB + Mongoose**
- **Redis + ioredis**
- **Passport + Google OAuth 2.0**
- **JWT**
- **node-cron**
- **OnlineCompiler.io** for code execution via its Piston-compatible API

---

## Repository structure

```text
code-compete/
├── Backend/
│   ├── src/
│   │   ├── auth/              # Google OAuth strategy
│   │   ├── config/            # Redis configuration
│   │   ├── controllers/       # Auth, user, match, matchmaking logic
│   │   ├── cronjobs/          # Rating snapshot / streak-related jobs
│   │   ├── data/              # Seed problems and test cases
│   │   ├── DB/                # MongoDB connection
│   │   ├── middlewares/       # JWT auth middleware
│   │   ├── models/            # User, Match, RatingSnapshot schemas
│   │   ├── piston/            # Piston API wrapper and judge flow
│   │   ├── redis/             # Queue, match, presence, rate-limit state
│   │   ├── routes/            # REST API routes
│   │   ├── sockets/           # Socket.IO auth, matchmaking, submissions
│   │   ├── app.js             # Express app setup
│   │   └── index.js           # HTTP + Socket.IO server entry
│   └── package.json
│
├── Frontend/
│   ├── public/                # Logos, profile defaults, banner assets
│   ├── src/
│   │   ├── components/        # Navbar, arena, profile, dashboard components
│   │   ├── context/           # Auth context
│   │   ├── pages/             # Landing, dashboard, profile, leaderboard, history
│   │   ├── App.jsx            # Frontend routes
│   │   └── main.jsx           # React entry point
│   └── package.json
│
└── README.md
```

---

## Main application routes

### Frontend routes

| Route | Purpose |
|---|---|
| `/` | Landing page |
| `/dashboard` / `/home` | Main logged-in dashboard |
| `/friends` | Friends page |
| `/profile` | Current user profile |
| `/profile/:fullName` | Public user profile |
| `/leaderboard` | Global leaderboard |
| `/history` | Match history |
| `/coding-arena` | Live duel arena |
| `/match-ended` | Match result screen |
| `/oauth-success` | OAuth callback handling |

### Backend route groups

| Prefix | Purpose |
|---|---|
| `/auth` | Google OAuth and auth token flow |
| `/api/user` | User profiles, stats, friends, leaderboard, history |
| `/api/match` | Match-related APIs |

### Socket events

| Event | Purpose |
|---|---|
| `queue:join` | Join matchmaking queue |
| `queue:leave` | Leave matchmaking queue |
| `match:start` | Notify matched players and open arena |
| `match:submit` | Submit code for judging |
| `match:submit:success` | Return test results |
| `match:submit:error` | Return submission error |
| `match:forfeit` | Forfeit an active duel |
| `match:ended` | Broadcast final result |
| `presence:ping` | Keep user presence active |

---

## Getting started locally

### Prerequisites

- Node.js 18+
- MongoDB replica set or sharded cluster for match and friendship transactions
- Redis instance
- Google OAuth client credentials

### 1. Clone the repository

```bash
git clone https://github.com/madanVedansh21/code-compete.git
cd code-compete
```

### 2. Install dependencies

```bash
cd Backend
npm install

cd ../Frontend
npm install
```

### 3. Configure backend environment

Create `Backend/.env`:

```env
PORT=8000
ONLINECOMPILER_API_KEY=your_onlinecompiler_api_key
FRONTEND_URL=http://localhost:5174
CORS_ORIGIN=http://localhost:5174

MONGODB_URI=your_mongodb_connection_string
DB_NAME=your_database_name

REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_USERNAME=
REDIS_PASSWORD=

ACCESS_TOKEN_SECRET=your_access_token_secret
REFRESH_TOKEN_SECRET=your_refresh_token_secret

GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
GOOGLE_CALLBACK_URL=http://localhost:8000/auth/google/callback
```

Get an API key from the [OnlineCompiler.io dashboard](https://api.onlinecompiler.io/compilers/api-keys/) and set it in the backend environment. Each duel submission currently makes five execution requests.

### Import the MongoDB problem catalog

Run these commands from `Backend` after setting the MongoDB environment variables.

```bash
node src/problems/import.js --publish=1,2,3,4,5,6,7,8,9,10
node src/problems/import.js --apply --publish=1,2,3,4,5,6,7,8,9,10
```

The first command previews the import. The second imports and publishes all ten problems and their starter templates. Repeating the import preserves existing data and reports conflicts. A revised problem requires a new revision and an explicit update of its active revision.

New duels use the published MongoDB catalog and enable C++, Python, JavaScript, and Java by default. Set `DUEL_LANGUAGES` to restrict the language list for new duels. Set `DUEL_PROBLEM_SOURCE=legacy` to restore the legacy Add Two Numbers C++ path for new duels. The backend requires `ONLINECOMPILER_API_KEY` for submissions in either mode.

### 4. Configure frontend environment

Create `Frontend/.env`:

```env
VITE_BACKEND_URL=http://localhost:8000
```

### 5. Run the app

In one terminal:

```bash
cd Backend
npm run dev
```

In another terminal:

```bash
cd Frontend
npm run dev
```

The frontend runs on Vite and the backend defaults to port `8000`.

---

## How the duel flow works internally

```text
User clicks Find Duel
        │
        ▼
Socket event: queue:join
        │
        ▼
Redis queue stores waiting users
        │
        ▼
Backend pops two active players
        │
        ▼
Socket.IO creates a match room
        │
        ▼
Both players receive match:start
        │
        ▼
Players submit code from Monaco editor
        │
        ▼
Backend wraps code + runs test cases on OnlineCompiler.io
        │
        ▼
If all tests pass: completeMatch()
        │
        ▼
MongoDB stores match result, Elo updates, streaks update
        │
        ▼
Frontend navigates to match-ended result page
```

---

## Data models

### User

Stores Google auth identity, name, email, avatar, rating, streak details, friend list, pending friend requests, last-seen presence timestamp, and refresh token metadata.

### Match

Stores both players, winner, final ratings, and played-at timestamp.

### RatingSnapshot

Stores rating history points used to render profile rating graphs.

---

## Project highlights

- Built real-time matchmaking from scratch with Redis + Socket.IO
- Integrated online code execution through OnlineCompiler.io
- Implemented Elo updates for competitive ranking
- Designed a dark, developer-focused UI for the landing page and coding arena
- Added social features so users can build friend networks and duel known opponents
- Added analytics-style profile pages with graphs, streaks, heatmaps, and match history

---

## Future improvements

- Add an authoring and publication workflow for problem revisions
- Add timers and stricter contest rules per match
- Add private friend duels / invites
- Add more problem categories and difficulty filters
- Add CI tests for backend controllers and frontend components

---

## Author

**Vedansh Madan**  
IIIT Nagpur CSE '28 • Full-stack developer  
LinkedIn: [vedansh-madan-100a49312](https://www.linkedin.com/in/vedansh-madan-100a49312)
