import { notFound } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/server";
import { verifyProfile, setRole } from "./actions";

// Page liée à la session : elle attend le serveur (guide « authentication-with-cache-components »).
export const instant = false;
export const metadata = { title: "Administration", robots: { index: false } };

const ROLES = [
  ["alumni", "Ancien"],
  ["contributor", "Contributeur guides"],
  ["organizer", "Organisateur"],
  ["admin", "Admin"],
] as const;

export default async function Admin({ searchParams }: PageProps<"/admin">) {
  const { supabase, profile: me } = await getCurrentProfile();
  if (me?.role !== "admin") notFound();
  const { erreur } = await searchParams;

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, first_name, last_name, promo, serie, country, city, field, status, role, created_at")
    .order("created_at", { ascending: false });
  const pending = profiles?.filter((p) => p.status === "pending") ?? [];
  const verified = profiles?.filter((p) => p.status === "verified") ?? [];
  const promoTag = (p: { promo: number | null; serie: string | null }) =>
    `Promo ${p.promo ?? "?"}${p.serie && p.serie !== "Autre" ? ` · ${p.serie}` : ""}`;

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-3">
        <p className="kicker">Administration</p>
        <h1 className="text-4xl sm:text-5xl">Inscriptions</h1>
      </div>
      {erreur && <p className="alert-error">{String(erreur)}</p>}

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl">À vérifier <span className="font-mono text-base font-normal text-text-soft">({pending.length})</span></h2>
        {pending.length === 0 ? (
          <p className="text-text-soft">Aucune inscription en attente.</p>
        ) : (
          <ul className="ledger">
            {pending.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
                <div className="mr-auto flex flex-col gap-1.5">
                  <p className="font-bold text-heading">{p.first_name} {p.last_name}</p>
                  <p className="flex flex-wrap items-center gap-2 text-sm text-text-soft">
                    <span className="tag">{promoTag(p)}</span>
                    {[p.field, p.city, p.country].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <form action={verifyProfile.bind(null, p.id)}><button className="btn">Valider l&apos;inscription</button></form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl">Anciens vérifiés <span className="font-mono text-base font-normal text-text-soft">({verified.length})</span></h2>
        <ul className="ledger">
          {verified.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
              <p className="mr-auto font-semibold">{p.first_name} {p.last_name} <span className="tag ml-2">{promoTag(p)}</span></p>
              {p.id === me.id ? (
                <span className="text-sm text-text-soft">Admin (toi)</span>
              ) : (
                <form action={setRole.bind(null, p.id)} className="flex items-center gap-2">
                  <select name="role" defaultValue={p.role} className="input w-auto py-1 text-sm" aria-label={`Rôle de ${p.first_name}`}>
                    {ROLES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                  <button className="link-arrow text-sm">Appliquer</button>
                </form>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
