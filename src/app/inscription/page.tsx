"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signUp } from "../auth/actions";
import { ProfileFields } from "../profil/profile-fields";

export default function Inscription() {
  const [state, action, pending] = useActionState(signUp, undefined);

  if (state?.message)
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-4 py-8">
        <p className="kicker">Inscription reçue</p>
        <h1 className="text-4xl">Bienvenue, ou presque.</h1>
        <p className="text-lg leading-relaxed">{state.message}</p>
        <Link href="/" className="link-arrow text-sm">Retour à l&apos;accueil</Link>
      </div>
    );

  return (
    <div className="grid gap-10 md:grid-cols-[1fr_1.4fr] md:gap-16">
      <title>Rejoindre le réseau — Alumni SIGMA</title>
      <div className="flex flex-col gap-4 md:sticky md:top-10 md:self-start">
        <p className="kicker">Rejoindre le réseau</p>
        <h1 className="text-4xl sm:text-5xl">Ta place dans le réseau.</h1>
        <p className="leading-relaxed">
          Quelques infos pour que tes camarades te retrouvent. Un référent vérifie ensuite que tu fais bien partie des anciens de
          SIGMA, puis l&apos;annuaire s&apos;ouvre.
        </p>
        <p className="text-sm text-text-soft">
          Déjà un compte ? <Link href="/connexion" className="link-arrow">Se connecter</Link>
        </p>
      </div>

      <form action={action} className="flex flex-col gap-8">
        <fieldset>
          <legend className="kicker">Ton compte</legend>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="label">Email<input className="input" name="email" type="email" required autoComplete="email" /></label>
            <label className="label">Mot de passe
              <input className="input" name="password" type="password" required minLength={8} autoComplete="new-password" aria-describedby="mdp-aide" />
              <span id="mdp-aide" className="text-xs font-normal text-text-soft">8 caractères minimum</span>
            </label>
          </div>
        </fieldset>
        <ProfileFields />
        <label className="flex items-start gap-3 border-t border-line pt-6 text-sm leading-relaxed">
          <input type="checkbox" name="consent" required className="mt-0.5 shrink-0" />
          <span>
            Ces informations ne seront visibles que par les anciens vérifiés. Je peux choisir ce qui est affiché, et
            supprimer mon compte à tout moment.
          </span>
        </label>
        {state?.error && <p className="alert-error">{state.error}</p>}
        <div><button className="btn" disabled={pending}>{pending ? "Envoi…" : "Rejoindre le réseau →"}</button></div>
      </form>
    </div>
  );
}
