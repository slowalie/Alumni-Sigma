"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signIn } from "../auth/actions";

export default function Connexion() {
  const [state, action, pending] = useActionState(signIn, undefined);
  return (
    <div className="mx-auto flex max-w-sm flex-col gap-8 py-4">
      <title>Connexion — Alumni SIGMA</title>
      <div className="flex flex-col gap-3">
        <p className="kicker">Bon retour</p>
        <h1 className="text-4xl">Connexion</h1>
      </div>
      <form action={action} className="flex flex-col gap-4">
        <label className="label">Email<input className="input" name="email" type="email" required autoComplete="email" /></label>
        <label className="label">Mot de passe<input className="input" name="password" type="password" required autoComplete="current-password" /></label>
        {state?.error && <p className="alert-error">{state.error}</p>}
        <div className="mt-2"><button className="btn" disabled={pending}>{pending ? "Connexion…" : "Se connecter →"}</button></div>
      </form>
      <p className="border-t border-line pt-6 text-sm text-text-soft">
        Pas encore de compte ? <Link href="/inscription" className="link-arrow">Rejoindre le réseau</Link>
      </p>
    </div>
  );
}
