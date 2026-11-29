"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { VISIBLE } from "./profile-fields";

export async function updateProfile(form: FormData) {
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const promo = get("promo");
  if (!get("first_name") || !get("last_name") || !/^\d{4}$/.test(promo))
    redirect("/profil?erreur=" + encodeURIComponent("Prénom, nom et promo (4 chiffres) sont obligatoires."));

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  // status / role ne sont pas modifiables ici : la base les refuse (droits par colonne).
  const { error } = await supabase.from("profiles").update({
    first_name: get("first_name"),
    last_name: get("last_name"),
    promo: Number(promo),
    serie: get("serie") || null,
    country: get("country") || null,
    city: get("city") || null,
    field: get("field") || null,
    bio: get("bio") || null,
    visibility: Object.fromEntries(VISIBLE.map(([k]) => [k, form.get(`show_${k}`) === "on"])),
  }).eq("id", user.id);

  redirect(error ? "/profil?erreur=" + encodeURIComponent(error.message) : "/profil?ok=1");
}
