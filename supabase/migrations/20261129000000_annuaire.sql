-- Phase 2 : annuaire avec visibilité champ par champ, et contact relayé.

-- Les vérifiés ne lisent plus la table directement (sinon ils verraient les champs masqués) :
-- ils passent par directory(), qui applique la visibilité.
drop policy "profiles: vérifiés entre eux" on public.profiles;

-- visibility = {"city": false, "field": false, "bio": false} ; une clé absente = visible.
create function public.directory()
returns table (id uuid, first_name text, last_name text, promo int, serie text,
               country text, city text, field text, bio text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.first_name, p.last_name, p.promo, p.serie, p.country,
    case when coalesce((p.visibility->>'city')::boolean, true) then p.city end,
    case when coalesce((p.visibility->>'field')::boolean, true) then p.field end,
    case when coalesce((p.visibility->>'bio')::boolean, true) then p.bio end
  from public.profiles p
  where public.is_verified() and p.status = 'verified'
  order by p.promo desc nulls last, p.last_name, p.first_name;
$$;

-- Journal des contacts : sert à limiter les abus. Aucun accès direct (RLS sans policy).
create table public.contact_messages (
  id bigint generated always as identity primary key,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;
create index on public.contact_messages (sender_id, created_at);

-- Autorise (ou refuse) un contact et l'enregistre. L'email part ensuite côté serveur.
create function public.log_contact(target uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_verified() then raise exception 'réservé aux alumni vérifiés'; end if;
  if target = auth.uid() then raise exception 'tu ne peux pas te contacter toi-même'; end if;
  if not exists (select 1 from public.profiles where id = target and status = 'verified') then
    raise exception 'destinataire introuvable';
  end if;
  if (select count(*) from public.contact_messages
      where sender_id = auth.uid() and created_at > now() - interval '1 day') >= 10 then
    raise exception 'limite de 10 messages par jour atteinte, réessaie demain';
  end if;
  insert into public.contact_messages (sender_id, recipient_id) values (auth.uid(), target);
end $$;

revoke execute on function public.directory, public.log_contact from public, anon;
grant execute on function public.directory, public.log_contact to authenticated;
