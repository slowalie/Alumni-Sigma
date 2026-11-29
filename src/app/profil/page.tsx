import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/server";
import { ProfileFields, VISIBLE } from "./profile-fields";
import { updateProfile } from "./actions";

// Page liée à la session : elle attend le serveur (guide « authentication-with-cache-components »).
export const instant = false;

export default async function Profil({ searchParams }: PageProps<"/profil">) {
  const { user, profile } = await getCurrentProfile();
  if (!user || !profile) redirect("/connexion");
  const { ok, erreur } = await searchParams;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Mon profil</h1>
      {profile.status === "pending" ? (
        <p className="rounded-md bg-amber-500/10 px-3 py-2 text-sm">
          ⏳ Ton compte attend la validation d&apos;un référent. Tu pourras accéder à l&apos;annuaire ensuite.
        </p>
      ) : (
        <p className="alert-ok">✅ Compte vérifié</p>
      )}
      <form action={updateProfile} className="flex flex-col gap-4">
        <ProfileFields v={profile} />
        <label className="label">Bio<textarea className="input" name="bio" rows={3} defaultValue={profile.bio ?? ""} /></label>
        <fieldset className="flex flex-col gap-2 rounded-lg border border-black/10 p-4 text-sm dark:border-white/15">
          <legend className="px-1 font-medium">Visible dans l&apos;annuaire (alumni vérifiés uniquement)</legend>
          <p className="opacity-70">Nom, promo, série et pays sont toujours visibles. Ton email n&apos;est jamais affiché.</p>
          {VISIBLE.map(([k, label]) => (
            <label key={k} className="flex items-center gap-2">
              <input type="checkbox" name={`show_${k}`} defaultChecked={profile.visibility?.[k] !== false} /> {label}
            </label>
          ))}
        </fieldset>
        {ok && <p className="alert-ok">Profil enregistré.</p>}
        {erreur && <p className="alert-error">{String(erreur)}</p>}
        <div><button className="btn">Enregistrer</button></div>
      </form>
      <p className="text-xs opacity-60">Connecté avec {user.email}</p>
    </div>
  );
}
