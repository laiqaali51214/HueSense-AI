# HueSense AI

## Overview

HueSense AI is an AI-powered personal color analysis and recommendation system. Users upload a photo and receive a personalized seasonal color analysis (Spring/Summer/Autumn/Winter), color palettes, and styling recommendations for clothing, makeup, and accessories.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/huesense) at `/`
- **API framework**: Express 5 (artifacts/api-server) at `/api`
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: Clerk (via `@clerk/express` + `@clerk/react`); `clerkMiddleware()` on backend, `ClerkProvider` + Wouter router integration on frontend
- **AI**: OpenAI GPT-4o vision (via `AI_INTEGRATIONS_OPENAI_BASE_URL` + `AI_INTEGRATIONS_OPENAI_API_KEY`)
- **File storage**: Replit Object Storage (`@replit/object-storage`)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Design System

- **Colors**: `#FFB6C1` (light pink), `#C9B8E8` (lavender), `#E91E8C` (hot pink), `#1A1A2E` (dark navy)
- **Font**: Plus Jakarta Sans
- **CSS classes**: `gradient-hero`, `gradient-card`, `gradient-cta`, `gradient-pill`

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/huesense run dev` — run frontend locally

## User Flow

1. Landing page (`/`) → Sign Up / Sign In via Clerk
2. 4-step onboarding quiz (`/quiz`) — gender, skin tone, hair, eyes
3. Photo upload (`/upload`) — drag-and-drop or browse
4. Analyzing screen (`/analyzing`) — animated progress, calls `/api/analysis`
5. Results page (`/results/:id`) — season, confidence, best/neutral/avoid colors
6. Dashboard (`/dashboard`) — analyses history, palettes, quick actions
7. Palettes (`/palettes`, `/palettes/:id`) — saved color palettes
8. Recommendations (`/recommendations`) — clothing, makeup, accessories tips
9. Profile (`/profile`) — editable color profile
10. Admin (`/admin`) — stats dashboard (admin role only)

## Auth Architecture

- **Frontend**: `ClerkProvider` with `VITE_CLERK_PUBLISHABLE_KEY` + `VITE_CLERK_PROXY_URL`
- **Backend**: `clerkMiddleware()` before routes; `getAuth(req)` for user identity
- **User sync**: `POST /api/users/sync` called on login to create/link DB record
- **Token flow**: `setAuthTokenGetter(() => getToken())` from `@clerk/react` `useAuth` in `AuthTokenSetup` component

## API Routes

All routes are under `/api`:

### Users
- `POST /api/users/sync` — Sync Clerk user to DB (upsert)
- `GET /api/users/profile` — Get profile with stats
- `PUT /api/users/profile` — Update profile

### Analysis
- `POST /api/analysis` — Submit image for AI analysis (GPT-4o vision)
- `GET /api/analysis` — List user analyses (paginated)
- `GET /api/analysis/stats` — Analysis stats
- `GET /api/analysis/:id` — Get single analysis

### Palettes
- `GET /api/palettes` — List saved palettes
- `POST /api/palettes` — Save palette
- `GET /api/palettes/featured` — Featured palettes
- `GET /api/palettes/:id` — Get palette
- `DELETE /api/palettes/:id` — Delete palette

### Recommendations
- `GET /api/recommendations` — Get recommendations (filter by category)
- `GET /api/recommendations/summary` — Color profile summary

### Storage
- `POST /api/storage/upload-url` — Request signed upload URL

### Admin (admin role required)
- `GET /api/admin/stats` — Dashboard stats
- `GET /api/admin/users` — All users

## Database Schema

Tables:
- `users` — User accounts; `clerk_id` (unique), profile data (skin tone, hair color, eye color, season type); `password_hash` nullable
- `analyses` — Color analysis results with `quiz_answers` + `ai_response` JSONB; season, undertone, confidence, color swatches
- `palettes` — Saved color palettes
- `recommendations` — Styling recommendations per season
- `color_datasets` — Reference color data
- `feedback` — User feedback on analyses

See `lib/db/src/schema/` for Drizzle schemas.

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
