# java/journey: learning tracker

React + Vite app to track your Java backend roadmap, practice MCQs with Groq, and log study time.

## Run
```bash
npm install      # first time only
npm run dev      # opens http://localhost:5180
```

## Groq key
The app calls Groq through `/api/groq`, a small server function that adds the key on the server,
so the key is never in the repo or the browser.

- **Local:** `cp .env.example .env` and set `GROQ_API_KEY=...` (get one at https://console.groq.com/keys).
  `.env` is git-ignored. Never commit it.
- **Vercel:** Project → Settings → Environment Variables → add `GROQ_API_KEY`, then redeploy.
- Optional: paste a personal key in **Settings** to call Groq directly from your browser instead.

## Deploy (GitHub + Vercel)
1. Push this folder to a GitHub repo.
2. On vercel.com → **Add New → Project** → import the repo. Vercel detects Vite automatically
   (build `npm run build`, output `dist`). `api/groq.js` is deployed as a serverless function.
3. Add `GROQ_API_KEY` in the project's Environment Variables, then deploy.
Every push to `main` redeploys.

Note: anyone who has your site URL can use quizzes and project generation, which spend your Groq quota.

## Sections
| Page | What it does |
|---|---|
| My Track | Today vs goal, streak, 14-day chart, overall ring, up next, gaps |
| Study Log | Timer sessions + manual logging, weekly chart, session history |
| Analytics | Heatmap, weekly hours, burn-up, time per module, phase radial, skill radar, weekday & time-of-day, MCQ charts |
| Topics & Roadmap | All modules in order (grid / timeline); click one for its page |
| Module page | Subtopic checklist, prerequisites, Groq project generator, tasks |
| MCQ Practice | Groq-generated quizzes by module, subtopic, difficulty; review mistakes |
| Prerequisites | Current gaps, ready-to-start modules, added topics, full map |
| Tasks | Project build steps + your own to-dos, completion charts |
| Settings | Groq key/model, daily goal, export/import/reset |

Edit `src/data/curriculum.js` to change modules, subtopics, prerequisites or projects.
