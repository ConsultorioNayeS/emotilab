-- EmotiLab · Esquema y seguridad de Supabase
-- Ejecutar completo en Supabase Dashboard → SQL Editor.
-- La clave anon es pública por diseño; la protección real es RLS:
-- cada cuenta solo puede leer/escribir filas con su propio user_id.
-- No actives sincronización en producción sin probar con dos cuentas.

create extension if not exists pgcrypto;

-- Bitácora SOS -------------------------------------------------------------
create table if not exists public.sos_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  situation text not null check (char_length(situation) between 1 and 160),
  tool text not null check (char_length(tool) between 1 and 160),
  before_score smallint not null check (before_score between 1 and 10),
  after_score smallint not null check (after_score between 1 and 10),
  completed boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Si la tabla ya existía de una versión anterior, completar columnas nuevas.
alter table public.sos_logs add column if not exists completed boolean not null default true;
alter table public.sos_logs add column if not exists updated_at timestamptz not null default now();
alter table public.sos_logs drop column if exists date_label;

create index if not exists sos_logs_user_created_idx
  on public.sos_logs (user_id, created_at desc);

-- Termómetro diario ---------------------------------------------------------
create table if not exists public.user_moods (
  user_id uuid not null references auth.users (id) on delete cascade,
  mood_date date not null,
  mood text not null check (mood in ('calm', 'tired', 'saturated', 'anxious')),
  updated_at timestamptz not null default now(),
  primary key (user_id, mood_date)
);

-- Contacto de confianza (solo si la persona autoriza guardarlo en su cuenta)
create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  trusted_contact_name text check (char_length(trusted_contact_name) <= 80),
  trusted_contact_phone text check (char_length(trusted_contact_phone) <= 32),
  updated_at timestamptz not null default now()
);

-- updated_at automático ------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists sos_logs_set_updated_at on public.sos_logs;
create trigger sos_logs_set_updated_at
  before update on public.sos_logs
  for each row execute function public.set_updated_at();

drop trigger if exists user_moods_set_updated_at on public.user_moods;
create trigger user_moods_set_updated_at
  before update on public.user_moods
  for each row execute function public.set_updated_at();

drop trigger if exists user_preferences_set_updated_at on public.user_preferences;
create trigger user_preferences_set_updated_at
  before update on public.user_preferences
  for each row execute function public.set_updated_at();

-- Row Level Security ---------------------------------------------------------
alter table public.sos_logs enable row level security;
alter table public.user_moods enable row level security;
alter table public.user_preferences enable row level security;

drop policy if exists "sos_logs_select_own" on public.sos_logs;
drop policy if exists "sos_logs_insert_own" on public.sos_logs;
drop policy if exists "sos_logs_update_own" on public.sos_logs;
drop policy if exists "sos_logs_delete_own" on public.sos_logs;
create policy "sos_logs_select_own" on public.sos_logs
  for select to authenticated using (auth.uid() = user_id);
create policy "sos_logs_insert_own" on public.sos_logs
  for insert to authenticated with check (auth.uid() = user_id);
create policy "sos_logs_update_own" on public.sos_logs
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "sos_logs_delete_own" on public.sos_logs
  for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "user_moods_select_own" on public.user_moods;
drop policy if exists "user_moods_insert_own" on public.user_moods;
drop policy if exists "user_moods_update_own" on public.user_moods;
drop policy if exists "user_moods_delete_own" on public.user_moods;
create policy "user_moods_select_own" on public.user_moods
  for select to authenticated using (auth.uid() = user_id);
create policy "user_moods_insert_own" on public.user_moods
  for insert to authenticated with check (auth.uid() = user_id);
create policy "user_moods_update_own" on public.user_moods
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "user_moods_delete_own" on public.user_moods
  for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "user_preferences_select_own" on public.user_preferences;
drop policy if exists "user_preferences_insert_own" on public.user_preferences;
drop policy if exists "user_preferences_update_own" on public.user_preferences;
drop policy if exists "user_preferences_delete_own" on public.user_preferences;
create policy "user_preferences_select_own" on public.user_preferences
  for select to authenticated using (auth.uid() = user_id);
create policy "user_preferences_insert_own" on public.user_preferences
  for insert to authenticated with check (auth.uid() = user_id);
create policy "user_preferences_update_own" on public.user_preferences
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "user_preferences_delete_own" on public.user_preferences
  for delete to authenticated using (auth.uid() = user_id);

-- Sin acceso anónimo a datos emocionales.
revoke all on public.sos_logs from anon;
revoke all on public.user_moods from anon;
revoke all on public.user_preferences from anon;
grant select, insert, update, delete on public.sos_logs to authenticated;
grant select, insert, update, delete on public.user_moods to authenticated;
grant select, insert, update, delete on public.user_preferences to authenticated;

-- Eliminar la propia cuenta (los datos caen por ON DELETE CASCADE) ----------
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if auth.uid() is null then
    raise exception 'No hay sesión activa';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public;
revoke all on function public.delete_my_account() from anon;
grant execute on function public.delete_my_account() to authenticated;

-- NOTA si sos_logs ya existía con id bigint/identity:
-- el cliente usa UUID. Haz respaldo y migra el tipo de id a uuid antes de
-- sincronizar; si no, la app mostrará error de sincronización y conservará
-- los datos en el dispositivo (no afirmará éxito falso).
