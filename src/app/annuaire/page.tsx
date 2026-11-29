import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/server";
import { contactAlumni } from "./actions";

// Page liée à la session : elle attend le serveur (guide « authentication-with-cache-components »).
export const instant = false;
export const metadata: Metadata = { title: "Annuaire — Alumni Sigma", robots: { index: false, follow: false } };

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
    return <p className="rounded-md bg-amber-500/10 px-3 py-2 text-sm">⏳ L&apos;annuaire sera accessible dès qu&apos;un référent aura validé ton compte.</p>;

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

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Annuaire</h1>

      <form className="grid gap-3 sm:grid-cols-[1fr_1fr_2fr_auto] sm:items-end">
        <label className="label">Promo
          <select name="promo" defaultValue={promo} className="input">
            <option value="">Toutes</option>
            {promos.map((p) => <option key={p}>{p}</option>)}
          </select>
        </label>
        <label className="label">Pays
          <select name="pays" defaultValue={pays} className="input">
            <option value="">Tous</option>
            {countries.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="label">Nom, ville ou domaine
          <input name="q" defaultValue={q} className="input" placeholder="ex. Lyon, médecine, Kofi" />
        </label>
        <button className="btn">Filtrer</button>
      </form>

      {one("envoye") && <p className="alert-ok">Message envoyé ! La personne pourra te répondre directement par email.</p>}
      {one("erreur") && <p className="alert-error">{one("erreur")}</p>}

      <p className="text-sm opacity-70">{list.length} alumni</p>
      <ul className="flex flex-col gap-3">
        {list.map((a) => (
          <li key={a.id} className="flex flex-col gap-2 rounded-lg border border-black/10 p-4 dark:border-white/15">
            <div>
              <p className="font-medium">{a.first_name} {a.last_name}</p>
              <p className="text-sm opacity-70">
                {["Promo " + (a.promo ?? "?") + (a.serie ? ` (série ${a.serie})` : ""), [a.city, a.country].filter(Boolean).join(", "), a.field]
                  .filter(Boolean).join(" · ")}
              </p>
            </div>
            {a.bio && <p className="text-sm">{a.bio}</p>}
            <details>
              <summary className="cursor-pointer text-sm underline">Contacter {a.first_name}</summary>
              <form action={contactAlumni.bind(null, a.id)} className="mt-2 flex flex-col gap-2">
                <input type="hidden" name="back" value={back} />
                <label className="label">Ton message
                  <textarea name="message" required minLength={10} maxLength={2000} rows={4} className="input" />
                </label>
                <p className="text-xs opacity-70">Ton adresse email sera transmise à {a.first_name} pour qu&apos;il ou elle puisse te répondre. La sienne reste cachée.</p>
                <div><button className="btn">Envoyer</button></div>
              </form>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}
