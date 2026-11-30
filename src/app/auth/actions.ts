"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string; message?: string } | undefined;

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const email = str(form, "email");
  const password = str(form, "password");
  const first_name = str(form, "first_name");
  const last_name = str(form, "last_name");
  const promo = str(form, "promo");

  if (!first_name || !last_name) return { error: "Nom et prénom sont obligatoires." };
  if (!/^\d{4}$/.test(promo)) return { error: "L'année du bac doit comporter 4 chiffres." };
  if (password.length < 8) return { error: "Le mot de passe doit faire au moins 8 caractères." };
  if (form.get("consent") !== "on")
    return { error: "Tu dois accepter l'utilisation de tes données pour t'inscrire." };

  const origin = (await headers()).get("origin") ?? "";
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/confirm`,
      data: {
        first_name, last_name, promo,
        serie: str(form, "serie"),
        country: str(form, "country"),
        city: str(form, "city"),
        field: str(form, "field"),
      },
    },
  });
  if (error) return { error: error.message };
  return { message: "Vérifie ta boîte mail pour confirmer ton adresse. Un référent validera ensuite ton compte, et l'annuaire s'ouvrira." };
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: str(form, "email"),
    password: str(form, "password"),
  });
  if (error) return { error: "Email ou mot de passe incorrect (ou adresse pas encore confirmée)." };
  redirect("/profil");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
