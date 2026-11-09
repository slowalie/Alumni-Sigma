"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signUp } from "../auth/actions";
import { ProfileFields } from "../profil/profile-fields";

export default function Inscription() {
  const [state, action, pending] = useActionState(signUp, undefined);

  if (state?.message) return <p className="alert-ok">{state.message}</p>;

  return (
    <form action={action} className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Rejoindre Alumni Sigma</h1>
      <p className="text-sm opacity-80">
        Ton compte sera validé par un référent avant que tu puisses accéder à l&apos;annuaire.
      </p>
      <label className="label">Email<input className="input" name="email" type="email" required autoComplete="email" /></label>
      <label className="label">Mot de passe (8 caractères min.)<input className="input" name="password" type="password" required minLength={8} autoComplete="new-password" /></label>
      <ProfileFields />
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="consent" required className="mt-1" />
        <span>
          J&apos;accepte que ces informations soient visibles uniquement par les alumni vérifiés, et je
          sais que je peux supprimer mon compte à tout moment.
        </span>
      </label>
      {state?.error && <p className="alert-error">{state.error}</p>}
      <div><button className="btn" disabled={pending}>{pending ? "Envoi…" : "S'inscrire"}</button></div>
      <p className="text-sm">Déjà inscrit ? <Link href="/connexion" className="underline">Se connecter</Link></p>
    </form>
  );
}
