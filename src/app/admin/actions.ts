"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// Le contrôle « est admin » est fait dans la base (fonctions verify_profile / set_role).
async function done(error: { message: string } | null) {
  if (error) redirect("/admin?erreur=" + encodeURIComponent(error.message));
  revalidatePath("/admin");
}

export async function verifyProfile(target: string) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("verify_profile", { target });
  await done(error);
}

export async function setRole(target: string, form: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_role", { target, new_role: String(form.get("role")) });
  await done(error);
}
