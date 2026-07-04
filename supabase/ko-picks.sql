-- Liga Familiei — knockout predictions (1/X/2) entered through the app.
-- These merge on top of the seed picks so they count in the clasament and show
-- up as consensus / pick grids everywhere. Run once in the Supabase SQL editor.

create table if not exists ko_picks (
  match_id    int  not null,
  player_slug text not null,
  pick        text not null check (pick in ('1', 'X', '2')),
  updated_at  timestamptz not null default now(),
  primary key (match_id, player_slug)
);

alter table ko_picks enable row level security;

drop policy if exists "public read ko_picks"  on ko_picks;
drop policy if exists "public write ko_picks" on ko_picks;

create policy "public read ko_picks"  on ko_picks for select using (true);
create policy "public write ko_picks" on ko_picks for all    using (true) with check (true);
