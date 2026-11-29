do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'cine_app') then
    create role cine_app nologin noinherit;
  end if;
end
$$;

create schema cine;
revoke all on schema cine from public;
grant usage on schema cine to cine_app;

create table cine.movies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  genre text not null check (genre in ('Drama', 'Misterio', 'Comedia', 'Suspenso', 'Documental', 'Romance')),
  synopsis text not null,
  director text not null,
  duration_minutes integer not null check (duration_minutes > 0),
  year integer not null check (year between 1888 and 2100),
  poster_path text not null check (poster_path ~ '^/posters/[a-z0-9-]+[.]webp$')
);

create table cine.screenings (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  movie_id uuid not null references cine.movies(id),
  starts_at timestamptz not null,
  capacity integer not null check (capacity > 0)
);

create index screenings_starts_at_idx on cine.screenings (starts_at);
create index screenings_movie_id_idx on cine.screenings (movie_id);

create table cine.reservations (
  id uuid primary key default gen_random_uuid(),
  screening_id uuid not null references cine.screenings(id),
  guest_hash text not null check (guest_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  unique (screening_id, guest_hash)
);

create index reservations_guest_hash_idx on cine.reservations (guest_hash);
alter table cine.movies enable row level security;
alter table cine.screenings enable row level security;
alter table cine.reservations enable row level security;

grant select on cine.movies, cine.screenings to cine_app;
grant select, insert, delete on cine.reservations to cine_app;

create policy movies_catalog on cine.movies for select to cine_app using (true);
create policy screenings_catalog on cine.screenings for select to cine_app using (true);
create policy reservations_read on cine.reservations
  for select to cine_app
  using (guest_hash = (select current_setting('cine.guest_hash', true)));
create policy reservations_insert on cine.reservations
  for insert to cine_app
  with check (guest_hash = (select current_setting('cine.guest_hash', true)));
create policy reservations_delete on cine.reservations
  for delete to cine_app
  using (guest_hash = (select current_setting('cine.guest_hash', true)));

-- The catalog exposes aggregate availability while RLS hides other guests' rows.
create function cine.remaining_seats(requested_screening_id uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select s.capacity - count(r.id)::integer
  from cine.screenings s
  left join cine.reservations r on r.screening_id = s.id
  where s.id = requested_screening_id
  group by s.id, s.capacity
$$;
revoke all on function cine.remaining_seats(uuid) from public;
grant execute on function cine.remaining_seats(uuid) to cine_app;
