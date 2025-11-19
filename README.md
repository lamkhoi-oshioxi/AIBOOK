# AIbook (Minimal Fullstack Scaffold)

This repository is a teaching scaffold for a simple book editor application using Editor.js on the frontend, Node.js + Express + MongoDB on the backend, and AI integration via OpenRouter.

Structure:
- `backend/` - Express server, Mongoose models, controllers, routes
- `frontend/` - Vite + React app with Editor.js wrapper and pages

.env (backend):
- `MONGO_URI` default `mongodb://localhost:27017/aibook`
- `JWT_SECRET` - string for signing JWTs
- `OPENROUTER_API_KEY` - your OpenRouter API key

Quick start (PowerShell):

# Backend
cd backend; npm install; copy .env.example to .env and edit; npm run dev

# Frontend
cd frontend; npm install; npm run dev

APIs:
- Auth: `POST /api/auth/register`, `POST /api/auth/login`
- Books: `POST /api/books`, `GET /api/books`, `GET /api/books/:id`, `PUT /api/books/:id`
- AI: `POST /api/ai/suggest-plot`, `POST /api/ai/suggest-characters`, `POST /api/ai/suggest-locations`, `POST /api/ai/expand-text`, `POST /api/ai/summarize-text` (all protected)

Notes:
- Code is intentionally simple and heavily commented for students.
- Improve client-side UX and Editor.js toolset as an exercise.
