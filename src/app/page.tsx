import { Suspense } from "react";
import Link from "next/link";
import { getCurrentProfile } from "@/lib/supabase/server";
import { getNetworkStats } from "@/lib/stats";
import { Signal } from "./signal";
import { Galerie, Parallaxe, type Photo } from "./chapitre";
import Image from "next/image";
import lancer from "@/assets/photos/lancer-de-toques.webp";
import promo from "@/assets/photos/promo-sur-scene.webp";
import discours from "@/assets/photos/discours.webp";
import diplomes from "@/assets/photos/diplomes.webp";
import soiree from "@/assets/photos/soiree.webp";

// Remise des diplômes 2023-2024 : la galerie, puis le lancer de toques en plein écran.
const mosaique: Photo[] = [
  { src: promo, alt: "La promo 2023-2024 réunie sur scène, en toge et étole orange",
    titre: "La promo", texte: "Le dernier jour où tout le monde est dans la même salle." },
  { src: discours, alt: "Discours d'un diplômé au pupitre",
    titre: "Le discours", texte: "Quelques mots au pupitre, au nom de toute la promo." },
  { src: diplomes, alt: "Sept diplômés en toge, toque sur la tête",
    titre: "Les diplômés", texte: "Toge noire, étole orange, et le blason brodé dessus." },
  { src: soiree, alt: "Deux anciennes en tenue de soirée devant la bannière SIGMA",
    titre: "La soirée", texte: "Et le soir, on fête ça entre camarades.", cadrage: "object-[50%_20%]" },
];

const chantiers = [
  {
    titre: "L'annuaire",
    statut: "Ouvert",
    texte: "Retrouve un ancien par promo, par pays ou par métier. Tu lui écris depuis le site, sans que son adresse soit dévoilée.",
    lien: { href: "/annuaire", label: "Ouvrir l'annuaire" },
  },
  {
    titre: "Les retrouvailles",
    statut: "Bientôt",
    texte: "Un afterwork à Paris, un repas de promo à Lomé pendant les vacances : les anciens d'une même ville pourront s'organiser ici.",
  },
  {
    titre: "Les guides d'arrivée",
    statut: "En rédaction",
    texte: "Campus France, visa, logement, banque : ce qu'on aurait aimé savoir en arrivant, écrit par ceux qui y vivent. Premier pays : la France.",
  },
];

const etapes = [
  { titre: "Tu t'inscris", texte: "Nom, promo, série, et la ville où tu vis aujourd'hui." },
  { titre: "Un référent te reconnaît", texte: "Il vérifie que tu es bien un ancien ou une ancienne de SIGMA." },
  { titre: "L'annuaire s'ouvre", texte: "Tu retrouves tes camarades, et ceux qui vivent déjà là où tu vas." },
];

export default async function Home() {
  const stats = await getNetworkStats();

  return (
    <div className="flex flex-col gap-20 sm:gap-28">
      <section className="grid items-center gap-10 md:grid-cols-[1.1fr_1fr] xl:gap-20">
        <div className="flex flex-col gap-6">
          <p className="kicker">Lycée Scientifique SIGMA · Alumni</p>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl 2xl:text-8xl">De Lomé<br />au monde.</h1>
          <p className="max-w-lg text-lg leading-relaxed xl:max-w-xl xl:text-xl">
            Après le bac, chacun part de son côté : Paris, Montréal, Lyon, Berlin… Ce site garde le fil entre les
            anciens de SIGMA, d&apos;une promo à l&apos;autre.
          </p>
          {stats && stats.alumni > 0 && (
            <p className="flex flex-wrap items-baseline gap-x-2 font-mono text-sm text-text-soft">
              <span className="font-serif text-3xl leading-none text-arc" aria-hidden>Σ</span>
              <span><strong className="text-text">{stats.alumni}</strong> {stats.alumni > 1 ? "anciens inscrits" : "ancien inscrit"}</span>
              <span aria-hidden>·</span>
              <span><strong className="text-text">{stats.countries}</strong> pays</span>
              {stats.promo_min && stats.promo_max && (
                <>
                  <span aria-hidden>·</span>
                  <span>promos <strong className="text-text">{stats.promo_min}{stats.promo_max !== stats.promo_min && ` → ${stats.promo_max}`}</strong></span>
                </>
              )}
            </p>
          )}
          <Suspense fallback={<Cta connecte={false} />}><CtaSelonSession /></Suspense>
        </div>
        <figure className="mx-auto flex w-full max-w-sm flex-col gap-3 md:max-w-md xl:max-w-xl">
          <Signal countries={stats?.countries ?? 0} />
          <figcaption className="text-center font-mono text-xs text-text-soft">
            {stats && stats.countries > 0
              ? `Un point par pays où vivent des anciens : ${stats.countries} pour l'instant.`
              : "Les points apparaîtront avec les premières inscriptions."}
          </figcaption>
        </figure>
      </section>

      {/* Chapitre sombre pleine largeur : la scène, puis le départ. Sort du gabarit d'un bord à l'autre de l'écran. */}
      <div className="relative left-1/2 -ml-[50vw] w-screen bg-[linear-gradient(to_bottom,var(--bg),#47473d_9rem)] text-white">
      <section className="wrap flex flex-col gap-10 pt-36 pb-16 lg:pt-44 lg:pb-24">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="flex flex-col gap-4">
            <p className="font-mono text-xs font-medium tracking-[0.14em] text-[#f6a98c] uppercase">Promo 2023-2024</p>
            <h2 className="text-4xl text-white sm:text-5xl xl:text-6xl">Là où tout commence.</h2>
          </div>
          <p className="max-w-md leading-relaxed text-white/75">
            Avant les visas et les premiers hivers, il y a une scène, une toge et une étole orange.
            <span className="hidden lg:inline"> Survole les photos.</span>
          </p>
        </div>
        <Galerie photos={mosaique} />
      </section>

      <Parallaxe className="relative flex min-h-[44rem] items-end overflow-hidden sm:min-h-[40rem] lg:min-h-[min(85vh,56rem)]">
        <Image src={lancer} alt="Les diplômés de la promo 2023-2024 lancent leurs toques en l'air" placeholder="blur"
          fill sizes="100vw" className="bascule object-cover object-[50%_30%]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#47473d]/95 via-[#47473d]/55 to-[#47473d]/10 lg:bg-gradient-to-r lg:from-[#47473d]/90 lg:via-[#47473d]/45 lg:to-transparent" />
        {/* fondu avec la galerie au-dessus */}
        <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-[#47473d] to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#47473d] to-transparent" />
        <div className="wrap relative flex flex-col gap-5 py-12 text-white lg:py-20">
          <p className="font-mono text-xs font-medium tracking-[0.14em] text-[#f6a98c] uppercase">
            Remise des diplômes · Promo 2023-2024 · Lomé
          </p>
          <h2 className="max-w-3xl text-4xl text-white sm:text-5xl xl:text-6xl">
            Un dernier lancer de toques.<br />
            <span className="text-[#8fd0e2]">Puis chacun part de son côté.</span>
          </h2>
          <p className="max-w-xl text-lg leading-relaxed text-white/85">
            Le lendemain, on est à Lomé, Paris, Montréal ou ailleurs. Ce qui reste, c&apos;est la promo : ce site sert à
            ne pas la perdre de vue.
          </p>
        </div>
      </Parallaxe>
      {/* retour en douceur vers le fond de page */}
      <div className="h-24 bg-gradient-to-b from-[#47473d] to-bg sm:h-32" />
      </div>

      <section className="flex flex-col gap-8">
        <div className="flex flex-col gap-3">
          <p className="kicker">Au programme</p>
          <h2 className="text-3xl sm:text-4xl">Ce qu&apos;on construit, entre anciens.</h2>
        </div>
        <ul className="ledger">
          {chantiers.map((c) => (
            <li key={c.titre} className="grid gap-3 py-6 md:grid-cols-[16rem_1fr_auto] md:items-baseline md:gap-8 xl:grid-cols-[22rem_1fr_auto] xl:py-8">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-xl">{c.titre}</h3>
                <span className="tag">{c.statut}</span>
              </div>
              <p className="max-w-xl leading-relaxed">{c.texte}</p>
              {c.lien ? <Link href={c.lien.href} className="link-arrow text-sm">{c.lien.label} →</Link> : <span />}
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-10 md:grid-cols-2 md:gap-16 xl:gap-24">
        <div className="flex flex-col gap-4">
          <p className="kicker">Confidentialité</p>
          <h2 className="text-3xl sm:text-4xl">Entre anciens, et seulement entre anciens.</h2>
          <p className="max-w-md leading-relaxed">
            Chaque inscription est vérifiée avant d&apos;ouvrir l&apos;annuaire. Rien n&apos;est public : tu choisis ce que
            les autres anciens voient de toi, et ton adresse email n&apos;est jamais affichée.
          </p>
        </div>
        <ol className="relative flex flex-col gap-8 border-l-2 border-heading/30 pl-8">
          {etapes.map((e) => (
            <li key={e.titre} className="relative">
              <span className="absolute top-1 -left-[41px] h-4 w-4 rounded-full border-[3px] border-arc bg-bg" aria-hidden />
              <h3 className="text-lg">{e.titre}</h3>
              <p className="mt-1 text-text-soft">{e.texte}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

async function CtaSelonSession() {
  const { user } = await getCurrentProfile();
  return <Cta connecte={!!user} />;
}

function Cta({ connecte }: { connecte: boolean }) {
  return connecte ? (
    <div className="flex flex-wrap items-center gap-5">
      <Link href="/annuaire" className="btn">Ouvrir l&apos;annuaire →</Link>
      <Link href="/profil" className="link-arrow text-sm">Mon profil</Link>
    </div>
  ) : (
    <div className="flex flex-wrap items-center gap-5">
      <Link href="/inscription" className="btn">Rejoindre le réseau →</Link>
      <Link href="/connexion" className="link-arrow text-sm">J&apos;ai déjà un compte</Link>
    </div>
  );
}
