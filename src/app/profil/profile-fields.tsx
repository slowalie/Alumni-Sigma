type Values = {
  first_name?: string | null; last_name?: string | null; promo?: number | null; serie?: string | null;
  country?: string | null; city?: string | null; field?: string | null;
};

// Champs masquables dans l'annuaire, appliqués par public.directory() (migration 20261129000000_annuaire.sql).
export const VISIBLE = [["city", "Ville"], ["field", "Études ou métier"], ["bio", "Bio"]] as const;

// Champs partagés entre l'inscription et l'édition du profil.
export function ProfileFields({ v = {} }: { v?: Values }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="label">Prénom<input className="input" name="first_name" required defaultValue={v.first_name ?? ""} autoComplete="given-name" /></label>
        <label className="label">Nom<input className="input" name="last_name" required defaultValue={v.last_name ?? ""} autoComplete="family-name" /></label>
        <label className="label">Promo (année du bac)<input className="input" name="promo" required inputMode="numeric" pattern="\d{4}" placeholder="2019" defaultValue={v.promo ?? ""} /></label>
        <label className="label">Série<input className="input" name="serie" placeholder="C, D…" defaultValue={v.serie ?? ""} /></label>
        <label className="label">Pays actuel<input className="input" name="country" defaultValue={v.country ?? ""} autoComplete="country-name" /></label>
        <label className="label">Ville<input className="input" name="city" defaultValue={v.city ?? ""} /></label>
      </div>
      <label className="label">Études ou métier<input className="input" name="field" placeholder="Licence d'informatique, ingénieur civil…" defaultValue={v.field ?? ""} /></label>
    </>
  );
}
