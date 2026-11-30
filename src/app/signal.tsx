/*
  Composition reprise du blason : le Σ, ses deux arcs orange de chaque côté,
  et la couronne de lauriers (tiges croisées en bas, ouverte en haut).
  Autour, un point par pays où vivent des anciens (le nombre vient de la base,
  les positions sont décoratives).
*/
const C = 200;
const ARCS = [62, 88]; // rayons des arcs orange
const HALF = 40; // les arcs couvrent ±40° de chaque côté
const WREATH = 136; // rayon de la tige des lauriers
const ORBIT = 184; // orbite des points-pays
const PER_BRANCH = 12;

const rad = (deg: number) => (deg * Math.PI) / 180;
const pt = (r: number, deg: number) => [C + r * Math.cos(rad(deg)), C + r * Math.sin(rad(deg))] as const;
const xy = (r: number, deg: number) => pt(r, deg).map((v) => v.toFixed(1)).join(" ");

function arcPath(r: number, from: number, to: number) {
  const sweep = to > from ? 1 : 0;
  const large = Math.abs(to - from) > 180 ? 1 : 0;
  return `M ${xy(r, from)} A ${r} ${r} 0 ${large} ${sweep} ${xy(r, to)}`;
}

// Feuille en amande, pointe vers le haut (-y), base à l'origine.
const LEAF = "M0 0 C 8.5 -7 8.5 -20 0 -30 C -8.5 -20 -8.5 -7 0 0 Z";

type Leaf = { x: number; y: number; rot: number; s: number };

// Une branche pousse de l'angle `from` vers l'angle `to` (degrés SVG : 0 = droite, 90 = bas).
function branch(from: number, to: number): Leaf[] {
  const dir = Math.sign(to - from);
  const leaves: Leaf[] = [];
  for (let i = 0; i < PER_BRANCH; i++) {
    const taper = 1 - (0.45 * i) / (PER_BRANCH - 1); // feuilles plus petites vers la pointe
    for (const [side, offset, size] of [[1, 0, 1], [-1, 0.5, 0.8]] as const) {
      const deg = from + ((to - from) * (i + offset)) / PER_BRANCH;
      const th = rad(deg);
      const [x, y] = pt(WREATH, deg);
      const t = dir > 0 ? [-Math.sin(th), Math.cos(th)] : [Math.sin(th), -Math.cos(th)]; // sens de pousse
      const n = [Math.cos(th), Math.sin(th)]; // vers l'extérieur
      const a = rad(34);
      const d = [t[0] * Math.cos(a) + side * n[0] * Math.sin(a), t[1] * Math.cos(a) + side * n[1] * Math.sin(a)];
      leaves.push({ x, y, rot: (Math.atan2(d[0], -d[1]) * 180) / Math.PI, s: taper * size });
    }
  }
  // feuille de pointe, dans l'axe de la tige
  const th = rad(to);
  const [x, y] = pt(WREATH, to);
  const t = dir > 0 ? [-Math.sin(th), Math.cos(th)] : [Math.sin(th), -Math.cos(th)];
  leaves.push({ x, y, rot: (Math.atan2(t[0], -t[1]) * 180) / Math.PI, s: 0.6 });
  return leaves;
}

const LEFT = { from: 108, to: 248 };
const RIGHT = { from: 72, to: -68 };
const LEAVES = [...branch(LEFT.from, LEFT.to), ...branch(RIGHT.from, RIGHT.to)].sort((a, b) => b.y - a.y); // du bas vers le haut

// Tiges croisées sous la couronne, comme sur le blason.
const [lx, ly] = pt(WREATH, LEFT.from);
const [rx, ry] = pt(WREATH, RIGHT.from);
const TAILS = [
  `M ${lx.toFixed(1)} ${ly.toFixed(1)} Q ${C} ${C + WREATH + 10} ${C + 30} ${C + WREATH + 6}`,
  `M ${rx.toFixed(1)} ${ry.toFixed(1)} Q ${C} ${C + WREATH + 10} ${C - 30} ${C + WREATH + 6}`,
];

export function Signal({ countries }: { countries: number }) {
  const dots = Array.from({ length: Math.min(countries, 60) }, (_, i) => pt(ORBIT, -60 + i * 137.5)); // angle d'or
  const laurel = "var(--heading)";
  return (
    <svg viewBox="0 0 400 400" className="h-auto w-full" role="img"
      aria-label={countries > 0 ? `Le Σ de SIGMA dans sa couronne de lauriers, et ${countries} pays où vivent des anciens` : "Le Σ de SIGMA dans sa couronne de lauriers"}>
      <circle cx={C} cy={C} r={ORBIT} fill="none" stroke="var(--line)" strokeWidth="1.5" strokeDasharray="1 6" strokeLinecap="round" />

      <g fill="none" stroke={laurel} strokeWidth="2.5" strokeLinecap="round" className="onde">
        <path d={arcPath(WREATH, LEFT.from, LEFT.to)} />
        <path d={arcPath(WREATH, RIGHT.from, RIGHT.to)} />
        {TAILS.map((d) => <path key={d} d={d} />)}
      </g>
      {LEAVES.map((l, i) => (
        // l'animation (CSS transform) va sur le groupe, sinon elle écrase la position de la feuille
        <g key={i} className="onde" style={{ animationDelay: `${0.15 + i * 0.025}s` }}>
          <path d={LEAF} fill={laurel}
            transform={`translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) rotate(${l.rot.toFixed(1)}) scale(${l.s.toFixed(2)})`} />
        </g>
      ))}

      {ARCS.map((r, i) => (
        <path key={r} d={`${arcPath(r, -HALF, HALF)} ${arcPath(r, 180 + HALF, 180 - HALF)}`} className="onde"
          style={{ animationDelay: `${i * 0.1}s` }} fill="none" stroke="var(--arc)" strokeWidth="10" />
      ))}

      {dots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="5" fill="var(--arc)" stroke="var(--bg)" strokeWidth="2.5"
          className="onde" style={{ animationDelay: `${0.9 + i * 0.08}s` }} />
      ))}

      <text x={C} y={C + 26} textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontSize="78" fill="var(--text)">Σ</text>
      <text x={C} y={C + 50} textAnchor="middle" className="font-mono" fontSize="10" letterSpacing="3" fill="var(--text-soft)">LOMÉ</text>
    </svg>
  );
}
