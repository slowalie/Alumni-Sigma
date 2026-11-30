type Values = {
  first_name?: string | null; last_name?: string | null; promo?: number | null; serie?: string | null;
  country?: string | null; city?: string | null; field?: string | null;
};

// Champs masquables dans l'annuaire, appliqués par public.directory() (migration 20261129000000_annuaire.sql).
export const VISIBLE = [["city", "Ville"], ["field", "Études ou métier"], ["bio", "Bio"]] as const;

// Le lycée propose les séries C et D ; « Autre » couvre les cas particuliers.
const SERIES = ["C", "D", "Autre"];

// Champs partagés entre l'inscription et l'édition du profil.
export function ProfileFields({ v = {} }: { v?: Values }) {
  const series = v.serie && !SERIES.includes(v.serie) ? [...SERIES, v.serie] : SERIES;
  return (
    <>
      <fieldset>
        <legend className="kicker">Ton passage à SIGMA</legend>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="label">Prénom<input className="input" name="first_name" required defaultValue={v.first_name ?? ""} autoComplete="given-name" /></label>
          <label className="label">Nom<input className="input" name="last_name" required defaultValue={v.last_name ?? ""} autoComplete="family-name" /></label>
          <label className="label">Promo (année du bac)<input className="input" name="promo" required inputMode="numeric" pattern="\d{4}" placeholder="2019" defaultValue={v.promo ?? ""} /></label>
          <label className="label">Série
            <select className="input" name="serie" defaultValue={v.serie ?? ""}>
              <option value="">—</option>
              {series.map((s) => <option key={s} value={s}>{s === "Autre" ? "Autre" : `Série ${s}`}</option>)}
            </select>
          </label>
        </div>
      </fieldset>
      <fieldset>
        <legend className="kicker">Aujourd&apos;hui</legend>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="label">Pays<input className="input" name="country" placeholder="France" defaultValue={v.country ?? ""} autoComplete="country-name" /></label>
          <label className="label">Ville<input className="input" name="city" placeholder="Lyon" defaultValue={v.city ?? ""} /></label>
          <label className="label sm:col-span-2">Études ou métier<input className="input" name="field" placeholder="Licence d'informatique, ingénieure civile…" defaultValue={v.field ?? ""} /></label>
        </div>
      </fieldset>
    </>
  );
}
