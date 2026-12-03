-- A third banner placement: the offer popup that opens over the home page (one picture, closed with the X).
-- It uses the same banners table, the same read policy (published, inside its start and end dates) and the same
-- admin screens as the other banners; only the list of allowed placements grows.
alter table public.banners drop constraint if exists banners_placement_check;
alter table public.banners
  add constraint banners_placement_check
  check (placement in ('home_hero', 'home_campaign', 'home_popup'));
