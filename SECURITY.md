# CareerOS Security Policy & Implemented Controls

This document lists the security and privacy controls implemented in the CareerOS codebase.

## 1. Secret & Configuration Management

- `GEMINI_API_KEY` is read exclusively on the Node/Express server (`server/src/config/gemini.js`) via environment variables (`.env` in local development).
- `.env` and `server/.env` are excluded from version control in `.gitignore`, and no API keys exist in committed files or `client/` source.
- Runtime configuration (`GEMINI_MODEL`, `GEMINI_FLASH_MODEL`, `GEMINI_TIMEOUT_MS`, `ALLOWED_ORIGINS`, `TRUST_PROXY`) is configurable through environment variables with safe defaults.

## 2. Profile Edit Tokens & Student Data Privacy

- **Secret Edit Tokens (`server/src/storage/profileStore.js`, `server/src/routes/profileRoutes.js`)**: When a profile is saved for the first time (`PUT /api/profile/:id`), the server generates a random 32-byte token (`crypto.randomBytes(32)`), stores only its SHA-256 hash (`editTokenHash`) internally, and returns the raw `editToken` once.
- Reading (`GET /api/profile/:id`), updating (`PUT /api/profile/:id`), or deleting (`DELETE /api/profile/:id`) an existing profile requires that secret token in the `X-Profile-Token` header (`401 UNAUTHORIZED` if missing, `403 FORBIDDEN` if invalid, verified with `crypto.timingSafeEqual`).
- **Privacy Notice & Data Deletion**: The UI footer displays what data is stored and where (`localStorage` + server session JSON), alongside a **Delete my data** button that clears `localStorage` and calls `DELETE /api/profile/:id`.

## 3. HTTP Security Headers, Proxy & CORS (`server/src/index.js`)

- **Trust Proxy**: `app.set('trust proxy', ...)` defaults safely to `1` (configurable via `TRUST_PROXY`) so rate limiting uses the real client IP behind Cloud Run / Vercel proxies.
- **Helmet**: Applies CSP (`'self'` script and connect directives), `X-Content-Type-Options: nosniff`, `X-Frame-Options`, and `Referrer-Policy`.
- **CORS Allowlist**: Browser cross-origin requests are restricted to configured origins (`ALLOWED_ORIGINS`, `APP_ORIGIN`, local dev/Cloud Run ports, and Vercel URLs), returning `403 CORS_FORBIDDEN` otherwise.

## 4. Input, Upload & Path Validation (`server/src/utils/schemas.js`, `server/src/utils/validators.js`)

- **Zod Schema Validation**: Every `POST`, `PUT`, and `DELETE` input/param validates with `zod` (`parseWithZod`), rejecting invalid requests with HTTP `400 VALIDATION_ERROR`.
- **Profile ID Sanitization**: `profileIdSchema` restricts IDs to `1–64` characters (`^[a-zA-Z0-9_-]+$`), preventing path traversal; browser sessions generate IDs with `crypto.randomUUID()`.
- **Body & Upload Limits**: JSON bodies are capped at `1mb` (`JSON_BODY_LIMIT`). Resume uploads (`multer.memoryStorage()`) are capped at `5 MB` (`413 FILE_TOO_LARGE`) and restricted to `application/pdf`, `image/png`, `image/jpeg`, `image/webp`, and `text/plain` (`400 UNSUPPORTED_FILE_TYPE`).

## 5. Rate Limiting & Error Handling (`server/src/middleware/errorHandler.js`)

- Enforces `120` requests/minute globally on `/api` and `35` requests/minute on AI specialist endpoints (`429 RATE_LIMIT_EXCEEDED`).
- All errors flow through `errorHandler`, returning `{ error, code }` JSON without exposing stack traces in production.

## 6. Dependency Audit

- Verified with `npm audit`, `npm --prefix server audit`, and `npm --prefix client audit` (`0 vulnerabilities` reported across all three workspaces on December 4, 2026).
