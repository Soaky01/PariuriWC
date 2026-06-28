-- Liga Familiei — knockout 1X2 predictions (self-service, no auth).
-- Run this once in the Supabase SQL editor to make knockout picks shared by all.
-- Mirrors score_bets: the family self-manages, so anyone can add/change/remove
-- their own pick. One pick per person per game (editable until kickoff in the UI).
--
-- match_id is the ESPN event id of the knockout fixture (stable across rounds).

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
