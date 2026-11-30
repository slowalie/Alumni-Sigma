-- Vérifie les règles d'accès (phases 1 et 2, totaux publics). Lancer : npx supabase test db
begin;
select plan(20);

-- 3 comptes : admin, vérifié, en attente (le trigger crée les profils).
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@test.local', '{"first_name":"Ada","last_name":"Admin","promo":"2015"}'),
  ('00000000-0000-0000-0000-00000000000b', 'verif@test.local', '{"first_name":"Vé","last_name":"Rifié","promo":"2018"}'),
  ('00000000-0000-0000-0000-00000000000c', 'wait@test.local',  '{"first_name":"At","last_name":"Tente","promo":"2020"}');
update public.profiles set role = 'admin', status = 'verified' where id = '00000000-0000-0000-0000-00000000000a';
update public.profiles set status = 'verified' where id = '00000000-0000-0000-0000-00000000000b';

select is((select promo from public.profiles where id = '00000000-0000-0000-0000-00000000000c'), 2020, 'trigger : profil créé depuis le formulaire');

-- Visiteur non connecté : les totaux, rien d'autre.
set local role anon;
select lives_ok($$select * from public.network_stats()$$, 'anon : peut lire les totaux');
select is((select count(*)::int from public.profiles), 0, 'anon : ne lit aucun profil');
reset role;

set local role authenticated;

-- En attente : ne voit que lui-même, ne peut ni s'auto-valider, ni voir l'annuaire, ni contacter.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000c"}', true);
select is((select count(*)::int from public.profiles where id::text like '00000000-0000-0000-0000-00000000000_'), 1, 'en attente : ne voit que son profil');
select throws_ok($$update public.profiles set status = 'verified' where id = auth.uid()$$, '42501', null, 'en attente : ne peut pas modifier son statut');
select throws_ok($$select public.verify_profile('00000000-0000-0000-0000-00000000000c')$$, 'P0001', null, 'en attente : ne peut pas appeler verify_profile');
update public.profiles set city = 'Lyon' where id = auth.uid();
select is((select city from public.profiles where id = auth.uid()), 'Lyon', 'en attente : peut modifier ses infos');
select is((select count(*)::int from public.directory()), 0, 'en attente : annuaire vide');
select throws_ok($$select public.log_contact('00000000-0000-0000-0000-00000000000a')$$, 'P0001', null, 'en attente : ne peut pas contacter');

-- Vérifié : masque son domaine, ne lit que lui-même dans la table, contact limité.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b"}', true);
update public.profiles set field = 'Secret', visibility = '{"field": false}' where id = auth.uid();
select is((select count(*)::int from public.profiles where id::text like '00000000-0000-0000-0000-00000000000_'), 1, 'vérifié : ne lit que son profil dans la table');
select throws_ok($$select public.set_role('00000000-0000-0000-0000-00000000000c', 'admin')$$, 'P0001', null, 'vérifié : ne peut pas changer de rôle');
select throws_ok($$select public.log_contact('00000000-0000-0000-0000-00000000000c')$$, 'P0001', null, 'vérifié : ne peut pas contacter un compte en attente');
select throws_ok($$select public.log_contact(auth.uid())$$, 'P0001', null, 'vérifié : ne peut pas se contacter lui-même');
select is((select count(*)::int from (select public.log_contact('00000000-0000-0000-0000-00000000000a') from generate_series(1, 10)) s), 10, 'vérifié : peut envoyer 10 messages par jour');
select throws_ok($$select public.log_contact('00000000-0000-0000-0000-00000000000a')$$, 'P0001', null, 'vérifié : le 11e message du jour est refusé');

-- Admin : voit tout dans la table ; dans l'annuaire, la visibilité s'applique aussi à lui.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a"}', true);
select is((select count(*)::int from public.profiles where id::text like '00000000-0000-0000-0000-00000000000_'), 3, 'admin : voit tout');
select is((select field from public.directory() where id = '00000000-0000-0000-0000-00000000000b'), null, 'annuaire : un champ masqué n''apparaît pas');
select is((select count(*)::int from public.directory() where id::text like '00000000-0000-0000-0000-00000000000_'), 2, 'annuaire : uniquement les vérifiés');
select is((select alumni from public.network_stats()), (select count(*)::int from public.profiles where status = 'verified'), 'totaux : les comptes en attente ne comptent pas');
select public.verify_profile('00000000-0000-0000-0000-00000000000c');
select is((select status from public.profiles where id = '00000000-0000-0000-0000-00000000000c'), 'verified', 'admin : valide un compte');

select * from finish();
rollback;
