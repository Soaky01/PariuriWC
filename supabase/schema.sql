-- Liga Familiei — Mondial 2026 · Supabase schema
-- Run this in the Supabase SQL editor once, then run `npm run seed`.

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

-- Everything is public to read; only the service role / authenticated admin writes.
alter table players enable row level security;
alter table matches enable row level security;
alter table picks   enable row level security;

drop policy if exists "public read players" on players;
drop policy if exists "public read matches" on matches;
drop policy if exists "public read picks"   on picks;
create policy "public read players" on players for select using (true);
create policy "public read matches" on matches for select using (true);
create policy "public read picks"   on picks   for select using (true);

-- Authenticated admin (the uncle) may change match results.
drop policy if exists "admin write matches" on matches;
create policy "admin write matches" on matches for all
  to authenticated using (true) with check (true);
drop policy if exists "admin write picks" on picks;
create policy "admin write picks" on picks for all
  to authenticated using (true) with check (true);
drop policy if exists "admin write players" on players;
create policy "admin write players" on players for all
  to authenticated using (true) with check (true);
