# KBS Public School CMS - Deployment & Operations Guide

## 1. Architecture Overview
- **Frontend**: React 19 + Vite + Tailwind CSS (`school-frontend/`)
- **Backend**: Node.js + Express (`school-backend/`) with service layers, centralized validation, idempotency, rate limiting, and structured JSON logging
- **Database**: MongoDB Atlas (`MONGODB_URI`) with compound indexes and transaction support
- **Cache**: Redis via `REDIS_URL` (`ioredis`) with bounded in-memory TTL fallback
- **Media Storage**: Cloudinary (`CLOUDINARY_*`) with magic-byte verification, retry/backoff, and local `/uploads` fallback

## 2. Environment Variables (`school-backend/.env`)
Configure the variables listed in `school-backend/.env.example`:
- `NODE_ENV=production`
- `PORT=5000`
- `CORS_ORIGINS=https://your-frontend-domain.com`
- `COOKIE_SAME_SITE=none` (for cross-domain HTTPS frontend/backend deployments)
- `MONGODB_URI=...`
- `JWT_SECRET=...` (64+ random characters)
- `REDIS_URL=...` (recommended in production for shared multi-instance caching)
- `LOG_LEVEL=info`
- `ERROR_WEBHOOK_URL=...` (optional webhook / alerting URL for 5xx exceptions)

Frontend (`school-frontend/.env`):
- `VITE_API_URL=https://your-api-domain.com/api`

## 3. Initial Admin Setup
Seed initial CMS documents and admin user cleanly once:
```bash
cd school-backend
npm run seed
```

## 4. Health Checks & Observability
- Liveness check: `GET /api/health`
- Deep dependency readiness check: `GET /api/health/ready` (or `?deep=true` to also ping Cloudinary)
- Request tracing header: `X-Request-Id` on every response
- Cache visibility header: `X-Cache: HIT | MISS`

## 5. Backups & Verification
Run full SHA-256 checksummed snapshots into `school-backend/backups/` (gitignored):
```bash
cd school-backend
npm run backup
npm run backup:verify
```
For production hosting on MongoDB Atlas, keep Atlas automated cloud snapshots enabled in addition to scheduled `npm run backup` + `npm run backup:verify` runs.

## 6. Verification Commands
- Backend tests: `cd school-backend && npm test`
- DB explain & API latency benchmark: `cd school-backend && npm run benchmark`
- Frontend lint, component tests, build & E2E: `cd school-frontend && npm run lint && npm test && npm run build && npm run test:e2e`
