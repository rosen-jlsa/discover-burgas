-- Stable pagination: the slug breaks ties between identical names or dates.
-- Existing GIN full-text and status/category/area/municipality indexes stay in place.
create index if not exists landmarks_published_name_bg_slug_idx
  on public.landmarks (name_bg, slug) where status = 'PUBLISHED';
create index if not exists landmarks_published_name_en_slug_idx
  on public.landmarks (name_en, slug) where status = 'PUBLISHED';
create index if not exists landmarks_published_verified_slug_idx
  on public.landmarks (last_verified_at desc, slug) where status = 'PUBLISHED';
create index if not exists landmarks_published_slug_idx
  on public.landmarks (slug) where status = 'PUBLISHED';
create index if not exists cultural_routes_published_slug_idx
  on public.cultural_routes (slug) where published = true;
create index if not exists request_rate_limits_window_started_idx
  on public.request_rate_limits (window_started_at);
