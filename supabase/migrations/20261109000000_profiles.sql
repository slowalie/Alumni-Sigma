-- Phase 1 : profils alumni, vérification et rôles.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  promo int check (promo between 1950 and 2100), -- année du bac
  serie text,
  country text,
  city text,
  field text, -- études ou métier
  bio text,
  visibility jsonb not null default '{}'::jsonb, -- réglages champ par champ (phase 2)
  status text not null default 'pending' check (status in ('pending', 'verified')),
  role text not null default 'alumni' check (role in ('alumni', 'contributor', 'organizer', 'admin')),
  created_at timestamptz not null default now()
);

create table public.verifications (
  id bigint generated always as identity primary key,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  verified_by uuid references public.profiles (id) on delete set null,
  method text not null default 'admin',
  verified_at timestamptz not null default now()
);

-- Profil créé automatiquement à l'inscription, à partir des métadonnées du formulaire.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare m jsonb := new.raw_user_meta_data;
begin
  insert into public.profiles (id, first_name, last_name, promo, serie, country, city, field)
  values (
    new.id,
    coalesce(m->>'first_name', ''),
    coalesce(m->>'last_name', ''),
    case when m->>'promo' ~ '^\d{4}$' then (m->>'promo')::int end,
    nullif(m->>'serie', ''),
    nullif(m->>'country', ''),
    nullif(m->>'city', ''),
    nullif(m->>'field', '')
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helpers (security definer pour éviter la récursion des policies sur profiles).
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create function public.is_verified() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and status = 'verified');
$$;

alter table public.profiles enable row level security;
alter table public.verifications enable row level security;

-- Lecture : son propre profil ; les vérifiés voient les vérifiés ; l'admin voit tout.
create policy "profiles: lire le sien" on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy "profiles: vérifiés entre eux" on public.profiles for select to authenticated
  using (status = 'verified' and (select public.is_verified()));
create policy "profiles: admin lit tout" on public.profiles for select to authenticated
  using ((select public.is_admin()));

-- Modification : uniquement son profil, et jamais status / role (droits par colonne).
create policy "profiles: modifier le sien" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (first_name, last_name, promo, serie, country, city, field, bio, visibility)
  on public.profiles to authenticated;

create policy "verifications: admin lit" on public.verifications for select to authenticated
  using ((select public.is_admin()));
revoke insert, update, delete on public.verifications from anon, authenticated;

-- Actions admin : seules portes d'entrée pour changer status / role.
create function public.verify_profile(target uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'réservé aux admins'; end if;
  update public.profiles set status = 'verified' where id = target and status = 'pending';
  if found then
    insert into public.verifications (profile_id, verified_by) values (target, auth.uid());
  end if;
end $$;

create function public.set_role(target uuid, new_role text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'réservé aux admins'; end if;
  if target = auth.uid() then raise exception 'impossible de changer son propre rôle'; end if;
  update public.profiles set role = new_role where id = target;
end $$;

revoke execute on function public.verify_profile, public.set_role, public.handle_new_user from public, anon;
grant execute on function public.verify_profile, public.set_role to authenticated;
