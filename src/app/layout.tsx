import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Geist } from "next/font/google";
import { getCurrentProfile } from "@/lib/supabase/server";
import { signOut } from "./auth/actions";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Alumni Sigma",
  description: "Le réseau des anciens du Lycée Scientifique Sigma de Lomé.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <header className="border-b border-black/10 dark:border-white/15">
          <nav className="mx-auto flex max-w-3xl items-center gap-4 px-4 py-3 text-sm">
            <Link href="/" className="mr-auto font-semibold">Alumni Sigma</Link>
            <Suspense fallback={null}><UserNav /></Suspense>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">{children}</main>
      </body>
    </html>
  );
}

async function UserNav() {
  const { user, profile } = await getCurrentProfile();
  return user ? (
    <>
      {profile?.role === "admin" && <Link href="/admin">Admin</Link>}
      <Link href="/annuaire">Annuaire</Link>
      <Link href="/profil">Mon profil</Link>
      <form action={signOut}><button className="underline">Déconnexion</button></form>
    </>
  ) : (
    <>
      <Link href="/connexion">Connexion</Link>
      <Link href="/inscription" className="btn">S&apos;inscrire</Link>
    </>
  );
}
