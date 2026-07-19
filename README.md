<div align="center">

# Tawzeef AI — توظيف

**Don't just send your CV. Know it will land.**

Bilingual (Arabic/English) AI career coach built for the Saudi job market.
Match your CV against any real job ad, get an honest ATS-style score,
tailored rewrites, a skill roadmap — then practice the interview by voice.

`React` · `Node.js / Express` · `Claude API` · `Web Speech API` · `Capacitor (Android)`

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.21445883.svg)](https://doi.org/10.5281/zenodo.21445883)
[![Node](https://img.shields.io/badge/Node.js-%E2%89%A518-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Made for](https://img.shields.io/badge/Made%20for-Saudi%20job%20market%20%F0%9F%87%B8%F0%9F%87%A6-14683a)](#why-this-exists)

</div>

---

## Why this exists

Saudi job seekers apply into ATS filters with bilingual CVs and rarely get
feedback — and almost never get interview practice. CV builders format your
past; **Tawzeef prepares your next move, one specific job at a time.** It's
built around the realities of this market: Saudization requirements, SCE
registration, Qiwa/Bayt/LinkedIn job ads, and full Arabic RTL support.

## Features

- **Job-specific match score** — paste a real job ad, get an honest ATS-style
  score (0–100) with strengths, gaps, and the exact missing keywords
- **CV rewrites** — your weakest bullets rewritten against that job, with the
  reasoning shown
- **Skill roadmap** — concrete actions and timeframes to close each gap
- **One-click improved CV (agentic)** — after the analysis, Tawzeef acts on its
  own findings: it takes the gaps, rewrites, and missing keywords and
  regenerates your *entire CV* tailored to that job — using only your real
  experience, never invented facts — ready to download (`.md`), copy, or print
- **Demo mode** — "Try with an example" loads a realistic sample CV + Saudi
  job ad (in either language) for an instant walkthrough
- **PDF report export** — save the full analysis report as a PDF in one click
- **Start over** — reset the CV, job ad, and report to a clean slate
- **AI mock interview with voice** — 5 questions generated from *your* CV and
  *that* job; answer out loud (Arabic `ar-SA` or English), get scored feedback
  on content and delivery, plus a model answer and a final session report
- **Fully bilingual** — one tap flips the entire product, UI and AI output,
  between English and RTL Arabic
- **Web + mobile** — one codebase; installable Android app via Capacitor

## Screenshots

<!-- TODO after deploy: add screenshots
![Landing](docs/landing.png)
![Match report](docs/report.png)
![Voice interview](docs/interview.png)
![Arabic RTL](docs/arabic.png)
-->

## Architecture

```
┌─────────────────────────┐        ┌──────────────────────────┐
│  React client (Vite)    │  REST  │  Node / Express API      │
│  mobile-first · RTL     │ ─────▶ │  /api/cv/extract (PDF)   │
│  Web Speech API (voice) │        │  /api/analyze            │
│  Capacitor → Android    │        │  /api/interview/*        │
└─────────────────────────┘        └───────────┬──────────────┘
                                               │ structured-JSON prompts
                                       ┌───────▼────────┐
                                       │   Claude API    │
                                       │ (Sonnet, AR/EN) │
                                       └────────────────┘
```

The client owns zero AI logic; the API owns zero UI. All Claude calls live in
one service module with strict-JSON prompts, so the same backend serves the
web app and the Android app identically.

## Project structure

```
tawzeef-ai/
├── server/   Node + Express API (Claude calls, PDF extraction)
└── client/   React (Vite) — mobile-first, RTL-ready, Capacitor-ready
```

## Run it locally

**1. Server**
```bash
cd server
npm install
cp .env.example .env     # put your ANTHROPIC_API_KEY in .env
npm run dev              # http://localhost:3001
```

**2. Client** (second terminal)
```bash
cd client
npm install
npm run dev              # http://localhost:5173 (proxies /api to :3001)
```

Get an API key at https://console.anthropic.com → API Keys (prepaid credits required).

## API

| Endpoint | Body | Returns |
|---|---|---|
| `POST /api/cv/extract` | multipart `file` (PDF) | `{ text }` |
| `POST /api/analyze` | `{ cvText, jobDescription, language }` | score, strengths, gaps, keywords, rewrites, roadmap |
| `POST /api/cv/improve` | `{ cvText, jobDescription, analysis, language }` | `{ improvedCv }` — full CV rewritten for the job (Markdown) |
| `POST /api/interview/questions` | `{ cvText, jobDescription, language }` | 5 tailored questions |
| `POST /api/interview/feedback` | `{ question, answer, jobDescription, language }` | scored feedback + model answer |

`language` is `"en"` or `"ar"` — AI output follows the UI language.

## Voice input

The mock interview uses the browser's Web Speech API (`ar-SA` / `en-US`).
Works in Chrome and Edge; other browsers fall back to typed answers.

## Deploy

- **Server** → Railway or Render: set `ANTHROPIC_API_KEY`, start command `npm start`
- **Client** → Firebase Hosting / Vercel / Netlify: build `npm run build`,
  output `dist`, env `VITE_API_BASE=https://<your-server-url>`

## Android app (Capacitor)

Deploy the server first (a phone can't reach `localhost`), then:

```bash
cd client
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Tawzeef AI" com.tawzeef.app --web-dir=dist
echo "VITE_API_BASE=https://your-deployed-api.example.com" > .env.production
npm run build && npx cap add android && npx cap sync
npx cap open android   # build the APK in Android Studio
```

## Roadmap

- Interview session history and progress tracking over time
- Recruiter dashboard: pre-screened, interview-ready candidates
- Adapting the requirement-extraction engine to B2B tender/RFP matching
- iOS build

## License

Released under the [MIT License](LICENSE) — free to use, modify, and
distribute with attribution.

## Citation

If you use or build on this work, please cite it via the Zenodo archive:

```bibtex
@software{rehman_2026_tawzeef,
  author    = {Rehman, Awais Ur},
  title     = {Tawzeef AI — توظيف: Bilingual agentic AI career coach
               for the Saudi job market},
  year      = {2026},
  publisher = {Zenodo},
  version   = {v1.0.0},
  doi       = {10.5281/zenodo.21445884},
  url       = {https://doi.org/10.5281/zenodo.21445884}
}
```

A machine-readable [`CITATION.cff`](CITATION.cff) is included — GitHub shows a
"Cite this repository" button automatically.

## Acknowledgments

- Built during the **Kanz AI Hackathon 2026** (5-day agentic AI program)
- AI analysis powered by **Anthropic's Claude API**
- Voice input via the browser **Web Speech API**

## Author

**Awais Ur Rehman** — Full Stack Software Developer (Angular · React · .NET · Node)
Registered Software Specialist, Saudi Council of Engineers.

[LinkedIn](https://linkedin.com/in/awais-rehman-91b108138) · [awaisrehman.com](https://awaisrehman.com)

---

*Built for the Kanz AI Hackathon, 2026.*
