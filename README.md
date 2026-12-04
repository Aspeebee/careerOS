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
- **Deterministic Progress & Next Best Step (`server/src/utils/careerLogic.js`, `validators.js`)**:
  - `computeNextBestStep(profile)` chooses one priority action sequentially across stages: `discover` (no `chosenPath`) → `roadmap` (0 completed milestones) → `learn` (0 recorded `quizScores`) → `opportunities` (0 `savedOpportunities`) → `identity` (no resume review or mock interview) → `dashboard` (ongoing weekly progression).
  - `computeRoadmapProgress(roadmap, completedMilestones)` deduplicates and counts valid completed milestone IDs across `shortTerm`, `midTerm`, and `longTerm` horizons to drive the SVG progress ring.
  - `adaptWeeklyPlan(profile, checkInNote)` increments `weekNumber` on check-ins and personalizes tasks (including active deadlines from `getUpcomingApplicationReminders`) and localized themes (`English`, `Hindi`, `Telugu`), backed by `buildTrackerSuggestions`.
- **Human-in-Control & Transparency**: Every stage card offers expandable **"Why this?"** reasoning, and weekly proposals require explicit **Approve / Edit / Skip** student confirmation before updating tasks.
- **Resilience & Efficiency (`server/src/config/gemini.js`, `server/src/utils/agentCache.js`)**: Every Gemini request is guarded by a `12 s` `AbortController` timeout (`GEMINI_TIMEOUT_MS`); timeouts never retry, while non-timeout transient failures retry once after `400 ms` before serving deterministic schema-valid fallbacks. Identical live text-prompt agent responses are cached in a bounded in-memory TTL store (`5 min`, up to `100` entries).

## 4. Assumptions

- **Single-User Session Model**: Opens without login; student state is stored in browser `localStorage` under a `crypto.randomUUID()` ID and debounced-synced to `server/data/profiles.json` for local/single-instance persistence.
- **Language Coverage**: `client/src/utils/i18n.js` translates key UI chrome, onboarding prompts, and localized weekly themes into **English**, **Hindi**, and **Telugu**, while offline fallback datasets default to English and Web Speech API voice input depends on browser support (Chrome/Edge).
- **API Key & Fallback Mode**: Live Gemini responses and Google Search opportunity grounding require a server-side `GEMINI_API_KEY`; without it, CareerOS runs end-to-end using deterministic fallbacks and `server/data/sampleOpportunities.json`.
- **Notifications (`POST /api/notify`)**: Formats a `careeros.opportunity.reminder` JSON payload and forwards it via HTTP `POST` **only** if you supply an active external `http://`/`https://` `webhookUrl` (for example, an n8n workflow). Without your own external n8n workflow, `/api/notify` logs and returns `queued_locally` and **does not** deliver WhatsApp, SMS, or Email messages directly.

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

## 7. How It Works (Gemini, Grounding & Performance)

- **SDK & Configurable Models**: `@google/genai` (`>= 3.5.0`) calls the Interactions API (`ai.interactions.create(...)`) from the Express backend (`GEMINI_API_KEY` never leaves the server). Default configured models are `gemini-4-hydrogen` (`GEMINI_MODEL`) for discovery, roadmaps, and resume/interview analysis, and `gemini-3.6-flash` (`GEMINI_FLASH_MODEL`) for low-latency quizzes, weekly plans, and SSE chat — both configurable via environment variables. Automated tests run with the Gemini client mocked and do not hit live Gemini endpoints.
- **Structured Output**: Non-chat specialist agents enforce JSON schemas via `response_format: { type: 'text', mime_type: 'application/json', schema }`, with `12 s` `AbortController` timeouts and non-timeout single retries.
- **Streaming Chat**: `stream: true` emits incremental `step.delta` SSE events through `/api/agents/chat/stream` (bypassing gzip buffering).
- **Google Search Grounding**: Only `Opportunity Agent` passes `tools: [{ type: 'google_search' }]` to retrieve Indian hackathons, scholarships, and internships, falling back cleanly to `server/data/sampleOpportunities.json` when offline.
- **Multimodal Understanding**: `Identity Agent` sends uploaded PDFs (`type: 'document'`) and images (`type: 'image'`) as base64 multimodal blocks to Gemini.
- **Client & Server Efficiency**: Express uses `compression` (gzip/brotli), long-lived `Cache-Control: public, max-age=31536000, immutable` for hashed Vite `/assets/*` files, `React.lazy` + `Suspense` route-level splitting for all 7 lazy tabs (`index` bundle `289.36 kB` / `90.31 kB` gzip; lazy stage chunks `11.38–22.00 kB`), and `role="status"` skeleton loaders on AI waits.

---

## 8. Feature Mapping to the 8 Official CareerOS Blocks

| Official CareerOS Block      | Implemented Features in CareerOS                                                                                                                                   |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **1. Discover**              | 10 adaptive discovery Q&As (text + Web Speech API voice), EN/HI/TE localization, Class 10 vs College mode, 3 tailored paths, India salary & stream guidance        |
| **2. Roadmap**               | 1-month / 6-month / 2–3-year tickable milestones driving the live SVG progress ring, free NCERT/NPTEL/CS50 certifications, 2 alternative career pathways           |
| **3. Learn and Upskill**     | Current-vs-target Skill-Gap bar chart, 5-question AI quizzes that automatically level up skills, personalized 7-day free-resource study plans                      |
| **4. Build and Showcase**    | 3 level-matched portfolio build projects with 5-step instructions, tech stacks, expandable/copyable/downloadable GitHub `README.md` outlines                       |
| **5. Opportunities**         | Google Search grounded hackathons/scholarships/workshops with deadline countdowns, source links, Add to Google Calendar, and honest `/api/notify` n8n webhook      |
| **6. Professional Identity** | Multimodal PDF/image/text resume analyzer, generated **LinkedIn Headline & "About" bio**, **profile-derived portfolio checklist**, and 5-Q scored mock interview   |
| **7. Internships and Jobs**  | Dedicated **6. Internships & Jobs** application tracker (`saved`, `applied`, `interview`, `offer`, deadline), Dashboard deadline reminders & agent tips            |
| **8. AI Career Agent**       | Always-visible streaming orchestrator panel with specialist routing (`Discover/Roadmap/Learn/Opportunity/Identity`), persistent profile memory & Approve/Edit/Skip |

---

## 9. Tech Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS v4, Lucide Icons, Browser Web Speech API
- **Backend**: Node.js 22+, Express 4, `@google/genai`, Helmet, Zod, Multer 2, Express Rate Limit
- **Code Quality & Testing**: ESLint 9, Prettier, Vitest 5, Supertest, React Testing Library, `vitest-axe`
- **Deployment**: Docker + Google Cloud Run (serves API + built Vite SPA on `PORT`)

---

## 10. Security & Privacy

Implemented controls (also documented in [SECURITY.md](./SECURITY.md)):

- **Server-Only Secrets & Env Config**: `GEMINI_API_KEY` is read exclusively in `server/src/config/gemini.js`; `.env` files are gitignored and never exposed to `client/`. `GEMINI_MODEL`, `GEMINI_FLASH_MODEL`, `GEMINI_TIMEOUT_MS`, `ALLOWED_ORIGINS`, and `TRUST_PROXY` are configurable via environment variables with safe defaults.
- **Token-Protected Profiles (`server/src/storage/profileStore.js`, `server/src/routes/profileRoutes.js`)**: Creating a profile generates a 32-byte random `editToken` returned once and stored server-side as a SHA-256 hash. Subsequent `GET`, `PUT`, and `DELETE` calls require a matching `X-Profile-Token` header (`401` if missing, `403` if invalid).
- **Student Privacy Notice & Data Deletion (`client/src/App.jsx`)**: CareerOS explains in the UI footer that profile state, quiz scores, and progress live only in the browser (`localStorage`) and a token-protected server session record, and provides a **Delete my data** button that clears `localStorage` and calls `DELETE /api/profile/:id`.
- **HTTP Headers, Proxy & Origin Allowlist (`server/src/index.js`)**: `trust proxy` defaults to `1` for Cloud Run/Vercel proxies; `helmet` applies strict CSP (`'self'` script/connect) and security headers; `cors` restricts browser origins to `ALLOWED_ORIGINS`, local dev/Cloud Run origins, and Vercel app domains (`403 CORS_FORBIDDEN` otherwise).
- **Schema, Path & Upload Validation (`server/src/utils/schemas.js`)**: Every `POST`/`PUT` route validates input with `zod`; profile IDs must match `^[a-zA-Z0-9_-]+$` (`1–64` chars, generated with `crypto.randomUUID()`) to prevent path traversal; JSON bodies are capped at `1mb`. Resume uploads (`multer.memoryStorage()`) enforce a `5 MB` limit (`413`) and allow only PDF, PNG, JPEG, WebP, and plain text (`400`).
- **Rate Limiting & Error Handling (`server/src/middleware/errorHandler.js`)**: Enforces `120` req/min globally on `/api` and `35` req/min on AI specialist routes (`429 RATE_LIMIT_EXCEEDED`), returning consistent `{ error, code }` JSON across all routes.
- **Dependency Audit**: `npm audit`, `npm --prefix server audit`, and `npm --prefix client audit` reported `0 vulnerabilities` when checked on December 4, 2026.

---

## 11. Accessibility

Verified accessibility checklist (tested via `tests/a11y.test.jsx` with `vitest-axe` across every stage view, loading skeleton, error alert, mobile chat dialog, and dark mode):

- [x] **One `<h1>` per view & valid heading hierarchy (`h1` → `h2` → `h3`)**: Verified in `tests/a11y.test.jsx` across `LandingView`, `DiscoverStage`, `DashboardStage`, `RoadmapStage`, `LearnBuildStage`, `OpportunitiesStage`, and `IdentityStage`.
- [x] **HTML5 Landmarks & Skip Navigation**: Top-level `<header>`, `<nav aria-label="CareerOS stages">`, `<main id="main-content">`, `<aside aria-label="AI Career Agent">`, `<footer>`, and a `"Skip to main content"` link jumping to `#main-content`.
- [x] **View-Change Focus & Dynamic `<html lang>` (`client/src/App.jsx`)**: Switching tabs moves focus to the current view's `<h1>`; selecting English, Hindi, or Telugu updates `document.documentElement.lang` (`en`, `hi`, `te`).
- [x] **Form Labels, Visible Focus & Keyboard Controls**: Explicit `<label>` associations on all inputs and textareas, visible high-contrast `:focus-visible` outlines (`#4f46e5` light / `#818cf8` dark in `client/src/index.css`), keyboard-accessible theme/stage/quiz/milestone buttons, and `Escape` key support to close the mobile AI chat dialog.
- [x] **WCAG AA Contrast, 44 px Targets, Live Regions & Motion**: High-contrast buttons and badges (`bg-indigo-600`, `bg-emerald-700`, `text-slate-950` on `amber-400`) in light and dark mode, `min-h-[44px]` touch targets on primary navigation/actions, `aria-live="polite"` status and chat regions, and `@media (prefers-reduced-motion: reduce)` CSS + `matchMedia` chat scrolling support.

---

## 12. Project Structure

```text
├── .github/workflows/ci.yml      # GitHub Actions: ESLint, Prettier check, Vitest coverage, Vite build
├── client/                       # React 19 + Vite 6 + Tailwind v4 SPA
│   ├── src/
│   │   ├── App.jsx               # Main workspace state, lazy stage routes, skip link & lang sync
│   │   ├── data/                 # Judge Mode demo profile & pre-populated roadmap
│   │   ├── utils/                # API fetch/SSE client, EN/HI/TE i18n, tracker & profile defaults
│   │   └── components/           # Lazy stage views (incl. InternshipsJobsStage) + subcomponents
│   │                             # (applications, chat, dashboard, discover, identity, learn, opportunities, roadmap)
├── server/                       # Node.js + Express 4 backend
│   ├── data/sampleOpportunities.json
│   └── src/
│       ├── index.js              # Helmet, CORS allowlist, compression, rate limiters, static cache headers
│       ├── config/               # Centralized limits (constants.js) & Gemini client/timeout (gemini.js)
│       ├── agents/               # Orchestrator + 5 specialist agents
│       ├── data/                 # Offline fallback datasets & adaptive Q&A bank
│       ├── middleware/           # AppError, asyncHandler & consistent errorHandler
│       ├── routes/               # Modular agent, profile & notify Express routers
│       ├── storage/              # Token-hashed local JSON profile persistence (profileStore.js)
│       └── utils/                # Pure logic (careerLogic.js), validators.js, agentCache.js & schemas.js
├── tests/                        # Vitest unit, API, security, RTL & vitest-axe suites
├── Dockerfile                    # Cloud Run container (API + built client)
├── vercel.json                   # Vercel multi-service config (frontend + backend)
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

CareerOS includes **72 automated tests across 6 files** (unit logic, specialist agent & error-middleware tests, mocked Express API routes, security validation/limits/compression, React Testing Library stage & tracker tests, and `vitest-axe` accessibility scans), enforced with V8 coverage thresholds (`85%` statements/lines, `75%` branches/functions) in `.github/workflows/ci.yml`:

```bash
# Lint & format checks
npm run lint
npm run format:check

# Run all 72 tests
npm test

# Run tests with V8 coverage report and threshold enforcement
npm run test:coverage
```

What is covered:

- **Core logic unit tests (`tests/careerLogic.test.js` — 19 tests)**: `computeNextBestStep` across all stages, `computeRoadmapProgress` rounding/deduplication/bounds, `adaptWeeklyPlan` check-in progression & EN/HI/TE localization, `getUpcomingApplicationReminders`, `buildTrackerSuggestions`, and input/URL/profile-ID validation.
- **Specialist agent & middleware tests (`tests/agentsUnit.test.js` — 12 tests)**: `gemini.js` key checks, markdown fence stripping, malformed JSON retry/fallback, `AbortController` timeout recovery without timeout retry, in-memory TTL cache hits, every specialist agent (`discoverAgent`, `roadmapAgent`, `learnAgent`, `opportunityAgent`, `identityAgent`, `orchestratorAgent`), `errorHandler`, and token-protected `profileStore`.
- **Agent API route tests (`tests/apiAgents.test.js` — 11 tests)**: Exercises `/api/health`, `/api/agents/discover/*`, `/api/agents/roadmap`, `/api/agents/weekly-plan` (Flash model), `/api/agents/chat/stream` (SSE + Flash model), `/api/agents/learn/*` (Flash model on quiz + response caching), `/api/agents/opportunities` (`google_search` grounding + URLs), and `/api/agents/identity/*` with Gemini mocked.
- **Security & HTTP API tests (`tests/apiSecurity.test.js` — 8 tests)**: Verifies Helmet headers and CORS allowlist (`403` for disallowed origin), `400` Zod validation errors across every route plus `INVALID_JSON`, token-protected `PUT`/`GET`/`DELETE /api/profile/:id` (`401`/`403`) + path-traversal rejection, `/api/notify` forwarding, `400`/`413` upload limits, `429` rate limiting after 35 AI requests/minute, and `gzip` response compression.
- **Frontend UI tests (`tests/frontend.test.jsx` — 12 tests)**: Tests `DashboardStage` (Next Best Step & application deadline reminders), `DiscoverStage`, `RoadmapStage` & `ProgressRing`, `LearnBuildStage`, `OpportunitiesStage`, `IdentityStage` (resume analysis, LinkedIn headline & About bio, portfolio checklist, mock interview), `InternshipsJobsStage` (add/status-update tracker), `AgentChatPanel`, `App` language switcher (`en`/`hi`/`te`), and Privacy Notice / Delete My Data flow.
- **Accessibility tests (`tests/a11y.test.jsx` — 10 tests)**: Runs `vitest-axe`, heading-order verification, landmark checks, `lang` updates, dark-mode contrast checks, and keyboard navigation (`Escape` dialog close, view focus) across `LandingView`, `DiscoverStage`, `DashboardStage`, `RoadmapStage`, `LearnBuildStage`, `OpportunitiesStage`, `IdentityStage`, `InternshipsJobsStage`, `AgentChatPanel`, and the full `App` shell (including loading skeletons and error alerts).

### Observed Server Coverage (`npm run test:coverage`)

- **All `server/src/` files**: `93.82%` Statements · `78.05%` Branches · `96.87%` Functions · `94.88%` Lines
- **`agents/`**: `98.07%` Statements · `84.76%` Branches · `94.11%` Functions · `99.32%` Lines
- **`config/`**: `99.03%` Statements · `96.93%` Branches · `100%` Functions · `100%` Lines
- **`middleware/`**: `100%` Statements · `91.30%` Branches · `100%` Functions · `100%` Lines
- **`routes/`**: `95.37%` Statements · `88.46%` Branches · `100%` Functions · `95.32%` Lines
- **`data/`**: `97.87%` Statements · `67.77%` Branches · `100%` Functions · `97.84%` Lines
- **`storage/`**: `85.29%` Statements · `76.74%` Branches · `100%` Functions · `88.70%` Lines
- **`utils/`**: `85.88%` Statements · `72.47%` Branches · `92.85%` Functions · `87.01%` Lines

---

## 15. Deployment (Google Cloud Run & Vercel)

```bash
# Build & deploy directly from source using the included Dockerfile
gcloud run deploy careeros \
  --source . \
  --platform managed \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY=your_gemini_api_key_here
```

Cloud Run injects `PORT=8080`, and `server/src/index.js` automatically serves both `/api/*` and the production React bundle (`client/dist`) with immutable asset caching. `vercel.json` is also included for Vercel service deployments (`client` frontend + `server` backend).

---

## 16. Future Scope

- **Real-time Voice AI**: Full-duplex conversational career mentor in regional Indian languages using the Gemini Live API.
- **WhatsApp Reminders via n8n**: Scheduled deadline nudges and weekly check-ins pushed straight to WhatsApp via `/api/notify`.
- **Parent / Teacher / Counsellor View**: Shareable read-only progress summary so families can discuss Class 11–12 stream choices together.
- **Live Job & Scholarship APIs**: Direct integration with NCS (National Career Service), AICTE Internship Portal, and Unstop feeds.
