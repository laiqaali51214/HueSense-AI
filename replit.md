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
- **Auth**: Session-based with bcryptjs (express-session)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/huesense run dev` — run frontend locally

## Features

- AI color analysis from uploaded images (base64) or image URLs
- Seasonal color typing: Spring, Summer, Autumn, Winter
- Personalized color palettes (best, neutral, avoid)
- Style recommendations by category: clothing, makeup, accessories
- Saved palette management
- User profile management
- Admin dashboard
- Session-based authentication (register/login/logout)

## Demo Accounts

- Admin: `admin@huesense.ai` / `password` (role: admin)
- Demo user: `demo@huesense.ai` / `password` (role: user, season: Autumn)

Note: The password hash in DB corresponds to "password" — users can register their own accounts too.

## API Routes

All routes are under `/api`:

### Auth
- `POST /api/auth/register` — Register
- `POST /api/auth/login` — Login
- `POST /api/auth/logout` — Logout
- `GET /api/auth/me` — Current user

### Users
- `GET /api/users/profile` — Get profile with stats
- `PUT /api/users/profile` — Update profile

### Analysis
- `POST /api/analysis` — Submit image for analysis
- `GET /api/analysis` — List user analyses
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

### Admin (admin role required)
- `GET /api/admin/stats` — Dashboard stats
- `GET /api/admin/users` — All users

## Database Schema

Tables:
- `users` — User accounts with profile data (skin tone, hair color, eye color, season type)
- `analyses` — Color analysis results (season, undertone, confidence, color swatches)
- `palettes` — Saved color palettes
- `recommendations` — Styling recommendations per season

See `lib/db/src/schema/` for Drizzle schemas.

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
