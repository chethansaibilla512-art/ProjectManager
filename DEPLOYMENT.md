# Deployment Guide — Project Camp

Complete guide to run locally, push to GitHub, and deploy online.

---

## Final project structure

```
com_backend/                          ← project root (GitHub repo root)
├── .env                              ← secrets (NEVER commit)
├── .env.example                      ← safe template (commit this)
├── .gitignore
├── package.json                      ← backend scripts/deps
├── PRD.md
├── DEPLOYMENT.md                     ← this file
├── public/images/                    ← uploaded task files
├── src/                              ← Express backend
│   ├── index.js
│   ├── app.js
│   ├── db/
│   ├── models/
│   ├── controllers/
│   ├── routes/
│   ├── middlewares/
│   ├── validators/
│   └── utils/
└── frontend/                         ← React + Vite + Tailwind
    ├── .env                          ← VITE_API_BASE_URL only (NEVER commit)
    ├── .env.example
    ├── vercel.json                   ← SPA routing for Vercel
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── context/AuthContext.jsx
        ├── services/                 ← all API calls (no hardcoded localhost)
        ├── components/
        └── pages/
```

---

## What was fixed in the backend

| File | Change |
|------|--------|
| `src/app.js` | Mounted projects/tasks/notes routes; production CORS; error handler |
| `src/index.js` | Ensures `public/images` exists; clearer boot logging |
| `src/routes/auth.route.js` | Fixed `verify-emial` → `verify-email`; GET current-user; spread validators |
| `src/routes/project.routes.js` | Member permission checks; spread validators |
| `src/routes/task.routes.js` | **Created** — task/subtask routes |
| `src/routes/note.routes.js` | **Created** — note routes |
| `src/controllers/auth.controllers.js` | crypto import; correct verify URL; cookie `secure`/`sameSite` for prod |
| `src/controllers/project.controllers.js` | Broken aggregation; member upsert; missing imports |
| `src/controllers/task.controllers.js` | Completed stubs; fixed `.staus` typo; exports |
| `src/controllers/note.controllers.js` | **Created** |
| `src/middlewares/auth.middleware.js` | Fixed `res` typo; return permission middleware; mongoose import |
| `src/middlewares/validator.middleware.js` | Pass errors via `next(err)` |
| `src/models/task.models.js` | Typo `AvailableTasksStatues`; export `Task` |
| `src/models/subtask.models.js` | Typo `typr` → `type`; export `Subtask` |
| `src/models/note.models.js` | Export `ProjectNote` |
| `src/models/user.model.js` | Async password hash (Mongoose 9 compatible) |
| `src/validators/index.js` | `newPassword` typo; import `AvailableUserRole` |
| `.gitignore` | Expanded for frontend, builds, uploads, env files |
| `.env.example` | **Created** |

---

## Frontend files created (where they belong)

All under `frontend/`:

| Path | Purpose |
|------|---------|
| `frontend/src/services/api.js` | Axios client + token refresh (uses `VITE_API_BASE_URL`) |
| `frontend/src/services/authService.js` | Auth API wrappers |
| `frontend/src/services/projectService.js` | Project/member APIs |
| `frontend/src/services/taskService.js` | Task/subtask APIs |
| `frontend/src/services/noteService.js` | Notes APIs |
| `frontend/src/context/AuthContext.jsx` | Session state |
| `frontend/src/components/ProtectedRoute.jsx` | Auth gate |
| `frontend/src/components/AppLayout.jsx` | Shell/nav |
| `frontend/src/components/ui.jsx` | Shared UI helpers |
| `frontend/src/pages/LoginPage.jsx` | Login |
| `frontend/src/pages/RegisterPage.jsx` | Register |
| `frontend/src/pages/ForgotPasswordPage.jsx` | Forgot password |
| `frontend/src/pages/ResetPasswordPage.jsx` | Reset password |
| `frontend/src/pages/VerifyEmailPage.jsx` | Email verify |
| `frontend/src/pages/DashboardPage.jsx` | Project list + create |
| `frontend/src/pages/ProjectDetailPage.jsx` | Tasks / members / notes |
| `frontend/src/pages/SettingsPage.jsx` | Password + verification |
| `frontend/src/App.jsx` | Routes |
| `frontend/src/main.jsx` | Entry |
| `frontend/src/index.css` | Tailwind + theme |
| `frontend/vite.config.js` | Vite + Tailwind plugin |
| `frontend/vercel.json` | SPA rewrites |
| `frontend/.env.example` | Frontend env template |

---

## Environment variables

### Backend — file location: `com_backend/.env`

Copy from `.env.example`, then fill real values:

```env
PORT=8000
NODE_ENV=development
MONGO_URI=mongodb+srv://USER:PASS@CLUSTER.mongodb.net/DBNAME
CORS_ORIGIN=http://localhost:5173
ACCESS_TOKEN_SECRET=long-random-string
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=another-long-random-string
REFRESH_TOKEN_EXPIRY=10d
SERVER_URL=http://localhost:8000
FORGOT_PASSWORD_REDIRECT_URL=http://localhost:5173/reset-password
MAILTRAP_SMTP_HOST=sandbox.smtp.mailtrap.io
MAILTRAP_SMTP_PORT=2525
MAILTRAP_SMTP_USER=your-user
MAILTRAP_SMTP_PASS=your-pass
```

### Frontend — file location: `com_backend/frontend/.env`

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

**Never put** Mongo passwords, JWT secrets, or SMTP passwords in any `VITE_*` variable. Those are public in the browser bundle.

---

## Exact local commands

Open **two** terminals from `com_backend`:

**Terminal 1 — backend**
```powershell
cd "C:\Users\Sunil\OneDrive\Desktop\web dev 2.0\Projects\com_backend"
npm install
npm run start
```
Expect: `MongoDB connected` and `Server listening on port 8000`

**Terminal 2 — frontend**
```powershell
cd "C:\Users\Sunil\OneDrive\Desktop\web dev 2.0\Projects\com_backend\frontend"
npm install
npm run dev
```
Open: http://localhost:5173

**Production frontend build check**
```powershell
cd frontend
npm run build
npm run preview
```

---

## Database

Your backend already uses **MongoDB Atlas** (`mongodb+srv://...`), so you do **not** need a separate local DB for production.

**What you should do:**
1. Open [MongoDB Atlas](https://cloud.mongodb.com)
2. Network Access → add `0.0.0.0/0` (or your Render IP) so the cloud backend can connect
3. Database Access → confirm the DB user password
4. Copy the connection string into backend `MONGO_URI` (local `.env` and Render env)

---

## GitHub steps (you run these)

From project root:

```powershell
cd "C:\Users\Sunil\OneDrive\Desktop\web dev 2.0\Projects\com_backend"

git init
git add .
git status
# Confirm .env and frontend/.env are NOT listed

git commit -m "Add Project Camp frontend and production-ready backend fixes"

# Create an empty repo on GitHub (no README), then:
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git branch -M main
git push -u origin main
```

Do **not** force-push. Do **not** commit secrets.

---

## Deploy backend on Render (recommended)

Express + Mongo + file uploads + cookies is a **long-running Node server**. Vercel serverless is a poor fit. Use **Render** (or Railway).

1. Go to [render.com](https://render.com) → New → Web Service
2. Connect your GitHub repo
3. Settings:
   - **Root Directory:** leave empty (repo root)
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Add environment variables (same names as `.env.example`):

| Key | Production value |
|-----|------------------|
| `NODE_ENV` | `production` |
| `PORT` | leave default / Render sets it |
| `MONGO_URI` | your Atlas URI |
| `CORS_ORIGIN` | `https://YOUR-VERCEL-APP.vercel.app` (no trailing slash) |
| `ACCESS_TOKEN_SECRET` | new strong secret |
| `ACCESS_TOKEN_EXPIRY` | `1d` |
| `REFRESH_TOKEN_SECRET` | new strong secret |
| `REFRESH_TOKEN_EXPIRY` | `10d` |
| `SERVER_URL` | `https://YOUR-RENDER-SERVICE.onrender.com` |
| `FORGOT_PASSWORD_REDIRECT_URL` | `https://YOUR-VERCEL-APP.vercel.app/reset-password` |
| `MAILTRAP_SMTP_*` | your SMTP values |

5. Deploy → copy the Render URL (example: `https://project-camp-api.onrender.com`)

---

## Deploy frontend on Vercel

1. Go to [vercel.com](https://vercel.com) → Add New Project → import the same GitHub repo
2. Configure:
   - **Root Directory:** `frontend`
   - **Framework:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Environment variable:

| Key | Value |
|-----|-------|
| `VITE_API_BASE_URL` | `https://YOUR-RENDER-SERVICE.onrender.com/api/v1` |

4. Deploy → copy the Vercel URL
5. Go back to Render and set `CORS_ORIGIN` (and password-reset URL) to that Vercel URL, then **redeploy** the backend

If you have both local and production frontends temporarily:

```env
CORS_ORIGIN=http://localhost:5173,https://YOUR-VERCEL-APP.vercel.app
```

---

## CORS / URL checklist after deploy

| Setting | Local | Production |
|---------|-------|------------|
| Backend `CORS_ORIGIN` | `http://localhost:5173` | Vercel URL |
| Backend `SERVER_URL` | `http://localhost:8000` | Render URL |
| Backend `FORGOT_PASSWORD_REDIRECT_URL` | `http://localhost:5173/reset-password` | `https://…vercel.app/reset-password` |
| Frontend `VITE_API_BASE_URL` | `http://localhost:8000/api/v1` | `https://…onrender.com/api/v1` |

Code already reads these from env — no hardcoded production localhost in app logic. Defaults to localhost only when env is missing (local fallback).

---

## Manual testing checklist

Local:
- [ ] Backend health: http://localhost:8000/api/v1/healthcheck
- [ ] Register a user
- [ ] Login
- [ ] Create project on dashboard
- [ ] Open project → create task, change status, add subtask
- [ ] Members tab → add existing user by email
- [ ] Notes tab → add/delete note (admin)
- [ ] Settings → change password
- [ ] Logout / refresh page stays logged in (token)
- [ ] Mobile width looks usable
- [ ] `frontend` → `npm run build` succeeds

After deploy:
- [ ] Vercel site loads
- [ ] Login against Render API works (check browser Network tab — not localhost)
- [ ] Create project/task works
- [ ] No CORS errors in console

---

## What you personally need to do

1. **Restart backend** after pulling these changes (`Ctrl+C`, then `npm run start`) so route/validator fixes load
2. Confirm `.env` and `frontend/.env` exist with the values above
3. In Atlas, allow network access for Render
4. Create GitHub repo and push (commands above)
5. Create Render web service + paste backend env vars
6. Create Vercel project with root `frontend` + `VITE_API_BASE_URL`
7. Update Render `CORS_ORIGIN` / `SERVER_URL` / reset URL to match real URLs
8. Rotate JWT secrets for production (do not reuse weak local secrets)
