# CareerOS Security Policy & Implemented Controls

This document lists the security controls actually implemented in the CareerOS codebase.

## 1. Secret Management

- `GEMINI_API_KEY` is read exclusively on the Node/Express server (`server/src/config/gemini.js`) via environment variables (`.env` in local development).
- `.env` and `server/.env` are excluded from version control in `.gitignore`.
- No API keys are placed in `client/` code or returned in API responses.

## 2. HTTP Security Headers & CORS (`server/src/index.js`)

- **Helmet**: Configures standard HTTP security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options`, `Referrer-Policy`, and a strict Content Security Policy restricting scripts and connections to `'self'`).
- **CORS Allowlist**: Browser cross-origin requests are restricted to configured app origins (`ALLOWED_ORIGINS`, local dev/Cloud Run ports, and Vercel deployment URLs). Disallowed origins receive HTTP `403` (`CORS_FORBIDDEN`).

## 3. Input, Upload & Path Validation (`server/src/utils/schemas.js`, `server/src/utils/careerLogic.js`)

- **Zod Schema Validation**: Every `POST` and `PUT` endpoint validates request payloads with `zod` (`parseWithZod`), rejecting malformed or missing fields with HTTP `400` (`VALIDATION_ERROR`).
- **Profile ID Sanitization**: `profileIdSchema` restricts profile IDs to `1–64` characters matching `^[a-zA-Z0-9_-]+$`, preventing path traversal. Client sessions generate IDs with `crypto.randomUUID()` (`client/src/App.jsx` and `server/src/storage/profileStore.js`).
- **Body & Upload Limits**: JSON payloads are capped at `1mb` (`JSON_BODY_LIMIT`). Resume uploads (`multer.memoryStorage()`) are capped at `5 MB` (`413 FILE_TOO_LARGE`) and restricted to `application/pdf`, `image/png`, `image/jpeg`, `image/webp`, and `text/plain` (`400 UNSUPPORTED_FILE_TYPE`).

## 4. Rate Limiting & Consistent Error Handling

- **Rate Limiting**: Express rate limiting enforces `120` requests/minute globally on `/api` and `35` requests/minute on AI specialist endpoints (`429 RATE_LIMIT_EXCEEDED`).
- **Error Handling**: All errors pass through `errorHandler` (`server/src/middleware/errorHandler.js`), returning `{ error, code }` JSON without leaking stack traces in production.

## 5. Dependency Hygiene

- `npm audit` is clean (`0` known vulnerabilities across root, `server/`, and `client/`).
