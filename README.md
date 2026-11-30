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

## Identité visuelle : « De Lomé au monde »

Tout part du blason SIGMA : l'accueil reprend sa composition (Σ, arcs orange, couronne de lauriers), avec un point par pays où vivent des anciens.

- **Couleurs** (`src/app/globals.css`) : pétrole `#1F6980` (lauriers), orange `#DA593D` (arcs), gris-brun `#47473D` (Σ),
  sur un papier `#FAF9F6`. L'orange sert aux traits et grands éléments ; le petit texte orange utilise `#B8432A` (contraste AA).
- **Polices** : Montserrat (celle du site officiel), en extra-gras pour les titres ; IBM Plex Mono pour les petites étiquettes.
- **Motifs** : listes en registre séparées par des filets (pas de cartes), lien de menu actif entre parenthèses orange,
  compteurs précédés d'un Σ (la somme des anciens).
- Mode clair et mode sombre (selon le réglage de l'appareil).

### Blason officiel (accord du lycée à obtenir)

Le blason est utilisé en local en attendant l'accord du lycée. Source : `../design/logo/SIGMA-Logo.png`.
Fichiers qui en dérivent : `public/brand/embleme.png`, `src/app/icon.png`, `src/app/apple-icon.png`.

Si le lycée refuse : passer `OFFICIAL_EMBLEM` à `false` dans `src/components/brand.tsx` et supprimer ces trois fichiers.
Le site affiche alors la marque « ( Σ ) » dérivée. L'illustration de l'accueil (`src/app/signal.tsx`) reprend
aussi la composition du blason (Σ, arcs, lauriers) : à revoir dans ce cas.

## Structure

- `supabase/migrations/` : schéma (profils, vérifications, RLS, annuaire, totaux publics)
- `src/proxy.ts` : rafraîchit la session Supabase
- `src/components/` : marque (blason, logo texte) et lien de menu
- `src/lib/stats.ts` : totaux de l'accueil, mis en cache une heure
- `src/app/` : accueil (`page.tsx`, `signal.tsx`), `inscription`, `connexion`, `profil`, `annuaire`, `admin`
