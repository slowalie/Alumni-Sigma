-- Totaux affichés sur l'accueil public : uniquement des agrégats, jamais d'info individuelle.
create function public.network_stats()
returns table (alumni int, countries int, promos int, promo_min int, promo_max int)
language sql stable security definer set search_path = '' as $$
  select count(*)::int,
         count(distinct lower(trim(country)))::int,
         count(distinct promo)::int,
         min(promo),
         max(promo)
  from public.profiles
  where status = 'verified';
$$;

revoke execute on function public.network_stats from public;
grant execute on function public.network_stats to anon, authenticated;
