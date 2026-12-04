# CareerOS — Personal Multi-Agent AI Career Companion

CareerOS is an end-to-end personal AI career companion designed for students in India—especially **Class 10 students** deciding streams and careers, plus a dedicated **College Student** mode for internships, skills, and placements. It opens directly with **zero login** and remembers one student's entire journey across sessions.

> **Disclaimer:** AI guidance supports—and does not replace—parents, teachers, and school counsellors. Career paths and salary ranges are indicative.

---

## 1. Chosen Vertical & Target Persona

CareerOS targets **students in India transitioning after Class 10** as its primary vertical, with a built-in **College Student** mode for internships, projects, and placements:

- **Primary Persona (Class 10 Student)**: 15–16-year-old students deciding between Indian senior-secondary streams (**MPC**, **BiPC**, **MEC**, **CEC**, **Diploma**) and entrance tracks (**JEE**, **NEET**, **CUET UG**, **EAMCET**, **IISER IAT**, **UCEED**), often overwhelmed by generic blogs or expensive counselling upsells.
- **Showcase Persona (Judge Mode)**: _Ananya_, a Class 10 student in Hyderabad balancing Biology + Python coding, loaded with 10 Discovery Q&As, 4/9 roadmap milestones (`44%`), a scored Python quiz (`5/5`), a Week 2 adapted plan, and an INSPIRE Awards — MANAK opportunity.
- **Secondary Mode (College Student)**: Tailors prompts, skill-gap tracks, projects, and opportunities toward college internships, GitHub portfolios, and entry-level placements.

## 2. The Problem & Solution

After Class 10 (and during college) in India, students ask:

> _"I don't know what career to choose, what to study, which skills to learn, which projects to build, which hackathons to join, where to find internships, or how to get my first job."_

**CareerOS** solves this as a single, stateful companion powered by **1 Orchestrator Agent** and **5 Specialist Gemini Agents**. Every request carries the full student profile (stage, language, interests, strengths, chosen path, skill levels, quiz scores, completed milestones, saved opportunities, and weekly progress) so guidance stays continuous across stages.

## 3. Approach and Decision Logic

- **Orchestrator + Specialist Agents (`server/src/agents/`)**: `orchestratorAgent` routes chat intents and coordinates weekly check-ins, while 5 specialist modules handle Discovery (`discoverAgent`), Timeline Roadmaps (`roadmapAgent`), Skill/Quiz/Project learning (`learnAgent`), Grounded Opportunities (`opportunityAgent`), and Resume/Mock Interviews (`identityAgent`).
- **Deterministic Progress & Next Best Step (`server/src/utils/careerLogic.js`)**:
  - `computeNextBestStep(profile)` chooses one priority action sequentially across stages: `discover` (no `chosenPath`) → `roadmap` (0 completed milestones) → `learn` (0 recorded `quizScores`) → `opportunities` (0 `savedOpportunities`) → `identity` (no resume review or mock interview) → `dashboard` (ongoing weekly progression).
  - `computeRoadmapProgress(roadmap, completedMilestones)` deduplicates and counts valid completed milestone IDs across `shortTerm`, `midTerm`, and `longTerm` horizons to drive the SVG progress ring.
  - `buildAdaptedWeeklyPlan(profile, checkInNote)` increments `weekNumber` on check-ins and personalizes tasks and localized themes (`English`, `Hindi`, `Telugu`).
- **Human-in-Control & Transparency**: Every stage card offers expandable **"Why this?"** reasoning, and weekly proposals require explicit **Approve / Edit / Skip** student confirmation before updating tasks.
- **Resilience (`server/src/config/gemini.js`)**: AI calls retry once after `400 ms` on transient failure and fall back to structured schema-valid datasets so no UI screen breaks offline or under quota errors.

## 4. Assumptions

- **Single-User Session Model**: Opens without login; student state is stored in browser `localStorage` under a `crypto.randomUUID()` ID and debounced-synced to `server/data/profiles.json` for local/single-instance persistence.
- **Language Coverage**: `client/src/utils/i18n.js` translates key UI chrome, onboarding prompts, and localized weekly themes into **English**, **Hindi**, and **Telugu**, while offline fallback datasets default to English and Web Speech API voice input depends on browser support (Chrome/Edge).
- **API Key & Fallback Mode**: Live Gemini responses and Google Search opportunity grounding require a server-side `GEMINI_API_KEY`; without it, CareerOS runs end-to-end using deterministic fallbacks and `server/data/sampleOpportunities.json`.
- **Notifications**: `POST /api/notify` dispatches reminder payloads only when given a valid `http:` or `https:` `webhookUrl` (for example, an n8n webhook) and a valid deadline date.

---

## 5. Multi-Agent Architecture

```mermaid
flowchart TD
    U[Student UI: React + Vite + Tailwind<br/>Voice Web Speech API + Streaming Chat] -->|Full Student Profile + Request| API[Node.js + Express Proxy<br/>Rate Limit + Retry/Fallback + /api/notify]
    API --> ORCH[Orchestrator Agent: AI Career Agent<br/>SSE Streaming + Intent Router]

    ORCH -->|Interests & Streams| DISC[Discover Agent<br/>10 Adaptive Qs + 3 Career Paths]
    ORCH -->|Timeline & Exams| ROAD[Roadmap Agent<br/>1m / 6m / 2-3y Milestones + Alternatives]
    ORCH -->|Skills & Projects| LEARN[Learn Agent<br/>Skill-Gap Chart + 7-Day Plan + 5-Q Quiz + Projects]
    ORCH -->|Deadlines & Grants| OPP[Opportunity Agent<br/>Google Search Grounding + Calendar + n8n]
    ORCH -->|Resume & Prep| ID[Identity Agent<br/>Multimodal PDF/Image Review + Mock Interview]

    DISC & ROAD & LEARN & OPP & ID --> GEM[Gemini API: gemini-4-hydrogen<br/>@google/genai Interactions API + Structured JSON]
    API --> MEM[(Profile Memory<br/>localStorage + server/data/profiles.json)]
```

---

## 6. Key Features (End-to-End)

1. **Multilingual & Voice-First Discovery (Stage 1)**:
   - English, Hindi (`हिन्दी`), and Telugu (`తెలుగు`) across AI outputs and UI.
   - Mode toggle: **Class 10 (After 10th)** vs **College Student**.
   - 10 adaptive questions one at a time with **Web Speech API voice answers** alongside typing.
   - Outputs 3 India-relevant career paths with match %, salary range (INR LPA), future scope, emerging career twist, and stream/exam guidance (MPC, BiPC, MEC, CEC, Diploma, JEE, NEET, CUET, EAMCET, IISER IAT, UCEED).
2. **Interactive Career Roadmap (Stage 2)**:
   - Short-term (1 month), mid-term (6 months), and long-term (2–3 years) tickable milestones driving a live SVG progress ring.
   - Free/low-cost certifications (NPTEL, SWAYAM, CS50, freeCodeCamp) and 2 alternative pathways.
3. **AI Career Agent with Memory & Human-in-Control (Stage 3)**:
   - Always-visible streaming side chat showing which specialist agent handled the request (`"Roadmap Agent is working..."`).
   - Persistent memory (`localStorage` + backend `profiles.json`).
   - Dashboard **6-Stage Journey Tracker**, **Next Best Step** card, **Weekly Action Plan** (Learning / Project / Opportunity checkboxes), **Weekly Check-in** that adapts next week's plan, **Approve / Edit / Skip** human-in-control cards, and expandable **"Why this?"** reasoning everywhere.
4. **Learn + Build Lab (Stage 4)**:
   - Current-vs-target Skill-Gap chart, 7-day learning plan with free Indian resources, and a 5-question AI quiz per skill that updates skill levels.
   - 3 level-matched project ideas with step plans, tech stacks, and downloadable GitHub `README.md` outlines.
5. **Grounded Opportunities, Calendar & n8n Webhook (Stage 5)**:
   - Opportunity Agent uses **Gemini Google Search grounding** (`tools: [{ type: 'google_search' }]`) with a labelled sample JSON dataset fallback.
   - Live countdowns, source links, one-click **Add to Google Calendar**, and `POST /api/notify` webhook endpoint for n8n reminders.
6. **Professional Identity Studio (Stage 6)**:
   - Multimodal PDF/image/text resume upload reviewed by Gemini (strengths, gaps, path-tailored upgrades) + 5-question scored mock interview.
7. **Judge Mode & Reliability (Stage 7)**:
   - **JUDGE MODE** loads _Ananya (Class 10, Biology + Coding)_ with full pre-populated journey data for a 2-minute walkthrough.
   - Automatic retry-once + schema-valid cached fallback so the demo never breaks, plus light/dark mode and Express rate limiting.

---

## 7. How Gemini & Grounding Are Used

- **SDK & Model**: `@google/genai` (`>= 3.5.0`) calling `gemini-4-hydrogen` via `ai.interactions.create(...)` from the Express backend (`GEMINI_API_KEY` never leaves the server).
- **Structured Output**: Every non-chat specialist agent enforces strict JSON schemas via `response_format: { type: 'text', mime_type: 'application/json', schema }`.
- **Streaming Chat**: `stream: true` emits incremental `step.delta` SSE events through `/api/agents/chat/stream`.
- **Google Search Grounding**: `Opportunity Agent` passes `tools: [{ type: 'google_search' }]` to retrieve live Indian hackathons, scholarships, and internships, falling back cleanly to `server/data/sampleOpportunities.json` when offline.
- **Multimodal Understanding**: `Identity Agent` sends uploaded PDFs (`type: 'document'`) and images (`type: 'image'`) directly as base64 multimodal blocks to Gemini.

---

## 8. Feature Mapping to the 8 CareerOS Blocks

| CareerOS Block                      | Implemented Features                                                                                                              |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **1. Student Profile & Memory**     | Stage/Language selector, `localStorage` + `server/data/profiles.json`, Judge Mode (`Ananya`), 6-Stage Journey Tracker             |
| **2. Multi-Agent Orchestrator**     | Always-visible AI Career Agent side panel, specialist intent router, visible active-agent banner, SSE streaming                   |
| **3. Discovery & Stream Advisor**   | 10 adaptive Qs, Web Speech API voice input, 3 career matches, India salaries, MPC/BiPC/MEC/CEC/Diploma & exam guidance            |
| **4. Dynamic Roadmap Engine**       | 1-month / 6-month / 2–3-year tickable milestones, live SVG progress ring, certifications, 2 alternative pathways                  |
| **5. Adaptive Learn & Build Lab**   | Skill-gap bar chart, 5-question skill quizzes that update levels, 7-day free plans, 3 projects + GitHub `README.md` generator     |
| **6. Grounded Opportunity Radar**   | Google Search grounded opportunities, countdown badges, source URLs, Google Calendar links, `/api/notify` n8n webhook             |
| **7. Professional Identity Studio** | Multimodal PDF/image/text resume review (strengths/gaps/upgrades) + 5-question scored mock interview                              |
| **8. Human-in-Control & Safety**    | **Approve / Edit / Skip** cards, expandable **"Why this?"** on every item, retry + fallback resilience, rate limiting, disclaimer |

---

## 9. Tech Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS v4, Lucide Icons, Browser Web Speech API
- **Backend**: Node.js 22+, Express 4, `@google/genai`, Helmet, Zod, Multer 2, Express Rate Limit
- **Code Quality & Testing**: ESLint 9, Prettier, Vitest 5, Supertest, React Testing Library, `vitest-axe`
- **Deployment**: Docker + Google Cloud Run (serves API + built Vite SPA on `PORT`)

---

## 10. Security

Implemented controls (also documented in [SECURITY.md](./SECURITY.md)):

- **Server-Only Secrets**: `GEMINI_API_KEY` is read exclusively in `server/src/config/gemini.js`; `.env` files are gitignored and never exposed to `client/`.
- **HTTP Headers & Origin Allowlist (`server/src/index.js`)**: `helmet` applies CSP (`'self'` script/connect directives), `X-Content-Type-Options: nosniff`, `X-Frame-Options`, and `Referrer-Policy`; `cors` restricts browser origins to `ALLOWED_ORIGINS`, local dev/Cloud Run origins, and Vercel app domains (`403 CORS_FORBIDDEN` otherwise).
- **Schema, Path & Upload Validation (`server/src/utils/schemas.js`)**: Every `POST` and `PUT` route validates input with `zod`; profile IDs must match `^[a-zA-Z0-9_-]+$` (`1–64` chars, generated with `crypto.randomUUID()`) to prevent path traversal; JSON bodies are capped at `1mb`. Resume uploads (`multer.memoryStorage()`) enforce a `5 MB` limit (`413`) and allow only PDF, PNG, JPEG, WebP, and plain text (`400`).
- **Rate Limiting & Error Handling (`server/src/middleware/errorHandler.js`)**: Enforces `120` req/min globally on `/api` and `35` req/min on AI specialist routes (`429 RATE_LIMIT_EXCEEDED`), with one centralized error handler returning `{ error, code }` JSON across routes.

---

## 11. Accessibility

- **Dynamic Document Language & Focus Flow (`client/src/App.jsx`)**: Switching between English, Hindi, and Telugu updates `<html lang>` (`en`, `hi`, `te`); a `"Skip to main content"` link jumps to `#main-content`; changing views moves keyboard focus to the current main `<h1>`.
- **Keyboard, Contrast & Motion (`client/src/index.css`)**: Enforces visible `:focus-visible` outlines (`2px solid #4f46e5`), WCAG AA text contrast in light and dark modes, native form labels (`Language`, `Stage`, inputs), `aria-live="polite"` regions on agent status, progress updates, and streaming chat, plus `@media (prefers-reduced-motion: reduce)` support.
- **Automated Checks**: Verified with `vitest-axe` (`tests/a11y.test.jsx`) across landing, discovery, dashboard, roadmap, and shell screens.

---

## 12. Project Structure

```text
├── .github/workflows/ci.yml      # GitHub Actions: ESLint, Vitest, Vite build
├── client/                       # React 19 + Vite 6 + Tailwind v4 SPA
│   ├── src/
│   │   ├── App.jsx               # Main workspace state, skip link, heading focus & lang sync
│   │   ├── data/                 # Judge Mode demo profile & pre-populated roadmap
│   │   ├── utils/                # API fetch/SSE client & EN/HI/TE i18n strings
│   │   └── components/           # Stage views + modular subcomponents (chat, dashboard,
│   │                             # discover, identity, learn, opportunities, roadmap)
├── server/                       # Node.js + Express 4 backend
│   ├── data/sampleOpportunities.json
│   └── src/
│       ├── index.js              # Helmet, CORS allowlist, rate limiters, SPA static serve
│       ├── config/               # Centralized limits (constants.js) & Gemini client (gemini.js)
│       ├── agents/               # Orchestrator + 5 specialist agents
│       ├── data/                 # Offline fallback datasets & adaptive Q&A bank
│       ├── middleware/           # AppError, asyncHandler & consistent errorHandler
│       ├── routes/               # Modular agent, profile & notify Express routers
│       ├── storage/              # Local JSON profile persistence (profileStore.js)
│       └── utils/                # Pure decision logic (careerLogic.js) & Zod schemas (schemas.js)
├── tests/                        # Vitest unit, API, security, RTL & vitest-axe suites
├── Dockerfile                    # Cloud Run container (API + built client)
├── SECURITY.md                   # Security control inventory
└── vitest.config.mjs             # Test & V8 coverage configuration
```

---

## 13. Local Setup

```bash
# 1. Install all dependencies (root, server, client)
npm run install:all

# 2. Configure environment variables (optional for fallback mode; required for live Gemini)
cp .env.example .env
# Edit .env and set GEMINI_API_KEY=your_key_here

# 3. Run both Express API (5001) and Vite frontend (5173)
npm run dev
```

Open `http://localhost:5173`. Click **JUDGE MODE** in the top bar for an instant 2-minute walkthrough!

---

## 14. Testing

CareerOS includes **42 automated tests across 5 files** (unit logic, mocked Express API routes, security validation/limits, React Testing Library component interactions, and `vitest-axe` accessibility scans), enforced in CI (`.github/workflows/ci.yml`) alongside `npm run lint` and `npm run build`:

```bash
# Lint & format check
npm run lint

# Run all 42 tests
npm test

# Run tests with V8 coverage report
npm run test:coverage
```

What is covered:

- **Unit tests (`tests/careerLogic.test.js` — 17 tests)**: `computeNextBestStep` across all 6 stages, `computeRoadmapProgress` rounding/deduplication/bounds, `buildAdaptedWeeklyPlan` check-in progression & EN/HI/TE localization, and input/URL/profile-ID validation.
- **Agent API route tests (`tests/apiAgents.test.js` — 9 tests)**: Exercises `/api/health`, `/api/agents/discover/*`, `/api/agents/roadmap`, `/api/agents/weekly-plan`, `/api/agents/chat/stream` (SSE), `/api/agents/learn/quiz`, `/api/agents/opportunities` (Google Search grounding + source URLs), `/api/notify`, and `/api/agents/identity/*` with Gemini mocked (including transient retry and double-failure fallback).
- **Security & API guard tests (`tests/apiSecurity.test.js` — 6 tests)**: Verifies Helmet headers and CORS allowlist (`403` for disallowed origin), `400` Zod validation errors across routes, `/api/profile/:id` round-trip in an isolated temp file + path-traversal rejection, `400`/`413` rejections on invalid/oversized resume uploads, and `429` rate limiting after 35 AI requests/minute.
- **Frontend UI tests (`tests/frontend.test.jsx` — 5 tests)**: Tests the `DashboardStage` Next Best Step card (CTA navigation, expandable `Why this?`, empty-path CTA), `ProgressRing` & `RoadmapStage` milestone toggling (`4/9` → `44%`), and `App` language switcher (`English` → `Hindi` → `Telugu` updating `<html lang>` and copy).
- **Accessibility tests (`tests/a11y.test.jsx` — 5 tests)**: Runs `vitest-axe` with zero violations on `LandingView`, `DiscoverStage`, `DashboardStage`, `RoadmapStage`, and the full `App` shell.

### Observed Coverage (`npm run test:coverage`)

- **All `server/src/` files**: `62.36%` Statements · `41.95%` Branches · `59.40%` Functions · `62.79%` Lines
- **`utils/schemas.js`**: `95.45%` Statements · `66.66%` Functions · `95.45%` Lines
- **`utils/careerLogic.js`**: `84.88%` Statements · `91.66%` Functions · `84.52%` Lines
- **`middleware/errorHandler.js`**: `90.00%` Statements · `100%` Functions · `90.00%` Lines
- **`routes/`**: `83.16%` Statements · `80.95%` Functions · `83.00%` Lines (`profileRoutes.js` & `api.js`: `100%`)
- **`storage/profileStore.js`**: `80.00%` Statements · `100%` Functions · `82.75%` Lines

---

## 15. Google Cloud Run Deployment (Unauthenticated)

```bash
# Build & deploy directly from source using the included Dockerfile
gcloud run deploy careeros \
  --source . \
  --platform managed \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY=your_gemini_api_key_here
```

Cloud Run injects `PORT=8080`, and `server/src/index.js` automatically serves both `/api/*` and the production React bundle (`client/dist`).

---

## 16. Future Scope

- **Real-time Voice AI**: Full-duplex conversational career mentor in regional Indian languages using the Gemini Live API.
- **WhatsApp Reminders via n8n**: Scheduled deadline nudges and weekly check-ins pushed straight to WhatsApp via `/api/notify`.
- **Parent / Teacher / Counsellor View**: Shareable read-only progress summary so families can discuss Class 11–12 stream choices together.
- **Live Job & Scholarship APIs**: Direct integration with NCS (National Career Service), AICTE Internship Portal, and Unstop feeds.
