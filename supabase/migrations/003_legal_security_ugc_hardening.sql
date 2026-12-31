-- =============================================================================
-- TORNEI Multi-Sport — Legal, GDPR, Security & UGC Moderation Hardening
-- Migration: 003_legal_security_ugc_hardening
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. GDPR ART. 7(1) CONSENT & AGE CONFIRMATION AUDIT COLUMNS ON PROFILES
-- -----------------------------------------------------------------------------

alter table public.profiles
  add column if not exists legal_version text,
  add column if not exists terms_accepted_at timestamptz,
  add column if not exists privacy_accepted_at timestamptz,
  add column if not exists age_confirmed_at timestamptz;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
  v_legal_ver text;
  v_accepted_at timestamptz;
  v_age_ok boolean;
begin
  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Giocatore'
  );
  v_name := left(v_name, 32);

  v_legal_ver := nullif(trim(coalesce(new.raw_user_meta_data ->> 'legal_version', '')), '');
  v_age_ok := coalesce((new.raw_user_meta_data ->> 'age_14_confirmed')::boolean, false);
  begin
    v_accepted_at := nullif(trim(coalesce(new.raw_user_meta_data ->> 'legal_accepted_at', '')), '')::timestamptz;
  exception when others then
    v_accepted_at := null;
  end;

  insert into public.profiles (
    id, display_name, legal_version, terms_accepted_at, privacy_accepted_at, age_confirmed_at
  )
  values (
    new.id,
    v_name,
    v_legal_ver,
    case when v_legal_ver is not null then coalesce(v_accepted_at, now()) else null end,
    case when v_legal_ver is not null then coalesce(v_accepted_at, now()) else null end,
    case when v_age_ok then coalesce(v_accepted_at, now()) else null end
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 2. UGC USER BLOCKING TABLE (Apple Guideline 1.2 & Google Play UGC Policy)
-- -----------------------------------------------------------------------------

create table if not exists public.user_blocks (
  blocker_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null default '' check (char_length(reason) <= 160),
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  constraint user_blocks_not_self check (blocker_id <> blocked_id)
);

create index if not exists user_blocks_blocked_id_idx
  on public.user_blocks (blocked_id);

alter table public.user_blocks enable row level security;

revoke all on table public.user_blocks from public, anon;
grant select, insert, delete on table public.user_blocks to authenticated;

drop policy if exists "user_blocks_select_own" on public.user_blocks;
create policy "user_blocks_select_own"
  on public.user_blocks for select to authenticated
  using ((select auth.uid()) = blocker_id);

drop policy if exists "user_blocks_insert_own" on public.user_blocks;
create policy "user_blocks_insert_own"
  on public.user_blocks for insert to authenticated
  with check ((select auth.uid()) = blocker_id);

drop policy if exists "user_blocks_delete_own" on public.user_blocks;
create policy "user_blocks_delete_own"
  on public.user_blocks for delete to authenticated
  using ((select auth.uid()) = blocker_id);

-- -----------------------------------------------------------------------------
-- 3. EXTEND CONTENT_REPORTS FOR USER-LEVEL REPORTS + ANTI-SPAM RATE LIMIT
-- -----------------------------------------------------------------------------

alter table public.content_reports
  add column if not exists reported_user_id uuid references public.profiles(id) on delete set null;

create index if not exists content_reports_reported_user_id_idx
  on public.content_reports (reported_user_id);

create or replace function private.check_content_report_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_recent int;
begin
  select count(*) into v_recent
  from public.content_reports
  where reporter_id = new.reporter_id
    and created_at > now() - interval '1 hour';

  if v_recent >= 10 then
    raise exception 'Hai inviato troppe segnalazioni di recente. Riprova tra un''ora.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_content_reports_rate_limit on public.content_reports;
create trigger trg_content_reports_rate_limit
  before insert on public.content_reports
  for each row execute function private.check_content_report_rate_limit();

-- -----------------------------------------------------------------------------
-- 4. SERVER-SIDE OBJECTIONABLE CONTENT FILTER (Apple Guideline 1.2)
-- -----------------------------------------------------------------------------

create or replace function private.contains_objectionable_text(p_text text)
returns boolean
language sql
immutable
as $$
  select coalesce(p_text, '') ~* '\m(porcodio|dioporco|diocane|madonnaputtana|porcamadonna|vaffanculo|testadicazzo|figliodiputtana|frocio|negro|nigger|faggot|cunt|kike|chink|spic|retard|nazi|hitler|kill\s+yourself|kys|child\s*porn|pedofil|stupro|rape)\M';
$$;

create or replace function private.enforce_clean_profile_text()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if private.contains_objectionable_text(new.display_name) then
    raise exception 'Nickname non consentito dalle linee guida della community.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_profiles_clean_text on public.profiles;
create trigger trg_profiles_clean_text
  before insert or update of display_name on public.profiles
  for each row execute function private.enforce_clean_profile_text();

create or replace function private.enforce_clean_team_text()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if private.contains_objectionable_text(new.name)
     or private.contains_objectionable_text(new.description) then
    raise exception 'Nome o descrizione TEAM non consentiti dalle linee guida della community.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_teams_clean_text on public.teams;
create trigger trg_teams_clean_text
  before insert or update of name, description on public.teams
  for each row execute function private.enforce_clean_team_text();

-- -----------------------------------------------------------------------------
-- 5. CLOSE PII / EMAIL ENUMERATION LEAKS & AVATAR URL HARDENING (GDPR ART. 32)
-- -----------------------------------------------------------------------------

-- Do NOT expose invited stranger's profile/photo before they accept the invite!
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
  where ti.invited_user_id = (select auth.uid())
    and ti.status = 'pending'
    and ti.invited_by is not null;
$$;

-- Restrict avatar_url exclusively to this project's own Supabase avatars bucket
alter table public.profiles drop constraint if exists profiles_avatar_url_domain_check;
alter table public.profiles
  add constraint profiles_avatar_url_domain_check
  check (
    avatar_url is null
    or avatar_url ~ '^https://bnbyqyaiggqivyugfqpr\.supabase\.co/storage/v1/object/public/avatars/users/[0-9a-f-]{36}/avatar\.(webp|jpg|jpeg|png)(\?v=[0-9]+)?$'
  );

alter table public.teams drop constraint if exists teams_avatar_url_domain_check;
alter table public.teams
  add constraint teams_avatar_url_domain_check
  check (
    avatar_url is null
    or avatar_url ~ '^https://bnbyqyaiggqivyugfqpr\.supabase\.co/storage/v1/object/public/avatars/teams/[0-9a-f-]{36}/avatar\.(webp|jpg|jpeg|png)(\?v=[0-9]+)?$'
  );

-- Prevent anonymous/non-owner listing of storage.objects in avatars bucket
-- (Public bucket URLs /storage/v1/object/public/avatars/... continue working directly!)
drop policy if exists "avatars_public_read" on storage.objects;
drop policy if exists "avatars_authenticated_own_select" on storage.objects;
create policy "avatars_authenticated_own_select"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'avatars'
    and (
      ((storage.foldername(name))[1] = 'users' and (storage.foldername(name))[2] = (select auth.uid())::text)
      or ((storage.foldername(name))[1] = 'teams' and (storage.foldername(name))[2]::uuid in (select private.user_admin_team_ids()))
    )
  );

-- Anti-enumeration, anti-spam & block-aware invite_user_to_team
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
  v_is_email boolean := position('@' in v_ident) > 0;
  v_recent_invites int;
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

  -- Rate limit: max 20 invites per hour per user
  select count(*) into v_recent_invites
  from public.team_invites
  where invited_by = v_uid and created_at > now() - interval '1 hour';
  if v_recent_invites >= 20 then
    return jsonb_build_object('ok', false, 'error', 'Hai raggiunto il limite orario di inviti. Condividi il codice TEAM oppure riprova più tardi.');
  end if;

  if v_is_email then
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

  -- If already in this team, caller already sees roster so it's safe to inform
  if v_target_id is not null and exists (
    select 1 from public.team_members
    where team_id = p_team_id and user_id = v_target_id
  ) then
    return jsonb_build_object('ok', false, 'error', v_target_name || ' fa già parte del TEAM!');
  end if;

  -- Respect recipient user blocks without revealing block status
  if v_target_id is not null and not exists (
    select 1 from public.user_blocks
    where blocker_id = v_target_id and blocked_id = v_uid
  ) then
    insert into public.team_invites (team_id, invited_user_id, invited_by, status)
    values (p_team_id, v_target_id, v_uid, 'pending')
    on conflict (team_id, invited_user_id) where status = 'pending' do nothing;
  end if;

  -- Neutral response prevents email/account enumeration (GDPR Art. 32)
  return jsonb_build_object(
    'ok', true,
    'neutral', true,
    'message', 'Se l''utente è registrato, riceverà l''invito nella propria app.'
  );
end;
$$;

revoke all on function public.invite_user_to_team(uuid, text) from public, anon;
grant execute on function public.invite_user_to_team(uuid, text) to authenticated;

-- -----------------------------------------------------------------------------
-- 6. PROTECT TEAM_TOURNAMENTS.CREATED_BY FROM TAMPERING
-- -----------------------------------------------------------------------------

create or replace function private.prevent_tournament_creator_tamper()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.created_by is distinct from old.created_by then
    if not exists (
      select 1 from public.team_members
      where team_id = old.team_id and user_id = (select auth.uid()) and role = 'admin'
    ) then
      raise exception 'Solo un Admin può modificare la titolarità di un torneo archiviato.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_team_tournaments_protect_creator on public.team_tournaments;
create trigger trg_team_tournaments_protect_creator
  before update on public.team_tournaments
  for each row execute function private.prevent_tournament_creator_tamper();

-- -----------------------------------------------------------------------------
-- 7. HELPER RPC FOR COMPLETE SOLO-TEAM AVATAR CLEANUP ON ACCOUNT DELETION
-- -----------------------------------------------------------------------------

create or replace function public.get_my_solo_team_ids()
returns uuid[]
language sql
security definer
set search_path = ''
stable
as $$
  select coalesce(array_agg(tm.team_id), array[]::uuid[])
  from public.team_members tm
  where tm.user_id = (select auth.uid())
    and not exists (
      select 1 from public.team_members tm2
      where tm2.team_id = tm.team_id and tm2.user_id <> (select auth.uid())
    );
$$;

revoke all on function public.get_my_solo_team_ids() from public, anon;
grant execute on function public.get_my_solo_team_ids() to authenticated;
