-- Ejecuta este archivo en Supabase > SQL Editor.
create table if not exists public.profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 role text not null check (role in ('admin','family')),
 player_id uuid unique
);
create table if not exists public.players (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 position text not null check (position in ('Portero','Defensa','Mediocentro','Bandas','Delantero')),
 active boolean not null default true,
 created_at timestamptz not null default now()
);
alter table public.profiles add constraint profiles_player_fk foreign key(player_id) references public.players(id) on delete set null;
create table if not exists public.training_sessions (
 id uuid primary key default gen_random_uuid(), title text not null default 'Entrenamiento',
 training_date date not null, created_at timestamptz not null default now()
);
create table if not exists public.matches (
 id uuid primary key default gen_random_uuid(), opponent text not null,
 match_date date not null, location text, created_at timestamptz not null default now()
);
create table if not exists public.training_responses (
 id uuid primary key default gen_random_uuid(),
 session_id uuid not null references public.training_sessions(id) on delete cascade,
 player_id uuid not null references public.players(id) on delete cascade,
 answer text not null check(answer in ('Si','No')), updated_at timestamptz default now(),
 unique(session_id,player_id)
);
create table if not exists public.match_responses (
 id uuid primary key default gen_random_uuid(),
 match_id uuid not null references public.matches(id) on delete cascade,
 player_id uuid not null references public.players(id) on delete cascade,
 answer text not null check(answer in ('Si','No')), updated_at timestamptz default now(),
 unique(match_id,player_id)
);
create table if not exists public.callups (
 id uuid primary key default gen_random_uuid(),
 match_id uuid not null references public.matches(id) on delete cascade,
 player_id uuid not null references public.players(id) on delete cascade,
 created_at timestamptz default now(), unique(match_id,player_id)
);
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.profiles where user_id=auth.uid() and role='admin')
$$;
create or replace function public.my_player_id() returns uuid language sql stable security definer set search_path=public as $$
 select player_id from public.profiles where user_id=auth.uid() and role='family'
$$;
alter table public.profiles enable row level security;
alter table public.players enable row level security;
alter table public.training_sessions enable row level security;
alter table public.matches enable row level security;
alter table public.training_responses enable row level security;
alter table public.match_responses enable row level security;
alter table public.callups enable row level security;
create policy "profiles self or admin read" on public.profiles for select using(user_id=auth.uid() or public.is_admin());
create policy "admin profiles manage" on public.profiles for all using(public.is_admin()) with check(public.is_admin());
create policy "players visible to authenticated" on public.players for select to authenticated using(true);
create policy "admin manage players" on public.players for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "sessions visible" on public.training_sessions for select to authenticated using(true);
create policy "admin manage sessions" on public.training_sessions for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "matches visible" on public.matches for select to authenticated using(true);
create policy "admin manage matches" on public.matches for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "family own training responses read" on public.training_responses for select to authenticated using(player_id=public.my_player_id() or public.is_admin());
create policy "family own training responses insert" on public.training_responses for insert to authenticated with check(player_id=public.my_player_id() or public.is_admin());
create policy "family own training responses update" on public.training_responses for update to authenticated using(player_id=public.my_player_id() or public.is_admin()) with check(player_id=public.my_player_id() or public.is_admin());
create policy "family own match responses read" on public.match_responses for select to authenticated using(player_id=public.my_player_id() or public.is_admin());
create policy "family own match responses insert" on public.match_responses for insert to authenticated with check(player_id=public.my_player_id() or public.is_admin());
create policy "family own match responses update" on public.match_responses for update to authenticated using(player_id=public.my_player_id() or public.is_admin()) with check(player_id=public.my_player_id() or public.is_admin());
create policy "admin callups manage" on public.callups for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "callups visible to authenticated" on public.callups for select to authenticated using(true);
-- Limitar convocatoria a 14 en servidor, incluso si se intenta manipular el navegador.
create or replace function public.enforce_callup_limit() returns trigger language plpgsql as $$
begin
 if (select count(*) from public.callups where match_id=new.match_id and id<>coalesce(new.id,'00000000-0000-0000-0000-000000000000'::uuid)) >= 14 then
   raise exception 'La convocatoria admite un máximo de 14 jugadores.';
 end if;
 if not exists(select 1 from public.match_responses where match_id=new.match_id and player_id=new.player_id and answer='Si') then
   raise exception 'Solo se puede convocar a jugadores que hayan respondido Sí.';
 end if;
 return new;
end $$;
drop trigger if exists callup_limit on public.callups;
create trigger callup_limit before insert or update on public.callups for each row execute function public.enforce_callup_limit();
