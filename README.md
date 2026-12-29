# AI Resume Builder & Analyzer — Setup Guide

This project is fully built. Below is exactly what you need to do to get it
running, and exactly which files/values are yours to fill in.

## What's already done for you
- Backend server (Node.js + Express)
- Login/Signup with animated UI + password show/hide toggle
- **Multiple saved resumes per user** — build a Base resume plus as many Tailored versions as you want, each with its own title
- Profile page — lists all your saved resumes with Edit / Preview / Download / Delete, plus a "master profile" (phone, address, LinkedIn, GitHub, portfolio, industry, and a free-text career summary you can keep handy) and account settings/Logout
- **One command runs everything** — the backend now also serves the frontend, so you just run `npm run dev` and open `http://localhost:5000`. No separate Live Server needed.
- Structured Resume Builder — tabbed form (Basic Info, Links, Experience, Projects, Education, Skills), not one long scroll
- Live preview panel next to the form — updates as you type, with a Full Screen Preview option
- Base Resume vs Tailored Resume toggle (with target job title + job description fields)
- AI Auto-fill — **upload a .pdf, .docx, or .txt resume file**, or paste old resume/LinkedIn text, and the form fills itself in
- Custom Links section (portfolio, Behance, certificate verification links, etc.)
- Structured Certifications (name, issuer, date, verification link)
- 16 selectable resume templates with category filters, search, ATS score badges, and **real sample-data previews**
  - 🟢 ATS-Safe (12): Modern ATS, Tech ATS, Minimal Pro, Executive ATS, Compact ATS, Elegant ATS, Data/Analyst ATS, Fresher/Student ATS, ATS Compact, Classic, Corporate, Minimal
  - 🎨 Visual: Modern Sidebar, Teal Two-Column, Creative Gradient, Executive Gold
- Premium dark/light theme, animated landing page, dashboard, and builder design controls (template, accent color, font, preview zoom)
- Real, crisp, selectable-text PDF download — built directly with vector text (no screenshot/rasterization), with automatic text wrapping so nothing runs off the page
- Word (.doc) download as a second export option
- Sticky Save/Download bar at the top of the Builder and Templates pages — no scrolling needed
- Toast confirmation (top-left) when your resume saves
- Deep AI resume analysis, graded strictly — ATS parse score, keyword match against a real pasted job description, formatting warnings, and rewritten bullet-point examples, shown with animated colorful score rings (calls Groq, free — see below)
- AI chat widget — starts as a small icon, expands on click, and auto-minimizes 5 seconds after you click elsewhere to keep working

## Folder structure
```
resume-ai-builder/
  backend/     <- Node.js server, database, AI calls, auth
  frontend/    <- plain HTML/CSS/JS pages you already know
    index.html      Home
    signup.html      Create account
    login.html      Log in
    builder.html      Fill in your resume details (main page)
    templates.html    Pick a resume design
    preview.html      See the final resume + download PDF
    analyze.html      Paste any resume text, get AI feedback
    profile.html      Edit your name / password
```

---

## STEP 1 — Install Node.js
Download and install from https://nodejs.org (choose the LTS version).
Check it worked by running in a terminal:
```
node -v
npm -v
```

## STEP 2 — Create a free MongoDB database
1. Go to https://www.mongodb.com/cloud/atlas and make a free account.
2. Create a free "Cluster".
3. Click "Connect" → "Drivers" → copy the connection string. It looks like:
   `mongodb+srv://username:<password>@cluster0.xxxx.mongodb.net/`
4. Replace `<password>` with your actual database password.
   👉 **This is YOUR job** — paste this into `.env` in the next step.

## STEP 3 — Get a free Groq API key (no credit card needed)
1. Go to https://console.groq.com/keys
2. Sign up (free), click "Create API Key", copy it.
   👉 **This is YOUR job** — paste this into `.env` too.
   Groq is free to use and does not require adding a payment method.

## STEP 4 — Set up your environment file
In `backend/`, there is a file called `.env.example`. This is a TEMPLATE.

**What you must do:**
1. Make a copy of `.env.example` and rename the copy to exactly `.env`
2. Open `.env` and fill in your own values:
   ```
   MONGO_URI=<paste your MongoDB connection string here>
   JWT_SECRET=<make up any long random text>
   GROQ_API_KEY=<paste your Groq key here>
   PORT=5000
   ```
That's it — this is the ONLY file with secret values you must edit.

## STEP 5 — Install backend dependencies and run it
Open a terminal inside the `backend` folder:
```
cd backend
npm install
npm run dev
```
If everything is correct, you'll see:
```
✅ MongoDB connected
🚀 Server running — open http://localhost:5000 in your browser
```
If you see an error instead, it will tell you exactly what's wrong — most often:
- `MONGO_URI is missing` → you forgot to rename `.env.example` to `.env`, or forgot to fill it in
- `MongoDB connection error` → wrong password in your connection string, or your IP isn't whitelisted in MongoDB Atlas

**This version no longer has a silent fallback that pretends to work without a real database** — if you see an error, that's it telling you the truth so you can fix it, rather than quietly losing your data later.

## STEP 6 — Open the app
This one server now handles both the frontend and backend together — you do NOT need Live Server or any other tool.

Just open your browser and go to:
```
http://localhost:5000
```

**Important:** keep the terminal running `npm run dev` open while you use the site.

## STEP 7 — Test it
1. Go to Sign Up → create an account
2. Pick a template → land on the **Builder** page → fill in personal details, pick a job category, add education/experience/projects, add skills → click **Save**
3. Click **Download** in the side panel → choose PDF or Word → check your downloads folder
4. Click **Analyze** → paste any resume text → click **Analyze Resume** → see AI feedback
5. Click **Profile** → fill in your master profile fields, update your name or password, see your saved resumes listed
6. Try the chat bubble in the bottom-right corner → click it to expand → ask it a question

---

## What YOU need to edit (full checklist)
| File | What to change | When |
|---|---|---|
| `backend/.env` (copy of `.env.example`) | Your MongoDB URI, JWT secret, Groq key | Before first run |

Everything else is done — you do not need to touch any other file to get this working. Since the backend now serves the frontend too, there's nothing to change when you deploy either — one deployment covers both.

## STEP 8 — Deploying online (later, once it works locally)
Since one server now handles both frontend and backend, you only need ONE deployment:
- Deploy the whole `backend` folder (which also serves `frontend`) to [Render](https://render.com) or [Railway](https://railway.app) (both have free tiers)
- Set your `MONGO_URI`, `JWT_SECRET`, and `GROQ_API_KEY` as environment variables in your hosting dashboard (same values as your local `.env`)
- Visit your deployed URL — everything works exactly like it does locally, no separate frontend hosting needed

## If something breaks
Copy the exact error message from your terminal or browser console and ask me —
I can tell you exactly which line to fix.


## 2026 improvement pass

- AI models migrated from retired Groq Llama models to `openai/gpt-oss-120b` (ATS analysis + auto-fill) and `openai/gpt-oss-20b` (chatbot), with timeouts, JSON mode, rate limiting, and deterministic local fallbacks so ATS/chat/extract still return useful results if the AI service is unavailable.
- Chatbot works for guests and logged-in users, with quick suggestions, typing indicator, short conversation history, and retry.
- ATS analyzer shows a verdict, matched + missing keywords, score breakdown, sample/clear actions, and copyable suggestions.
- Builder has a completion progress bar, autosave after the first save, sample-data loading, and download validation.
- Security/robustness: escaped user/AI content, safe links, auth/resume input validation, resume field allowlisting, JSON API 404s, security headers, and `GET /api/health`.
- Responsive/accessible UI polish: viewport support, focus states, loading states, mobile layouts, and reduced-motion support.

Environment variables (Vercel or `backend/.env` locally, never commit `.env`): `MONGO_URI`, `JWT_SECRET`, `GROQ_API_KEY`. Optional: `GROQ_MODEL`, `GROQ_CHAT_MODEL`. MongoDB Atlas Network Access must allow Vercel (`0.0.0.0/0`) for serverless deployments.
