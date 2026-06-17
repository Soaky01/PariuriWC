# Liga Familiei — Mondial 2026

The family's World Cup 2026 prediction game, rebuilt from the old Excel into a fast,
fun website. Everyone opens one link to see the live **clasament**, the 🦁 / 🐔 / 🐧
race, every match, and exactly who guessed what. Scores are fetched automatically from a
football API, with a manual override for the admin (the uncle).

- **Bets are 1 / X / 2** (home win / draw / away). 1 point per correct outcome — same as
  the Excel. Tiers mirror the Excel: top score gets 🦁, bottom gets 🐧, the rest 🐔.
- **No family logins.** All 15 players' picks are imported from the Excel and frozen.
  Only the admin signs in, and only to fix/enter scores.

## How it works

- `src/data/seed.json` holds players, the 72 group matches, and all 1080 picks — parsed
  from the Excel by `scripts/parse_excel.py`. The site renders entirely from this file,
  so it works with **zero setup** locally.
- **Scores, three ways (in priority order):**
  1. **Supabase** — when configured & populated it's the source of truth (the cron + admin
     write here; future knockout rounds live here too).
  2. **Live overlay (no database needed)** — results are fetched from **ESPN's free public
     endpoint** (`site.api.espn.com/.../soccer/fifa.world/scoreboard`) and merged onto the
     seed at read time, cached ~2 min. One call returns all 104 matches (group + knockouts,
     live + final). No API key, no signup, no quota form — so auto-scores work out of the box.
  3. **Seed** — offline fallback, so the site is never blank.
- A Vercel Cron hits `/api/cron/sync` every 30 min (only needed with Supabase) to persist
  scores. Manually-set scores (`result_source: "manual"`) are never overwritten.
- Set `DISABLE_AUTO_SCORES=true` to turn the live overlay off and manage scores by hand.

> The ESPN endpoint is undocumented but has been stable for years and is widely used. The
> provider is abstracted (`src/lib/providers/`), so another source can be swapped in
> without touching the UI. Per-match goal scorers come from ESPN's `summary` endpoint
> (`src/lib/providers/espn-summary.ts`), fetched on demand on each match page.

## Local development

```bash
npm install
npm run dev          # http://localhost:3000 — works immediately from the seed
```

Re-generate the seed from the Excel (needs Python + openpyxl):

```bash
npm run parse
```

## Enabling persisted live scores (Supabase, optional)

Live scores already work with no setup (ESPN overlay). Supabase only adds a persisted
copy written by the cron — useful if you want to edit results by hand in the DB.

1. Create a free Supabase project. In the SQL editor, run `supabase/schema.sql`.
2. Copy `.env.example` to `.env.local` and fill in the Supabase keys + a random `CRON_SECRET`.
3. Seed the database:
   ```bash
   npm run seed
   ```

## Deploy (Vercel)

- Push the repo, import it in Vercel, add the same env vars.
- The cron in `vercel.json` runs the sync automatically. You can also trigger it manually:
  `/api/cron/sync?secret=YOUR_CRON_SECRET`.

## Tech

Next.js 16 · React 19 · TypeScript · Tailwind v4 · Supabase · framer-motion · date-fns.
