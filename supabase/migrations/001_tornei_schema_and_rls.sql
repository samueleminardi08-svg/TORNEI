-- =============================================================================
-- TORNEI Multi-Sport — Personal Accounts, Multi-TEAM & Live Realtime Sync
-- Migration: 001_tornei_schema_and_rls
-- =============================================================================

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- -----------------------------------------------------------------------------
-- 1. TABLES
-- -----------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 1 and 32),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_display_name_lower_idx
  on public.profiles (lower(display_name));

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 40),
  description text not null default '' check (char_length(description) <= 160),
  avatar_url text,
  default_sport text check (default_sport is null or default_sport in ('mini_tennis', 'ping_pong', 'beach_tennis')),
  invite_code text unique not null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists teams_created_by_idx on public.teams (created_by);

create table if not exists public.team_members (
  team_id uuid not null references public.teams(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('admin', 'member')),
  joined_at timestamptz not null default now(),
  primary key (team_id, user_id)
);

create index if not exists team_members_user_id_idx on public.team_members (user_id);

create table if not exists public.team_invites (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  invited_user_id uuid not null references public.profiles(id) on delete cascade,
  invited_by uuid references public.profiles(id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now()
);

create unique index if not exists team_invites_pending_uniq
  on public.team_invites (team_id, invited_user_id)
  where status = 'pending';
create index if not exists team_invites_invited_user_idx on public.team_invites (invited_user_id);
create index if not exists team_invites_team_id_idx on public.team_invites (team_id);
create index if not exists team_invites_invited_by_idx on public.team_invites (invited_by);

create table if not exists public.team_live_state (
  team_id uuid primary key references public.teams(id) on delete cascade,
  state_json jsonb not null default '{}'::jsonb,
  version bigint not null default 1,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

create index if not exists team_live_state_updated_by_idx on public.team_live_state (updated_by);

create table if not exists public.team_tournaments (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  client_id bigint,
  name text not null default '',
  sport text not null check (sport in ('mini_tennis', 'ping_pong', 'beach_tennis')),
  sport_config jsonb,
  play_mode text not null default 'singles',
  tournament_format text not null default 'round_robin',
  played_date text not null,
  standings jsonb not null default '[]'::jsonb,
  matches jsonb not null default '[]'::jsonb,
  matches_count integer not null default 0,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists team_tournaments_team_created_idx
  on public.team_tournaments (team_id, created_at desc);
create index if not exists team_tournaments_created_by_idx
  on public.team_tournaments (created_by);
create unique index if not exists team_tournaments_team_client_uniq
  on public.team_tournaments (team_id, client_id)
  where client_id is not null;

create table if not exists public.personal_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state_json jsonb not null default '{}'::jsonb,
  history_json jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 2. PRIVATE HELPER FUNCTIONS (NON-EXPOSED SCHEMA, ANTI-RECURSION RLS)
-- -----------------------------------------------------------------------------

create or replace function private.generate_invite_code()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  chars constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code text;
  i integer;
  candidate text;
begin
  loop
    code := '';
    for i in 1..5 loop
      code := code || substr(chars, 1 + floor(random() * length(chars))::int, 1);
    end loop;
    candidate := 'TEAM-' || code;
    exit when not exists (select 1 from public.teams where invite_code = candidate);
  end loop;
  return candidate;
end;
$$;

create or replace function private.user_team_ids()
returns setof uuid
language sql
security definer
set search_path = ''
stable
as $$
  select team_id from public.team_members
  where user_id = (select auth.uid());
$$;

create or replace function private.user_admin_team_ids()
returns setof uuid
language sql
security definer
set search_path = ''
stable
as $$
  select team_id from public.team_members
  where user_id = (select auth.uid()) and role = 'admin';
$$;

create or replace function private.user_invited_team_ids()
returns setof uuid
language sql
security definer
set search_path = ''
stable
as $$
  select team_id from public.team_invites
  where invited_user_id = (select auth.uid()) and status = 'pending';
$$;

create or replace function private.visible_profile_ids()
returns setof uuid
language sql
security definer
set search_path = ''
stable
as $$
  select (select auth.uid())
  union
  select tm.user_id
  from public.team_members tm
  where tm.team_id in (select private.user_team_ids())
  union
  select ti.invited_by
  from public.team_invites ti
  where ti.invited_user_id = (select auth.uid()) and ti.status = 'pending' and ti.invited_by is not null
  union
  select ti.invited_user_id
  from public.team_invites ti
  where ti.team_id in (select private.user_team_ids()) and ti.status = 'pending';
$$;

revoke all on function private.generate_invite_code() from public, anon, authenticated;
revoke all on function private.user_team_ids() from public, anon;
revoke all on function private.user_admin_team_ids() from public, anon;
revoke all on function private.user_invited_team_ids() from public, anon;
revoke all on function private.visible_profile_ids() from public, anon;

grant execute on function private.user_team_ids() to authenticated;
grant execute on function private.user_admin_team_ids() to authenticated;
grant execute on function private.user_invited_team_ids() to authenticated;
grant execute on function private.visible_profile_ids() to authenticated;

-- -----------------------------------------------------------------------------
-- 3. AUTO-PROFILE TRIGGER ON AUTH.USERS SIGNUP
-- -----------------------------------------------------------------------------

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
begin
  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Giocatore'
  );
  v_name := left(v_name, 32);

  insert into public.profiles (id, display_name)
  values (new.id, v_name)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- -----------------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY & EXPLICIT GRANTS
-- -----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.team_invites enable row level security;
alter table public.team_live_state enable row level security;
alter table public.team_tournaments enable row level security;
alter table public.personal_state enable row level security;

revoke all on table public.profiles from anon, authenticated;
revoke all on table public.teams from anon, authenticated;
revoke all on table public.team_members from anon, authenticated;
revoke all on table public.team_invites from anon, authenticated;
revoke all on table public.team_live_state from anon, authenticated;
revoke all on table public.team_tournaments from anon, authenticated;
revoke all on table public.personal_state from anon, authenticated;

grant select, insert, update on table public.profiles to authenticated;
grant select, update, delete on table public.teams to authenticated;
grant select, update, delete on table public.team_members to authenticated;
grant select, delete on table public.team_invites to authenticated;
grant select, update on table public.team_live_state to authenticated;
grant select, insert, update, delete on table public.team_tournaments to authenticated;
grant select, insert, update, delete on table public.personal_state to authenticated;

-- profiles policies
create policy "profiles_select_visible"
  on public.profiles for select to authenticated
  using (id in (select private.visible_profile_ids()));

create policy "profiles_insert_own"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles_update_own"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- teams policies
create policy "teams_select_member_or_invited"
  on public.teams for select to authenticated
  using (
    id in (select private.user_team_ids())
    or id in (select private.user_invited_team_ids())
  );

create policy "teams_update_admin"
  on public.teams for update to authenticated
  using (id in (select private.user_admin_team_ids()))
  with check (id in (select private.user_admin_team_ids()));

create policy "teams_delete_admin"
  on public.teams for delete to authenticated
  using (id in (select private.user_admin_team_ids()));

-- team_members policies
create policy "team_members_select_member"
  on public.team_members for select to authenticated
  using (team_id in (select private.user_team_ids()));

create policy "team_members_update_admin"
  on public.team_members for update to authenticated
  using (team_id in (select private.user_admin_team_ids()))
  with check (team_id in (select private.user_admin_team_ids()));

create policy "team_members_delete_self_or_admin"
  on public.team_members for delete to authenticated
  using (
    user_id = (select auth.uid())
    or team_id in (select private.user_admin_team_ids())
  );

-- team_invites policies
create policy "team_invites_select_own_or_team"
  on public.team_invites for select to authenticated
  using (
    invited_user_id = (select auth.uid())
    or team_id in (select private.user_team_ids())
  );

create policy "team_invites_delete_own_or_admin"
  on public.team_invites for delete to authenticated
  using (
    invited_user_id = (select auth.uid())
    or team_id in (select private.user_admin_team_ids())
  );

-- team_live_state policies
create policy "team_live_state_select_member"
  on public.team_live_state for select to authenticated
  using (team_id in (select private.user_team_ids()));

create policy "team_live_state_update_member"
  on public.team_live_state for update to authenticated
  using (team_id in (select private.user_team_ids()))
  with check (team_id in (select private.user_team_ids()));

-- team_tournaments policies
create policy "team_tournaments_select_member"
  on public.team_tournaments for select to authenticated
  using (team_id in (select private.user_team_ids()));

create policy "team_tournaments_insert_member"
  on public.team_tournaments for insert to authenticated
  with check (
    team_id in (select private.user_team_ids())
    and (created_by is null or created_by = (select auth.uid()))
  );

create policy "team_tournaments_update_member"
  on public.team_tournaments for update to authenticated
  using (team_id in (select private.user_team_ids()))
  with check (team_id in (select private.user_team_ids()));

create policy "team_tournaments_delete_admin_or_creator"
  on public.team_tournaments for delete to authenticated
  using (
    team_id in (select private.user_admin_team_ids())
    or (team_id in (select private.user_team_ids()) and created_by = (select auth.uid()))
  );

-- personal_state policies
create policy "personal_state_select_own"
  on public.personal_state for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "personal_state_insert_own"
  on public.personal_state for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "personal_state_update_own"
  on public.personal_state for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "personal_state_delete_own"
  on public.personal_state for delete to authenticated
  using ((select auth.uid()) = user_id);

-- -----------------------------------------------------------------------------
-- 5. SAFE RPC FUNCTIONS FOR ATOMIC MULTI-TABLE & ANTI-CONFLICT OPERATIONS
-- -----------------------------------------------------------------------------

create or replace function public.create_team(
  p_name text,
  p_description text default '',
  p_default_sport text default null
)
returns public.teams
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_team public.teams;
  v_clean_name text := trim(coalesce(p_name, ''));
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;
  if char_length(v_clean_name) < 2 or char_length(v_clean_name) > 40 then
    raise exception 'Il nome del TEAM deve avere tra 2 e 40 caratteri';
  end if;

  -- Ensure caller profile exists
  insert into public.profiles (id, display_name)
  values (v_uid, 'Giocatore')
  on conflict (id) do nothing;

  insert into public.teams (name, description, default_sport, invite_code, created_by)
  values (
    v_clean_name,
    left(trim(coalesce(p_description, '')), 160),
    case when p_default_sport in ('mini_tennis', 'ping_pong', 'beach_tennis') then p_default_sport else null end,
    private.generate_invite_code(),
    v_uid
  )
  returning * into v_team;

  insert into public.team_members (team_id, user_id, role)
  values (v_team.id, v_uid, 'admin');

  insert into public.team_live_state (team_id, state_json, version, updated_by)
  values (v_team.id, '{}'::jsonb, 1, v_uid);

  return v_team;
end;
$$;

create or replace function public.join_team_by_code(p_code text)
returns public.teams
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_norm text := upper(trim(coalesce(p_code, '')));
  v_team public.teams;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;
  if v_norm not like 'TEAM-%' and char_length(v_norm) = 5 then
    v_norm := 'TEAM-' || v_norm;
  end if;

  select * into v_team from public.teams where invite_code = v_norm;
  if not found then
    raise exception 'Codice TEAM non trovato o scaduto';
  end if;

  insert into public.profiles (id, display_name)
  values (v_uid, 'Giocatore')
  on conflict (id) do nothing;

  insert into public.team_members (team_id, user_id, role)
  values (v_team.id, v_uid, 'member')
  on conflict (team_id, user_id) do nothing;

  -- Resolve any pending invite for this user & team
  update public.team_invites
  set status = 'accepted'
  where team_id = v_team.id and invited_user_id = v_uid and status = 'pending';

  return v_team;
end;
$$;

create or replace function public.regenerate_team_code(p_team_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_new_code text;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;
  if not exists (
    select 1 from public.team_members
    where team_id = p_team_id and user_id = v_uid and role = 'admin'
  ) then
    raise exception 'Solo gli Admin possono rigenerare il codice invito';
  end if;

  v_new_code := private.generate_invite_code();
  update public.teams
  set invite_code = v_new_code, updated_at = now()
  where id = p_team_id;

  return v_new_code;
end;
$$;

create or replace function public.invite_user_to_team(
  p_team_id uuid,
  p_identifier text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_ident text := lower(trim(coalesce(p_identifier, '')));
  v_target_id uuid;
  v_target_name text;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;
  if char_length(v_ident) < 2 then
    raise exception 'Inserisci un nickname o una email valida';
  end if;
  if not exists (
    select 1 from public.team_members
    where team_id = p_team_id and user_id = v_uid
  ) then
    raise exception 'Non fai parte di questo TEAM';
  end if;

  -- Exact match on email first, then exact case-insensitive match on display_name
  if position('@' in v_ident) > 0 then
    select u.id, coalesce(p.display_name, split_part(u.email, '@', 1))
    into v_target_id, v_target_name
    from auth.users u
    left join public.profiles p on p.id = u.id
    where lower(u.email) = v_ident
    limit 1;
  else
    select p.id, p.display_name
    into v_target_id, v_target_name
    from public.profiles p
    where lower(p.display_name) = v_ident
    limit 1;
  end if;

  if v_target_id is null then
    return jsonb_build_object('ok', false, 'error', 'Utente non trovato. Controlla nickname o email (o condividi il codice TEAM).');
  end if;

  if exists (
    select 1 from public.team_members
    where team_id = p_team_id and user_id = v_target_id
  ) then
    return jsonb_build_object('ok', false, 'error', v_target_name || ' fa già parte del TEAM!');
  end if;

  insert into public.team_invites (team_id, invited_user_id, invited_by, status)
  values (p_team_id, v_target_id, v_uid, 'pending')
  on conflict (team_id, invited_user_id) where status = 'pending' do nothing;

  return jsonb_build_object('ok', true, 'display_name', v_target_name);
end;
$$;

create or replace function public.respond_team_invite(
  p_invite_id uuid,
  p_accept boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_inv public.team_invites;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select * into v_inv
  from public.team_invites
  where id = p_invite_id and invited_user_id = v_uid and status = 'pending';

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Invito non trovato o già gestito');
  end if;

  if p_accept then
    update public.team_invites set status = 'accepted' where id = v_inv.id;
    insert into public.team_members (team_id, user_id, role)
    values (v_inv.team_id, v_uid, 'member')
    on conflict (team_id, user_id) do nothing;
  else
    update public.team_invites set status = 'declined' where id = v_inv.id;
  end if;

  return jsonb_build_object('ok', true, 'team_id', v_inv.team_id, 'accepted', p_accept);
end;
$$;

create or replace function public.save_team_live_state(
  p_team_id uuid,
  p_state_json jsonb,
  p_expected_version bigint
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_cur public.team_live_state;
  v_new_ver bigint;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;
  if not exists (
    select 1 from public.team_members
    where team_id = p_team_id and user_id = v_uid
  ) then
    raise exception 'Non fai parte di questo TEAM';
  end if;

  select * into v_cur
  from public.team_live_state
  where team_id = p_team_id
  for update;

  if not found then
    insert into public.team_live_state (team_id, state_json, version, updated_by, updated_at)
    values (p_team_id, coalesce(p_state_json, '{}'::jsonb), 1, v_uid, now())
    returning version into v_new_ver;
    return jsonb_build_object('ok', true, 'conflict', false, 'version', v_new_ver);
  end if;

  if p_expected_version is not null and v_cur.version <> p_expected_version then
    return jsonb_build_object(
      'ok', false,
      'conflict', true,
      'version', v_cur.version,
      'state_json', v_cur.state_json,
      'updated_by', v_cur.updated_by,
      'updated_at', v_cur.updated_at
    );
  end if;

  update public.team_live_state
  set state_json = coalesce(p_state_json, '{}'::jsonb),
      version = v_cur.version + 1,
      updated_by = v_uid,
      updated_at = now()
  where team_id = p_team_id
  returning version into v_new_ver;

  return jsonb_build_object('ok', true, 'conflict', false, 'version', v_new_ver);
end;
$$;

create or replace function public.leave_team(p_team_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_role text;
  v_other_members int;
  v_other_admins int;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select role into v_role
  from public.team_members
  where team_id = p_team_id and user_id = v_uid;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Non fai parte di questo TEAM');
  end if;

  select count(*) into v_other_members
  from public.team_members
  where team_id = p_team_id and user_id <> v_uid;

  if v_other_members = 0 then
    delete from public.teams where id = p_team_id;
    return jsonb_build_object('ok', true, 'team_deleted', true);
  end if;

  if v_role = 'admin' then
    select count(*) into v_other_admins
    from public.team_members
    where team_id = p_team_id and user_id <> v_uid and role = 'admin';
    if v_other_admins = 0 then
      return jsonb_build_object('ok', false, 'error', 'Nomina prima un altro Admin prima di uscire dal TEAM.');
    end if;
  end if;

  delete from public.team_members
  where team_id = p_team_id and user_id = v_uid;

  return jsonb_build_object('ok', true, 'team_deleted', false);
end;
$$;

revoke all on function public.create_team(text, text, text) from public, anon;
revoke all on function public.join_team_by_code(text) from public, anon;
revoke all on function public.regenerate_team_code(uuid) from public, anon;
revoke all on function public.invite_user_to_team(uuid, text) from public, anon;
revoke all on function public.respond_team_invite(uuid, boolean) from public, anon;
revoke all on function public.save_team_live_state(uuid, jsonb, bigint) from public, anon;
revoke all on function public.leave_team(uuid) from public, anon;

grant execute on function public.create_team(text, text, text) to authenticated;
grant execute on function public.join_team_by_code(text) to authenticated;
grant execute on function public.regenerate_team_code(uuid) to authenticated;
grant execute on function public.invite_user_to_team(uuid, text) to authenticated;
grant execute on function public.respond_team_invite(uuid, boolean) to authenticated;
grant execute on function public.save_team_live_state(uuid, jsonb, bigint) to authenticated;
grant execute on function public.leave_team(uuid) to authenticated;

-- -----------------------------------------------------------------------------
-- 6. REALTIME PUBLICATION
-- -----------------------------------------------------------------------------

do $$
declare
  t text;
begin
  foreach t in array array['teams', 'team_members', 'team_invites', 'team_live_state', 'team_tournaments'] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- -----------------------------------------------------------------------------
-- 7. STORAGE BUCKET & RLS POLICIES (AVATARS: USERS & TEAMS)
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 524288, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "avatars_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'avatars');

create policy "avatars_user_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = 'users'
    and (storage.foldername(name))[2] = (select auth.uid())::text
  );

create policy "avatars_user_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = 'users'
    and (storage.foldername(name))[2] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = 'users'
    and (storage.foldername(name))[2] = (select auth.uid())::text
  );

create policy "avatars_user_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = 'users'
    and (storage.foldername(name))[2] = (select auth.uid())::text
  );

create policy "avatars_team_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = 'teams'
    and (storage.foldername(name))[2]::uuid in (select private.user_admin_team_ids())
  );

create policy "avatars_team_admin_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = 'teams'
    and (storage.foldername(name))[2]::uuid in (select private.user_admin_team_ids())
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = 'teams'
    and (storage.foldername(name))[2]::uuid in (select private.user_admin_team_ids())
  );

create policy "avatars_team_admin_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = 'teams'
    and (storage.foldername(name))[2]::uuid in (select private.user_admin_team_ids())
  );
