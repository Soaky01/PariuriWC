-- =====================================================================
-- Liga Familiei — Mondial 2026 · ONE-PASTE Supabase setup
-- Run this whole file once in the Supabase SQL editor (Dashboard → SQL).
-- It is idempotent — safe to re-run. Creates every table the site needs:
--   players, matches, picks         (group game)
--   score_bets                      (correct-score side bets)
--   ko_picks                        (knockout 1X2 predictions)  ← the bets you want shared
-- After running this, fill .env.local with your project keys and run:
--   npm run seed
-- =====================================================================

-- ---- players / matches / picks (group game) -------------------------
create table if not exists players (
  id          int primary key,
  name        text not null,
  slug        text not null unique,
  is_ai       boolean not null default false,
  sort_order  int not null default 0
);

create table if not exists matches (
  id                  int primary key,
  kickoff_at          timestamptz,
  home                text not null,
  away                text not null,
  group_label         text,
  stage               text not null default 'group',
  home_goals          int,
  away_goals          int,
  status              text not null default 'scheduled'
                        check (status in ('scheduled','live','finished')),
  outcome             text check (outcome in ('1','X','2')),
  result_source       text check (result_source in ('api','manual')),
  provider_fixture_id bigint,
  updated_at          timestamptz not null default now()
);

create table if not exists picks (
  match_id    int not null references matches(id) on delete cascade,
  player_slug text not null references players(slug) on delete cascade,
  pick        text check (pick in ('1','X','2')),
  primary key (match_id, player_slug)
);

create index if not exists matches_kickoff_idx on matches (kickoff_at);

alter table players enable row level security;
alter table matches enable row level security;
alter table picks   enable row level security;

drop policy if exists "public read players" on players;
drop policy if exists "public read matches" on matches;
drop policy if exists "public read picks"   on picks;
create policy "public read players" on players for select using (true);
create policy "public read matches" on matches for select using (true);
create policy "public read picks"   on picks   for select using (true);

drop policy if exists "admin write matches" on matches;
create policy "admin write matches" on matches for all
  to authenticated using (true) with check (true);
drop policy if exists "admin write picks" on picks;
create policy "admin write picks" on picks for all
  to authenticated using (true) with check (true);
drop policy if exists "admin write players" on players;
create policy "admin write players" on players for all
  to authenticated using (true) with check (true);

-- ---- score_bets (correct-score side bets) ---------------------------
create table if not exists score_bets (
  id          uuid primary key default gen_random_uuid(),
  match_id    integer not null,
  bettor_slug text not null,
  stake       numeric not null,
  pred_home   integer not null,
  pred_away   integer not null,
  created_at  timestamptz not null default now()
);
create unique index if not exists score_bets_uniq on score_bets (match_id, bettor_slug);
create index if not exists score_bets_match_idx on score_bets (match_id);

alter table score_bets enable row level security;
drop policy if exists "public read score_bets"   on score_bets;
drop policy if exists "public insert score_bets" on score_bets;
drop policy if exists "public delete score_bets" on score_bets;
create policy "public read score_bets"   on score_bets for select using (true);
create policy "public insert score_bets" on score_bets for insert with check (true);
create policy "public delete score_bets" on score_bets for delete using (true);

-- ---- ko_picks (knockout 1X2 predictions) ----------------------------
create table if not exists ko_picks (
  match_id    int  not null,
  player_slug text not null,
  pick        text not null check (pick in ('1','X','2')),
  updated_at  timestamptz not null default now(),
  primary key (match_id, player_slug)
);
create index if not exists ko_picks_match_idx on ko_picks (match_id);

alter table ko_picks enable row level security;
drop policy if exists "public read ko_picks"   on ko_picks;
drop policy if exists "public insert ko_picks" on ko_picks;
drop policy if exists "public update ko_picks" on ko_picks;
drop policy if exists "public delete ko_picks" on ko_picks;
create policy "public read ko_picks"   on ko_picks for select using (true);
create policy "public insert ko_picks" on ko_picks for insert with check (true);
create policy "public update ko_picks" on ko_picks for update using (true) with check (true);
create policy "public delete ko_picks" on ko_picks for delete using (true);
