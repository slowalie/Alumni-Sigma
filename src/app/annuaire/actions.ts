"use server";

import { redirect } from "next/navigation";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { getCurrentProfile } from "@/lib/supabase/server";
import { sendMail } from "@/lib/mail";

export async function contactAlumni(target: string, form: FormData) {
  const back = String(form.get("back") ?? "");
  const fail = (msg: string) => redirect(`/annuaire?${back}&erreur=${encodeURIComponent(msg)}`);
  const message = String(form.get("message") ?? "").trim();
  if (message.length < 10 || message.length > 2000) fail("Le message doit faire entre 10 et 2000 caractères.");

  const { supabase, user, profile } = await getCurrentProfile();
  if (!user?.email || !profile) redirect("/connexion");

  // Vérifié ? destinataire valide ? quota ? — tout est contrôlé (et journalisé) dans la base.
  const { error } = await supabase.rpc("log_contact", { target });
  if (error) fail(error.message);

  // Seule la clé secrète (serveur uniquement) peut lire l'email du destinataire.
  const admin = createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data } = await admin.auth.admin.getUserById(target);
  if (!data.user?.email) fail("Destinataire introuvable.");

  try {
    await sendMail({
      to: data.user!.email!,
      replyTo: user.email,
      subject: `${profile.first_name} ${profile.last_name} (promo ${profile.promo ?? "?"}) t'écrit via Alumni Sigma`,
      text: `${message}\n\n—\nRéponds directement à cet email pour écrire à ${profile.first_name}.\nTon adresse ne lui a pas été communiquée.`,
    });
  } catch {
    fail("L'email n'a pas pu partir. Réessaie plus tard.");
  }
  redirect(`/annuaire?${back}&envoye=1`);
}
