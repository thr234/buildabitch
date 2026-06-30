# RosterRank — Project Handoff

A character-design ranking app: original (fictional) characters scored 1–10 across five design traits, with head-to-head voting, a draft mode, and a database of trait popularity.

## Current state

Single-file React artifact: `character-tier-list.jsx` (paste into Claude Code as the starting point, e.g. `src/App.jsx`).

**Stack:** React (useState/useEffect, no router), inline styles (no Tailwind/CSS framework), `lucide-react` for icons. No build config included yet — needs a standard Vite or CRA wrapper.

**Storage:** currently uses `window.storage.get/set`, which is an artifact-only API (only works inside Claude.ai). This is the main thing that needs replacing for real hosting — see "Next steps" below.

## Data model

Two top-level collections, currently stored as JSON blobs:

**`characters`** (array)
```
{ id, name, archetype, accent (hex color), scores: { design, hair, outfit, palette, silhouette }, w (wins), l (losses) }
```
Composite score = average of the 5 trait scores, rounded to 1 decimal. Tiers: S ≥9, A ≥8, B ≥7, C ≥6, D <6.

**`trait_picks`** (nested object, one count per trait option)
```
{ design: { "Minimalist Linework": 3, "Ornate Baroque": 7, ... }, hair: {...}, outfit: {...}, palette: {...}, silhouette: {...} }
```
Each pick during a draft increments the count for that option. This is what should become a real shared table for an online deploy — see below.

## Core mechanics already built

- **Rankings tab** — leaderboard sorted by composite score, with tier badges, win/loss record, per-trait bar breakdown.
- **Versus tab** — head-to-head voting (82-0 style). Random pair, tap a winner, win/loss updates, persists, new pair drawn.
- **Draft tab** — one trait at a time (5 steps: design → hair → outfit → palette → silhouette). 5 options dealt per round from a pool of 10 per trait. Scores are hidden during drafting. 2 rerolls per draft (shared across all 5 rounds, draws fresh unseen options). Reveal screen at the end shows the composite + breakdown, then you name and save the character.
- **Database tab** — two views: full character list with stats, and trait popularity (options ranked by pick count, each showing an "effective score" that's nudged up by popularity — +0.1 per pick, capped at +1.0, max 10). The boost is visible with a ▲ marker. Reset-to-seed button included.
- **Add tab** — manual character entry with sliders, for adding characters outside the draft flow.

## Important design constraints (carry these forward)

- This is explicitly **fictional/original characters only**, scored on **design craft** (face/hair/outfit/palette/silhouette as art concepts), not real people or bodies. Keep all seed data, copy, and future options in that register — named original characters, archetype flavor text, aesthetic-focused trait names.
- Visual direction: dark ink background (`#12101A`), gold accent (`#F0A500`), magenta/blue/teal/green secondary accents per character, `Syne` (display, 800 weight) + `Inter` (body) + `JetBrains Mono` (numbers/scores) fonts.

## Next steps (the actual ask: hosting + real database)

Goal: move off `window.storage` to a real online database so the app can be hosted publicly outside Claude.ai, and so trait-pick popularity can optionally be **shared globally** across all users rather than per-device.

**Recommended stack:** Vercel (static/SPA hosting) + Supabase (Postgres + auto-generated client API).

1. Stand up a Supabase project. Create two tables:
   - `characters` (id, name, archetype, accent, scores jsonb, wins int, losses int, created_at)
   - `trait_picks` (trait_key text, option_name text, pick_count int, primary key (trait_key, option_name))
2. Replace the `dbGet`/`dbSet` helpers (and `recordPick`) in the JSX with Supabase client calls (`@supabase/supabase-js`). Pick increments should be an atomic upsert/RPC, not read-modify-write, so concurrent users don't clobber each other's counts — this is also what makes a *shared* leaderboard correct.
3. Decide before building: fully public (one shared database, no login) vs. login-gated (per-user rosters via Supabase Auth). This determines whether `characters`/`trait_picks` are global tables or scoped by `user_id`.
4. Wrap the component in a standard Vite React app (`npm create vite@latest`), drop in the `.env` for the Supabase URL/anon key, push to GitHub, connect to Vercel for auto-deploy.

Open product question still undecided: should votes (win/loss) also become a shared global stat, or stay per-visitor? Worth deciding alongside the public-vs-login choice above.
