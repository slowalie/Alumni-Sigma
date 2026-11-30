import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/server";
import { ProfileFields, VISIBLE } from "./profile-fields";
import { updateProfile } from "./actions";

// Page liée à la session : elle attend le serveur (guide « authentication-with-cache-components »).
export const instant = false;
export const metadata = { title: "Mon profil" };

export default async function Profil({ searchParams }: PageProps<"/profil">) {
  const { user, profile } = await getCurrentProfile();
  if (!user || !profile) redirect("/connexion");
  const { ok, erreur } = await searchParams;
  const verifie = profile.status === "verified";

  return (
    <div className="grid gap-10 md:grid-cols-[1fr_1.4fr] md:gap-16">
      <div className="flex flex-col gap-4 md:sticky md:top-10 md:self-start">
        <p className="kicker">Mon profil</p>
        <h1 className="text-4xl">{profile.first_name} {profile.last_name}</h1>
        <p className="flex flex-wrap gap-2">
          {profile.promo && <span className="tag">Promo {profile.promo}{profile.serie && profile.serie !== "Autre" && ` · ${profile.serie}`}</span>}
          <span className="tag">{verifie ? "Compte vérifié" : "En attente de vérification"}</span>
        </p>
        {!verifie && (
          <p className="alert-wait">
            Un référent doit encore confirmer ton inscription. L&apos;annuaire s&apos;ouvrira juste après.
          </p>
        )}
        <p className="text-sm text-text-soft">Adresse de connexion : {user.email}</p>
      </div>

      <form action={updateProfile} className="flex flex-col gap-8">
        <ProfileFields v={profile} />
        <label className="label">Bio <span className="font-normal text-text-soft">ce que tu fais, ce pour quoi on peut te contacter</span>
          <textarea className="input" name="bio" rows={3} defaultValue={profile.bio ?? ""} />
        </label>
        <fieldset className="border-t border-line pt-6">
          <legend className="kicker float-left mb-2 w-full">Ce que les autres anciens voient</legend>
          <p className="clear-left text-sm text-text-soft">
            Ton nom, ta promo, ta série et ton pays sont toujours visibles. Ton email ne l&apos;est jamais.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
            {VISIBLE.map(([k, label]) => (
              <label key={k} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name={`show_${k}`} defaultChecked={profile.visibility?.[k] !== false} /> {label}
              </label>
            ))}
          </div>
        </fieldset>
        {ok && <p className="alert-ok">Profil enregistré.</p>}
        {erreur && <p className="alert-error">{String(erreur)}</p>}
        <div><button className="btn">Enregistrer</button></div>
      </form>
    </div>
  );
}
