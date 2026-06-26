-- Liga Familiei — correct-score side bets (pot, winner-takes-all).
-- Run this once in the Supabase SQL editor to make bets shared across everyone.
-- (No auth on the site, so the family self-manages: anyone can add/remove a bet.)

create table if not exists score_bets (
  id          uuid primary key default gen_random_uuid(),
  match_id    integer not null,
  bettor_slug text not null,
  stake       numeric not null,
  pred_home   integer not null,
  pred_away   integer not null,
  created_at  timestamptz not null default now()
);

-- one bet per person per game
create unique index if not exists score_bets_uniq on score_bets (match_id, bettor_slug);
create index if not exists score_bets_match_idx on score_bets (match_id);

alter table score_bets enable row level security;

drop policy if exists "public read score_bets"   on score_bets;
drop policy if exists "public insert score_bets" on score_bets;
drop policy if exists "public delete score_bets" on score_bets;

create policy "public read score_bets"   on score_bets for select using (true);
create policy "public insert score_bets" on score_bets for insert with check (true);
create policy "public delete score_bets" on score_bets for delete using (true);
