-- Vérifie les règles d'accès de la phase 1. Lancer : npx supabase test db
begin;
select plan(9);

-- 3 comptes : admin, vérifié, en attente (le trigger crée les profils).
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@test.local', '{"first_name":"Ada","last_name":"Admin","promo":"2015"}'),
  ('00000000-0000-0000-0000-00000000000b', 'verif@test.local', '{"first_name":"Vé","last_name":"Rifié","promo":"2018"}'),
  ('00000000-0000-0000-0000-00000000000c', 'wait@test.local',  '{"first_name":"At","last_name":"Tente","promo":"2020"}');
update public.profiles set role = 'admin', status = 'verified' where id = '00000000-0000-0000-0000-00000000000a';
update public.profiles set status = 'verified' where id = '00000000-0000-0000-0000-00000000000b';

select is((select promo from public.profiles where id = '00000000-0000-0000-0000-00000000000c'), 2020, 'trigger : profil créé depuis le formulaire');

set local role authenticated;

-- En attente : ne voit que lui-même, ne peut pas s'auto-valider.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000c"}', true);
select is((select count(*)::int from public.profiles where id::text like '00000000-0000-0000-0000-00000000000_'), 1, 'en attente : ne voit que son profil');
select throws_ok($$update public.profiles set status = 'verified' where id = auth.uid()$$, '42501', null, 'en attente : ne peut pas modifier son statut');
select throws_ok($$select public.verify_profile('00000000-0000-0000-0000-00000000000c')$$, 'P0001', null, 'en attente : ne peut pas appeler verify_profile');
update public.profiles set city = 'Lyon' where id = auth.uid();
select is((select city from public.profiles where id = auth.uid()), 'Lyon', 'en attente : peut modifier ses infos');

-- Vérifié : voit les vérifiés + lui-même, pas les comptes en attente.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b"}', true);
select is((select count(*)::int from public.profiles where id::text like '00000000-0000-0000-0000-00000000000_'), 2, 'vérifié : voit les 2 vérifiés, pas le compte en attente');
select throws_ok($$select public.set_role('00000000-0000-0000-0000-00000000000c', 'admin')$$, 'P0001', null, 'vérifié : ne peut pas changer de rôle');

-- Admin : voit tout et valide.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a"}', true);
select is((select count(*)::int from public.profiles where id::text like '00000000-0000-0000-0000-00000000000_'), 3, 'admin : voit tout');
select public.verify_profile('00000000-0000-0000-0000-00000000000c');
select is((select status from public.profiles where id = '00000000-0000-0000-0000-00000000000c'), 'verified', 'admin : valide un compte');

select * from finish();
rollback;
