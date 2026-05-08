-- Chicago Living Map — v0.5 schema
-- Run this in your Supabase SQL editor when migrating off the static JSON.

create extension if not exists postgis;

create type development_source as enum ('permit', 'rezoning', 'plan_commission');

create table developments (
  id              text primary key,                -- composite "{source}:{source_id}" or permit number
  source          development_source not null,
  source_id       text not null,                   -- original ID from upstream (permit number, ordinance #, etc.)
  type            text not null,                   -- e.g. "PERMIT - NEW CONSTRUCTION"
  address         text,
  description     text,
  cost_usd        numeric,
  ward            integer,
  status          text,
  geom            geography(Point, 4326) not null,
  filed_at        timestamptz,
  decided_at      timestamptz,
  raw             jsonb,
  fetched_at      timestamptz not null default now(),
  unique (source, source_id)
);

create index developments_geom_idx on developments using gist (geom);
create index developments_filed_at_idx on developments (filed_at desc);
create index developments_cost_idx on developments (cost_usd desc);
create index developments_ward_idx on developments (ward);
create index developments_source_idx on developments (source);

-- Read-only view used by the public web app
-- (avoids exposing raw payloads or fetch metadata)
create view developments_public as
  select id, source, type, address, description, cost_usd, ward, status,
         filed_at, decided_at,
         st_x(geom::geometry) as lng,
         st_y(geom::geometry) as lat
  from developments;

-- Row-level security: anon can read the view, only service role can write
alter table developments enable row level security;
create policy "anon read" on developments for select using (true);

-- Helpful: bbox query example
-- select * from developments_public
-- where st_intersects(
--   geom,
--   st_makeenvelope(:west, :south, :east, :north, 4326)::geography
-- );
