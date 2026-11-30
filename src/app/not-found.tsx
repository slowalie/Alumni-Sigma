import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex max-w-xl flex-col gap-4 py-8">
      <p className="font-serif text-7xl leading-none text-text" aria-hidden>
        <span className="text-arc">(</span> ? <span className="text-arc">)</span>
      </p>
      <p className="kicker mt-4">Erreur 404</p>
      <h1 className="text-4xl sm:text-5xl">Hors du réseau.</h1>
      <p className="text-lg leading-relaxed">
        Cette page n&apos;existe pas, ou elle est réservée à un autre profil que le tien.
      </p>
      <Link href="/" className="link-arrow text-sm">Retour à l&apos;accueil</Link>
    </div>
  );
}
