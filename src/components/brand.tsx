import Image from "next/image";
import Link from "next/link";

/*
  Blason officiel du lycée, utilisé en local en attendant son accord.
  Si le lycée refuse : passer OFFICIAL_EMBLEM à false, puis supprimer
  public/brand/embleme.png, src/app/icon.png et src/app/apple-icon.png.
  Le site retombe alors sur la marque « ( Σ ) » dérivée ci-dessous.
*/
const OFFICIAL_EMBLEM = true;

export function Emblem({ size = 40 }: { size?: number }) {
  if (!OFFICIAL_EMBLEM)
    return (
      <span className="font-serif font-bold text-text" style={{ fontSize: size * 0.6 }} aria-hidden>
        <span className="text-arc">(</span>Σ<span className="text-arc">)</span>
      </span>
    );
  return (
    <span className="inline-flex rounded-full bg-seal p-0.5">
      <Image src="/brand/embleme.png" alt="" width={Math.round(size * 1.04)} height={size} priority />
    </span>
  );
}

export function Wordmark() {
  return (
    <Link href="/" className="mr-auto flex items-center gap-2.5" aria-label="Alumni SIGMA, retour à l'accueil">
      <Emblem />
      <span className="flex flex-col leading-none">
        <span className="font-mono text-[10px] font-medium tracking-[0.3em] text-arc-text uppercase">Alumni</span>
        <span className="text-xl font-extrabold tracking-wide text-heading">SIGMA</span>
      </span>
    </Link>
  );
}
