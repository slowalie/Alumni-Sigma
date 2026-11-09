"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signIn } from "../auth/actions";

export default function Connexion() {
  const [state, action, pending] = useActionState(signIn, undefined);
  return (
    <form action={action} className="mx-auto flex max-w-sm flex-col gap-4">
      <h1 className="text-2xl font-bold">Connexion</h1>
      <label className="label">Email<input className="input" name="email" type="email" required autoComplete="email" /></label>
      <label className="label">Mot de passe<input className="input" name="password" type="password" required autoComplete="current-password" /></label>
      {state?.error && <p className="alert-error">{state.error}</p>}
      <div><button className="btn" disabled={pending}>{pending ? "Connexion…" : "Se connecter"}</button></div>
      <p className="text-sm">Pas encore de compte ? <Link href="/inscription" className="underline">S&apos;inscrire</Link></p>
    </form>
  );
}
