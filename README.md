# Alumni Sigma — site

Next.js 16 (App Router) + Supabase (Auth, Postgres, Row Level Security) + Tailwind.

## Lancer en local

Prérequis : Node 20+, Docker Desktop **démarré**.

```bash
npm install
npx supabase start        # base locale + Studio sur http://127.0.0.1:54323
npx supabase status       # copie l'URL API et la clé "Publishable" dans .env.local (voir .env.example)
npm run dev               # http://localhost:3000
```

En local, les emails de confirmation arrivent dans Mailpit : http://127.0.0.1:54324

## Devenir le premier admin

Inscris-toi sur le site, puis dans Studio > SQL Editor :

```sql
update public.profiles set role = 'admin', status = 'verified'
where id = (select id from auth.users where email = 'ton@email.com');
```

Comptes de test déjà créés dans la base locale (effacés par `npx supabase db reset`) :
`elie.test@test.local` / `sigma-local-test-2026` (admin) et `kofi.test@test.local` (sans mot de passe, sert juste d'inscrit).

## Tests des règles d'accès

```bash
npx supabase test db      # supabase/tests/rls.test.sql
```

## Structure

- `supabase/migrations/` : schéma (profils, vérifications, RLS, fonctions admin)
- `src/proxy.ts` : rafraîchit la session Supabase
- `src/app/inscription`, `connexion`, `profil`, `admin` : pages de la phase 1
