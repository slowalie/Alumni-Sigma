"use client";

import Image, { type StaticImageData } from "next/image";
import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

export type Photo = { src: StaticImageData; alt: string; titre: string; texte: string; cadrage?: string };

/*
  Panneaux en accordéon (grand écran) : la photo survolée s'ouvre, les autres se replient
  en bandes sombres. Un curseur rond suit la souris et affiche le titre du panneau.
  Sur mobile : un carrousel horizontal, légendes toujours visibles.
*/
export function Galerie({ photos }: { photos: Photo[] }) {
  const [actif, setActif] = useState(0);
  const [survol, setSurvol] = useState<number | null>(null);
  const zone = useRef<HTMLDivElement>(null);
  const curseur = useRef<HTMLDivElement>(null);

  function suivre(e: PointerEvent) {
    if (e.pointerType !== "mouse" || !zone.current || !curseur.current) return;
    const r = zone.current.getBoundingClientRect();
    curseur.current.style.translate = `${e.clientX - r.left}px ${e.clientY - r.top}px`;
  }

  return (
    <div ref={zone} onPointerMove={suivre} onPointerLeave={() => setSurvol(null)}
      className="relative -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto [scrollbar-width:none] px-4 pb-2 sm:-mx-8 sm:px-8 lg:mx-0 lg:h-[min(78vh,46rem)] lg:snap-none lg:overflow-visible lg:px-0 lg:pb-0 lg:[cursor:none]">
      {photos.map((p, i) => {
        const ouvert = actif === i;
        return (
          <button key={p.alt} type="button" aria-label={`${p.titre} : ${p.alt}`} aria-pressed={ouvert}
            onPointerEnter={(e) => { if (e.pointerType === "mouse") { setActif(i); setSurvol(i); } }}
            onFocus={() => setActif(i)} onClick={() => setActif(i)}
            style={{ "--i": i, flexGrow: ouvert ? 5 : 1 } as CSSProperties}
            className={`apparition group relative aspect-[3/4] w-[82%] shrink-0 snap-center overflow-hidden rounded-[4px] text-left outline-offset-4 sm:w-[60%] lg:aspect-auto lg:w-auto lg:min-w-0 lg:shrink lg:basis-0 lg:[cursor:none] lg:transition-[flex-grow] lg:duration-[900ms] lg:ease-[cubic-bezier(0.7,0,0.2,1)]`}>
            <Image src={p.src} alt="" fill placeholder="blur" sizes="(min-width: 1024px) 70vw, 85vw"
              className={`object-cover transition-[scale,filter] duration-[900ms] ease-[cubic-bezier(0.7,0,0.2,1)] ${p.cadrage ?? ""} ${ouvert ? "lg:scale-100" : "lg:scale-125 lg:brightness-[0.45] lg:saturate-50"}`} />
            <span className="absolute inset-0 bg-gradient-to-t from-[#0f1a1d]/90 via-[#0f1a1d]/20 to-transparent" />

            {/* titre vertical des panneaux repliés */}
            <span className={`absolute bottom-6 left-1/2 hidden -translate-x-1/2 rotate-180 font-mono text-xs tracking-[0.2em] whitespace-nowrap text-white/80 uppercase transition-opacity duration-500 [writing-mode:vertical-rl] lg:block ${ouvert ? "opacity-0" : "opacity-100 delay-300"}`}>
              {p.titre}
            </span>

            <span className={`absolute inset-x-0 bottom-0 flex flex-col gap-2 p-5 text-white transition-[opacity,translate] duration-700 sm:p-8 ${ouvert ? "lg:translate-y-0 lg:opacity-100 lg:delay-300" : "lg:translate-y-6 lg:opacity-0"}`}>
              <span className="font-mono text-xs tracking-[0.14em] text-[#f2916f] uppercase">{p.titre}</span>
              <span className="max-w-md text-lg leading-snug font-semibold sm:text-xl">{p.texte}</span>
            </span>
          </button>
        );
      })}

      {/* curseur qui suit la souris (souris uniquement, grand écran) */}
      <div ref={curseur} aria-hidden
        className={`pointer-events-none absolute top-0 left-0 z-10 hidden -mt-12 -ml-12 h-24 w-24 items-center justify-center rounded-full bg-[#da593d]/90 font-mono text-[11px] font-medium tracking-[0.15em] text-white uppercase shadow-lg shadow-black/30 transition-[translate,opacity,scale] duration-300 ease-out lg:flex ${survol === null ? "scale-50 opacity-0" : "scale-100 opacity-100"}`}>
        {survol !== null && (actif === survol ? "( Σ )" : "Ouvrir")}
      </div>
    </div>
  );
}

/* Section dont l'image de fond glisse légèrement à l'opposé de la souris. */
export function Parallaxe({ className, children }: { className?: string; children: ReactNode }) {
  function bouger(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    e.currentTarget.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  }
  return <section onPointerMove={bouger} className={className}>{children}</section>;
}
