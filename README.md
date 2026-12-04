# CareerOS — Personal Multi-Agent AI Career Companion

CareerOS is an end-to-end personal AI career companion designed for students in India—especially **Class 10 students** deciding streams and careers, plus a dedicated **College Student** mode for internships, skills, and placements. It opens directly with **zero login** and remembers one student's entire journey across sessions.

> **Disclaimer:** AI guidance supports—and does not replace—parents, teachers, and school counsellors. Career paths and salary ranges are indicative.

---

## 1. The Problem

After Class 10 (and during college) in India, millions of students ask:

> _"I don't know what career to choose, what to study, which skills to learn, which projects to build, which hackathons to join, where to find internships, or how to get my first job."_

Existing career portals give generic PDFs, static blogs, or expensive counselling upsells—leaving 15-year-olds overwhelmed by MPC/BiPC/MEC/CEC/Diploma choices, JEE/NEET/CUET/EAMCET exams, and scattered deadlines.

## 2. The Solution

**CareerOS** acts as a single, stateful AI companion powered by **1 Orchestrator Agent** and **5 Specialist Gemini Agents**. Every call receives the full `STUDENT PROFILE` (stage, language, interests, strengths, chosen path, skill levels, quiz scores, completed milestones, saved opportunities, and weekly progress) so every recommendation stays deeply personal and actionable.

---

## 3. Multi-Agent Architecture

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

## 4. Key Features (End-to-End)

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

## 5. How Gemini & Grounding Are Used

- **SDK & Model**: `@google/genai` (`>= 3.5.0`) calling `gemini-4-hydrogen` via `ai.interactions.create(...)` from the Express backend (`GEMINI_API_KEY` never leaves the server).
- **Structured Output**: Every non-chat specialist agent enforces strict JSON schemas via `response_format: { type: 'text', mime_type: 'application/json', schema }`.
- **Streaming Chat**: `stream: true` emits incremental `step.delta` SSE events through `/api/agents/chat/stream`.
- **Google Search Grounding**: `Opportunity Agent` passes `tools: [{ type: 'google_search' }]` to retrieve live Indian hackathons, scholarships, and internships, falling back cleanly to `server/data/sampleOpportunities.json` when offline.
- **Multimodal Understanding**: `Identity Agent` sends uploaded PDFs (`type: 'document'`) and images (`type: 'image'`) directly as base64 multimodal blocks to Gemini.

---

## 6. Feature Mapping to the 8 CareerOS Blocks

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

## 7. Tech Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS v4, Lucide Icons, Browser Web Speech API
- **Backend**: Node.js 22+, Express 4, `@google/genai`, Multer, Express Rate Limit
- **Testing**: Vitest 5, Supertest
- **Deployment**: Docker + Google Cloud Run (serves API + built Vite SPA on `PORT`)

---

## 8. Local Setup

```bash
# 1. Install all dependencies
npm run install:all

# 2. Configure environment variables (optional for fallback mode; required for live Gemini)
cp .env.example .env
# Edit .env and set GEMINI_API_KEY=your_key_here

# 3. Run both Express API (5001) and Vite frontend (5173)
npm run dev
```

Open `http://localhost:5173`. Click **JUDGE MODE** in the top bar for an instant 2-minute walkthrough!

---

## 9. Testing

CareerOS includes **32 automated tests** (17 unit tests + 15 Express API route tests with the Gemini SDK mocked so tests run fast and deterministically without an API key or network calls), plus a GitHub Actions CI workflow (`.github/workflows/ci.yml`) that runs `npm ci`, `npm test`, and `npm run build`:

```bash
# Run all 32 unit + mocked API route tests
npm test

# Run tests with V8 coverage report
npm run test:coverage
```

What is covered:

- **Unit tests (`tests/careerLogic.test.js` — 17 tests)**:
  - **Next Best Step rules**: Progression across all 6 CareerOS stages (`discover` → `roadmap` → `learn` → `opportunities` → `identity` → `dashboard`).
  - **Roadmap progress calculation**: Percentage rounding, deduplication, unknown ID filtering, and 0% / 100% bounds.
  - **Weekly-plan adaptation**: Week increments on check-in notes, completed-task tracking, and English/Hindi/Telugu theme localization.
  - **Input validation**: Profile ID sanitization, chat message bounds, `/api/notify` date/webhook validation, and mock interview payload checks.
- **API route tests (`tests/api.test.js` — 15 tests)**:
  - Exercises `/api/health`, `/api/agents/discover/*`, `/api/agents/roadmap`, `/api/agents/weekly-plan`, `/api/agents/chat/stream` (SSE), `/api/agents/learn/quiz`, `/api/agents/opportunities` (Google Search grounding tool + URLs), `/api/notify`, `/api/agents/identity/*`, and `/api/profile/:id` (isolated temp directory so `server/data` stays clean) with Gemini mocked.
  - Verifies transient-error retry, double-failure fallback behavior, `400` validation on missing/malformed payloads across agent routes, path-traversal rejection on `/api/profile/:id`, `400`/`413` rejections on invalid or >5 MB resume uploads, and `429` rate limiting after 35 AI requests/minute.

### Observed Coverage (`npm run test:coverage`)

- **Overall (`server/src/`)**: `59.82%` Statements · `58.51%` Functions · `60.03%` Lines
- **`utils/careerLogic.js`**: `96.51%` Statements · `100%` Functions · `96.42%` Lines
- **`storage/profileStore.js`**: `81.48%` Statements · `100%` Functions · `81.48%` Lines
- **`routes/api.js`**: `71.26%` Statements · `80.95%` Functions · `70.65%` Lines

---

## 10. Google Cloud Run Deployment (Unauthenticated)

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

## 11. Future Scope

- **Real-time Voice AI**: Full-duplex conversational career mentor in regional Indian languages using the Gemini Live API.
- **WhatsApp Reminders via n8n**: Scheduled deadline nudges and weekly check-ins pushed straight to WhatsApp via `/api/notify`.
- **Parent / Teacher / Counsellor View**: Shareable read-only progress summary so families can discuss Class 11–12 stream choices together.
- **Live Job & Scholarship APIs**: Direct integration with NCS (National Career Service), AICTE Internship Portal, and Unstop feeds.
