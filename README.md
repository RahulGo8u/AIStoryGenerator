# AIStoryGenerator

**Desi Shorts Studio** is a local web app that turns a short story idea into detailed, continuity-safe prompts for AI video tools, one prompt per clip. It generates prompts only, not videos.

Product requirements: [docs/PRODUCT_FUNCTIONAL_REQUIREMENTS.md](docs/PRODUCT_FUNCTIONAL_REQUIREMENTS.md)

## Status

Phase 1 (foundation) is in place: a Next.js app with a Status page, a MongoDB connection, a provider-independent Gemini adapter, and the seeded Desi Society series with the Rahul character. Story and prompt generation come in the next phases.

## Run locally

Requires Node.js 20 or later.

```bash
cp .env.example .env.local   # then fill in the three values
npm install
npm run db:setup             # creates indexes and seeds Desi Society and Rahul (safe to repeat)
npm run dev                  # http://127.0.0.1:3100
```

Open http://127.0.0.1:3100/status to confirm that the environment, MongoDB and Gemini are all working.

| Script | What it does |
|---|---|
| `npm run dev` | Dev server on `127.0.0.1:3100` (localhost only) |
| `npm run build` | Production build |
| `npm run lint` | Type check |
| `npm test` | Unit tests |
| `npm run db:setup` | Create indexes and seed default data |
| `npm run ai:hello` | One tiny real Gemini call through the provider adapter |

## Configuration

Secrets live in `.env.local`, which is git-ignored. This repository is public, so never commit real values.

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Google Gemini API key. Used on the server only. |
| `MONGODB_URI` | MongoDB Atlas connection string. |
| `MONGODB_DATABASE` | Database name (`desi_shorts_studio`). |

Reference photos are stored in `data/uploads/`, which is also git-ignored. The photo is never sent to Gemini.
