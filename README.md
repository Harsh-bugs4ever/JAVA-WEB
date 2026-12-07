# Java Journey: learning tracker

React + Vite app to track your Java backend roadmap, practice MCQs with Groq, and log study time.

## Run
```bash
npm install      # first time only
npm run dev      # opens http://localhost:5180
```

## Groq
Settings → paste your key from https://console.groq.com/keys → **Test connection**.
The key is stored only in your browser (localStorage) and sent only to api.groq.com.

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
