import type { Metadata } from "next";
import { Suspense } from "react";
import { Montserrat, IBM_Plex_Mono } from "next/font/google";
import { getCurrentProfile } from "@/lib/supabase/server";
import { Wordmark } from "@/components/brand";
import { NavLink } from "@/components/nav-link";
import { signOut } from "./auth/actions";
import "./globals.css";

// Montserrat : géométrique et ronde, c'est aussi la police du site officiel de l'école.
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"] });
const plexMono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  title: { default: "Alumni SIGMA — De Lomé au monde", template: "%s — Alumni SIGMA" },
  description: "Le réseau des anciens du Lycée Scientifique SIGMA de Lomé : annuaire, retrouvailles et guides d'arrivée.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${montserrat.variable} ${plexMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col overflow-x-clip">
        <header className="border-b border-line">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
            <Wordmark />
            <nav aria-label="Menu principal" className="-mx-4 flex w-full gap-5 overflow-x-auto border-t border-line px-4 pt-3 text-sm font-semibold text-heading sm:mx-0 sm:w-auto sm:border-0 sm:p-0">
              <Suspense fallback={null}><UserNav /></Suspense>
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">{children}</main>

        <footer className="border-t border-line">
          <div className="mx-auto grid max-w-5xl gap-3 px-4 py-8 text-sm text-text-soft sm:grid-cols-[1fr_auto] sm:items-end">
            <div className="flex flex-col gap-2">
              <p className="kicker">Science • Conscience • Méthode</p>
              <p className="max-w-xl">
                Site indépendant, tenu par des anciens du Lycée Scientifique SIGMA. Ce n&apos;est pas le site officiel
                de l&apos;école :{" "}
                <a href="https://gs-sigma.com" className="font-semibold text-heading underline" target="_blank" rel="noopener">
                  gs-sigma.com
                </a>
              </p>
            </div>
            <p className="font-mono text-xs">Lomé · 6°08′N 1°13′E</p>
          </div>
        </footer>
      </body>
    </html>
  );
}

async function UserNav() {
  const { user, profile } = await getCurrentProfile();
  return user ? (
    <>
      <NavLink href="/annuaire">Annuaire</NavLink>
      <NavLink href="/profil">Mon profil</NavLink>
      {profile?.role === "admin" && <NavLink href="/admin">Admin</NavLink>}
      <form action={signOut} className="ml-auto sm:ml-0">
        <button className="whitespace-nowrap text-text-soft transition-colors hover:text-arc-text">Se déconnecter</button>
      </form>
    </>
  ) : (
    <>
      <NavLink href="/connexion">Connexion</NavLink>
      <NavLink href="/inscription">Rejoindre le réseau</NavLink>
    </>
  );
}
