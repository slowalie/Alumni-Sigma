import Link from "next/link";

const piliers = [
  { titre: "Garder le contact", texte: "Retrouve un ancien par promo, pays ou domaine." },
  { titre: "Se retrouver", texte: "Retrouvailles par ville ou par promo, avec inscriptions." },
  { titre: "Bien arriver", texte: "Des guides pays écrits par les alumni qui y vivent." },
];

export default function Home() {
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold">Le réseau des anciens du Lycée Scientifique Sigma</h1>
        <p className="text-lg opacity-80">
          Togo, France, Canada, Allemagne… les anciens de Sigma sont partout. Ce site sert à garder le
          contact, à se retrouver et à aider ceux qui arrivent.
        </p>
        <div><Link href="/inscription" className="btn">Rejoindre le réseau</Link></div>
      </section>
      <section className="grid gap-4 sm:grid-cols-3">
        {piliers.map((p) => (
          <div key={p.titre} className="rounded-lg border border-black/10 p-4 dark:border-white/15">
            <h2 className="font-semibold">{p.titre}</h2>
            <p className="text-sm opacity-80">{p.texte}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
