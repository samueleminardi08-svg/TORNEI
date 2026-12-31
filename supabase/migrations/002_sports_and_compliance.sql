-- =============================================================================
-- TORNEI Multi-Sport — Expanded Sports Catalog (35+ Sports + Custom)
-- & Play Store / App Store Compliance (UGC Content Reports + Account Deletion)
-- Migration: 002_sports_and_compliance
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. RELAX RIGID 3-SPORT CHECK CONSTRAINTS TO VALIDATED SPORT SLUGS
-- -----------------------------------------------------------------------------

do $$
declare
  v_con record;
begin
  for v_con in
    select conname
    from pg_constraint
    where conrelid = 'public.teams'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%default_sport%'
  loop
    execute format('alter table public.teams drop constraint if exists %I', v_con.conname);
  end loop;

  for v_con in
    select conname
    from pg_constraint
    where conrelid = 'public.team_tournaments'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%sport%'
  loop
    execute format('alter table public.team_tournaments drop constraint if exists %I', v_con.conname);
  end loop;
end;
$$;

alter table public.teams
  add constraint teams_default_sport_slug_check
  check (default_sport is null or default_sport ~ '^[a-z0-9_]{2,40}$');

alter table public.team_tournaments
  add constraint team_tournaments_sport_slug_check
  check (sport ~ '^[a-z0-9_]{2,40}$');

-- Update create_team RPC to accept any valid sport slug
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
  v_clean_sport text := lower(trim(coalesce(p_default_sport, '')));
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
    case when v_clean_sport ~ '^[a-z0-9_]{2,40}$' then v_clean_sport else null end,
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

revoke all on function public.create_team(text, text, text) from public, anon;
grant execute on function public.create_team(text, text, text) to authenticated;

-- -----------------------------------------------------------------------------
-- 2. UGC CONTENT REPORTS TABLE (Apple Guideline 1.2 & Google Play UGC Policy)
-- -----------------------------------------------------------------------------

create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  team_id uuid references public.teams(id) on delete set null,
  target_name text not null default '' check (char_length(target_name) <= 80),
  reason text not null check (reason in ('offensive_name', 'inappropriate_avatar', 'harassment', 'spam', 'other')),
  details text not null default '' check (char_length(details) <= 500),
  status text not null default 'open' check (status in ('open', 'reviewed', 'resolved')),
  created_at timestamptz not null default now()
);

create index if not exists content_reports_reporter_id_idx
  on public.content_reports (reporter_id);
create index if not exists content_reports_team_id_idx
  on public.content_reports (team_id);

alter table public.content_reports enable row level security;

revoke all on table public.content_reports from public, anon;
grant select, insert on table public.content_reports to authenticated;

drop policy if exists "content_reports_insert_own" on public.content_reports;
create policy "content_reports_insert_own"
  on public.content_reports
  for insert
  to authenticated
  with check ((select auth.uid()) = reporter_id);

drop policy if exists "content_reports_select_own" on public.content_reports;
create policy "content_reports_select_own"
  on public.content_reports
  for select
  to authenticated
  using ((select auth.uid()) = reporter_id);

-- -----------------------------------------------------------------------------
-- 3. SELF-SERVICE ACCOUNT DELETION RPC (Apple 5.1.1(v) & Google Play Policy)
-- -----------------------------------------------------------------------------

create or replace function public.delete_my_account()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_team_rec record;
  v_other_count integer;
  v_other_admin_exists boolean;
  v_next_member uuid;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  -- Clean up solo teams or transfer admin role in shared teams so none are orphaned
  for v_team_rec in
    select team_id from public.team_members where user_id = v_uid
  loop
    select count(*) into v_other_count
    from public.team_members
    where team_id = v_team_rec.team_id and user_id <> v_uid;

    if v_other_count = 0 then
      delete from public.teams where id = v_team_rec.team_id;
    else
      select exists (
        select 1 from public.team_members
        where team_id = v_team_rec.team_id and user_id <> v_uid and role = 'admin'
      ) into v_other_admin_exists;

      if not v_other_admin_exists then
        select user_id into v_next_member
        from public.team_members
        where team_id = v_team_rec.team_id and user_id <> v_uid
        order by joined_at asc
        limit 1;

        if v_next_member is not null then
          update public.team_members
          set role = 'admin'
          where team_id = v_team_rec.team_id and user_id = v_next_member;
        end if;
      end if;
    end if;
  end loop;

  -- Permanently erase auth.users record (cascades profiles, memberships, invites, personal_state, reports, sessions)
  delete from auth.users where id = v_uid;

  return jsonb_build_object('ok', true, 'deleted_user_id', v_uid);
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
