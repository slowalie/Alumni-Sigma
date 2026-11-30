import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/server";
import { contactAlumni } from "./actions";

// Page liée à la session : elle attend le serveur (guide « authentication-with-cache-components »).
export const instant = false;
export const metadata: Metadata = { title: "Annuaire", robots: { index: false, follow: false } };

type Alumni = {
  id: string; first_name: string; last_name: string; promo: number | null; serie: string | null;
  country: string | null; city: string | null; field: string | null; bio: string | null;
};

const norm = (s: string | null | undefined) => (s ?? "").normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
const uniq = <T,>(xs: (T | null)[]) => [...new Set(xs.filter((x): x is T => x !== null && x !== ""))];

export default async function Annuaire({ searchParams }: PageProps<"/annuaire">) {
  const { supabase, user, profile } = await getCurrentProfile();
  if (!user || !profile) redirect("/connexion");
  if (profile.status !== "verified")
    return (
      <div className="flex max-w-xl flex-col gap-4">
        <p className="kicker">Annuaire</p>
        <h1 className="text-4xl">Encore un instant.</h1>
        <p className="alert-wait">Un référent doit confirmer ton inscription avant que l&apos;annuaire s&apos;ouvre. Tu recevras l&apos;accès dès que c&apos;est fait.</p>
      </div>
    );

  const sp = await searchParams;
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k][0] : sp[k]) ?? "";
  const promo = one("promo"), pays = one("pays"), q = one("q");

  // shortcut: tout l'annuaire est chargé puis filtré ici ; passer au filtrage SQL + pagination au-delà de ~2000 alumni.
  const { data } = await supabase.rpc("directory");
  const all = (data ?? []) as Alumni[];
  const list = all.filter((a) =>
    a.id !== user.id &&
    (!promo || String(a.promo) === promo) &&
    (!pays || a.country === pays) &&
    (!q || norm([a.first_name, a.last_name, a.city, a.field].join(" ")).includes(norm(q))));

  const promos = uniq(all.map((a) => a.promo)).sort((x, y) => y - x);
  const countries = uniq(all.map((a) => a.country)).sort((x, y) => x.localeCompare(y, "fr"));
  const back = new URLSearchParams({ promo, pays, q }).toString();
  const filtre = Boolean(promo || pays || q);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <p className="kicker">Réservé aux anciens vérifiés</p>
        <h1 className="text-4xl sm:text-5xl">Annuaire</h1>
      </div>

      <form className="grid gap-3 rounded-[4px] bg-bg-alt p-4 sm:grid-cols-[1fr_1fr_2fr_auto] sm:items-end">
        <label className="label">Promo
          <select name="promo" defaultValue={promo} className="input bg-bg">
            <option value="">Toutes</option>
            {promos.map((p) => <option key={p}>{p}</option>)}
          </select>
        </label>
        <label className="label">Pays
          <select name="pays" defaultValue={pays} className="input bg-bg">
            <option value="">Tous</option>
            {countries.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="label">Nom, ville ou métier
          <input name="q" defaultValue={q} className="input bg-bg" placeholder="Lyon, médecine, Kofi…" />
        </label>
        <button className="btn justify-center">Chercher</button>
      </form>

      {one("envoye") && <p className="alert-ok">Message envoyé. La personne pourra te répondre directement par email.</p>}
      {one("erreur") && <p className="alert-error">{one("erreur")}</p>}

      <p className="flex items-baseline gap-2 font-mono text-sm text-text-soft">
        <span className="font-serif text-2xl leading-none text-arc" aria-hidden>Σ</span>
        <span><strong className="text-text">{list.length}</strong> {list.length > 1 ? "anciens" : "ancien"}{filtre && " pour cette recherche"}</span>
      </p>

      {list.length === 0 ? (
        <p className="max-w-lg text-text-soft">
          {filtre ? "Personne ne correspond pour l'instant. Élargis la recherche, ou reviens quand le réseau aura grandi." : "Tu es parmi les premiers inscrits : l'annuaire se remplira au fil des validations."}
        </p>
      ) : (
        <ul className="ledger">
          {list.map((a) => (
            <li key={a.id} className="grid gap-x-8 gap-y-3 py-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
              <div className="flex flex-col items-start gap-2">
                <h2 className="text-lg">{a.first_name} {a.last_name}</h2>
                <span className="tag">Promo {a.promo ?? "?"}{a.serie && a.serie !== "Autre" && ` · ${a.serie}`}</span>
              </div>
              <div className="flex flex-col gap-1 text-sm leading-relaxed">
                <p className="font-semibold">{[a.city, a.country].filter(Boolean).join(", ") || "—"}</p>
                {a.field && <p className="text-text-soft">{a.field}</p>}
                {a.bio && <p className="mt-1">{a.bio}</p>}
              </div>
              <details className="group md:col-span-2">
                <summary className="link-arrow cursor-pointer list-none text-sm [&::-webkit-details-marker]:hidden">
                  <span className="group-open:hidden">Écrire à {a.first_name} →</span>
                  <span className="hidden group-open:inline">Fermer</span>
                </summary>
                <form action={contactAlumni.bind(null, a.id)} className="mt-4 flex max-w-xl flex-col gap-3">
                  <input type="hidden" name="back" value={back} />
                  <label className="label">Ton message
                    <textarea name="message" required minLength={10} maxLength={2000} rows={4} className="input" />
                  </label>
                  <p className="text-xs text-text-soft">
                    {a.first_name} recevra ton message par email, avec ton adresse pour pouvoir te répondre. La sienne reste cachée.
                  </p>
                  <div><button className="btn">Envoyer</button></div>
                </form>
              </details>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
