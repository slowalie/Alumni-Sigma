import { notFound } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/server";
import { verifyProfile, setRole } from "./actions";

// Page liée à la session : elle attend le serveur (guide « authentication-with-cache-components »).
export const instant = false;

const ROLES = ["alumni", "contributor", "organizer", "admin"] as const;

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

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-bold">Administration</h1>
      {erreur && <p className="alert-error">{String(erreur)}</p>}

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">En attente de validation ({pending.length})</h2>
        {pending.length === 0 && <p className="text-sm opacity-70">Aucune inscription en attente.</p>}
        {pending.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-black/10 p-3 dark:border-white/15">
            <div className="mr-auto">
              <p className="font-medium">{p.first_name} {p.last_name} — promo {p.promo ?? "?"} {p.serie && `(série ${p.serie})`}</p>
              <p className="text-sm opacity-70">{[p.field, p.city, p.country].filter(Boolean).join(" · ")}</p>
            </div>
            <form action={verifyProfile.bind(null, p.id)}><button className="btn">Valider</button></form>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Alumni vérifiés ({verified.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b border-black/10 dark:border-white/15"><th className="py-2">Nom</th><th>Promo</th><th>Rôle</th></tr></thead>
            <tbody>
              {verified.map((p) => (
                <tr key={p.id} className="border-b border-black/5 dark:border-white/10">
                  <td className="py-2">{p.first_name} {p.last_name}</td>
                  <td>{p.promo}</td>
                  <td>
                    {p.id === me.id ? p.role : (
                      <form action={setRole.bind(null, p.id)} className="flex gap-2">
                        <select name="role" defaultValue={p.role} className="input w-auto py-1" aria-label={`Rôle de ${p.first_name}`}>
                          {ROLES.map((r) => <option key={r}>{r}</option>)}
                        </select>
                        <button className="underline">OK</button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
