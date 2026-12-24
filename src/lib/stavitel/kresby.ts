import type { Motiv } from "./typy";
import { zoSady } from "./kresby/index";

/* ── KRESBY NAMIESTO FOTIEK ──────────────────────────────────────────
   Kým majiteľ nevloží vlastné fotky, web ukazuje kresbu vo svojich
   farbách. Vďaka tomu vzorové weby neobsahujú žiadnu cudziu fotku.
   Kreslí sa okolo stredu 0,0 v štvorci zhruba 200 × 200.
   ─────────────────────────────────────────────────────────────────── */
const A = "var(--akc)", B = "var(--akc2)", T = "var(--text)", P = "var(--bg)", C = "var(--ciara)";
const k = (x: number, y: number, r: number, f: string, e = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const d = (cesta: string, f: string, e = "") => `<path d="${cesta}" fill="${f}" ${e}/>`;
const o = (x: number, y: number, w: number, h: number, r: number, f: string, e = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const ciara = (cesta: string, f: string, w = 3) => d(cesta, "none", `stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
const dokola = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${(360 / n) * i})">${f(i)}</g>`).join("");

const kvet = (f: string, stred: string, n = 9) => dokola(n, () => `<ellipse cx="0" cy="-52" rx="19" ry="44" fill="${f}"/>`) + k(0, 0, 21, stred);
/** Každý motív má tri verzie, aby sa v galérii neopakovali. */
const PREDMETY: Partial<Record<Motiv, [string, string, string]>> = {
  kvety: [
    kvet(A, T),
    `${ciara("M0 95C-4 40 6 0 0 -40M0 40C30 30 44 8 46 -14M-1 60C-34 52 -46 28 -48 6", T, 5)}<g transform="translate(0 -62) scale(.5)">${kvet(A, T, 8)}</g><g transform="translate(50 -26) scale(.34)">${kvet(B, T, 7)}</g><g transform="translate(-52 -4) scale(.38)">${kvet(P, A, 9)}</g>`,
    `${ciara("M0 95V-20", T, 5)}${d("M0 -92C-52 -70 -52 -14 0 -10C52 -14 52 -70 0 -92z", A)}${d("M0 -92C-22 -64 -22 -30 0 -10C22 -30 22 -64 0 -92z", B, 'opacity=".55"')}${d("M0 70C-50 60 -62 20 -58 0C-24 12 -4 36 0 70zM0 82C40 74 56 42 54 20C24 30 4 52 0 82z", T)}`,
  ],
  strih: [
    `<g transform="rotate(-38)">${ciara("M0 0L-15 -98M0 0L15 -98", T, 11)}${k(-22, 50, 25, "none", `stroke="${A}" stroke-width="12"`)}${k(22, 50, 25, "none", `stroke="${A}" stroke-width="12"`)}${ciara("M-15 28L0 0L15 28", A, 11)}${k(0, 0, 6, P)}</g>`,
    `<g transform="rotate(18)">${o(-88, -34, 176, 26, 6, A)}${Array.from({ length: 21 }, (_, i) => o(-84 + i * 8.2, -10, i < 11 ? 3 : 5, 48, 1.500, A)).join("")}</g>`,
    `<g transform="rotate(-24)">${o(-13, -96, 40, 104, 4, C)}${o(-13, -96, 9, 104, 2, P)}${o(-9, 8, 26, 90, 12, A)}${k(4, 12, 6, T)}</g>`,
  ],
  cinka: [
    `${k(0, 0, 92, T)}${k(0, 0, 80, P)}${k(0, 0, 72, T)}${dokola(3, () => o(-17, -58, 34, 24, 12, P))}${k(0, 0, 22, P)}${k(0, 0, 10, T)}`,
    `<g transform="rotate(-28)">${o(-60, -7, 120, 14, 4, C)}${[-1, 1].map((s) => o(s * 62 - 13, -52, 26, 104, 5, T) + o(s * 88 - 9, -38, 18, 76, 5, T)).join("")}</g>`,
    `${d("M-30 -30C-34 -92 34 -92 30 -30L46 -16H-46z", T)}${d("M-17 -34C-20 -72 20 -72 17 -34z", P)}${d("M-42 -30H42C82 8 72 84 38 90H-38C-72 84 -82 8 -42 -30z", T)}${k(0, 34, 26, P)}`,
  ],
  salka: [
    `${k(0, 0, 94, P, `stroke="${C}" stroke-width="3"`)}${o(56, -13, 48, 26, 13, P, `stroke="${C}" stroke-width="3"`)}${k(0, 0, 63, P, `stroke="${C}" stroke-width="3"`)}${k(0, 0, 53, A)}${d("M0 36C-36 10 -32 -24 -12 -22C-4 -21 0 -14 0 -9C0 -14 4 -21 12 -22C32 -24 36 10 0 36z", P)}`,
    `<g transform="rotate(32)"><ellipse rx="54" ry="84" fill="${A}"/>${ciara("M0 -80C-26 -30 26 26 0 80", P, 7)}</g><g transform="translate(66 58) rotate(-30) scale(.45)"><ellipse rx="54" ry="84" fill="${T}"/>${ciara("M0 -80C-26 -30 26 26 0 80", P, 9)}</g>`,
    `${d("M-50 -76H50L36 88H-36z", P, `stroke="${T}" stroke-width="5" stroke-linejoin="round"`)}${d("M-45 -24H45L35 84H-35z", A)}${o(-26, -8, 30, 30, 6, P, 'opacity=".5" transform="rotate(14)"')}${o(-6, 26, 28, 28, 6, P, 'opacity=".4" transform="rotate(-12)"')}${ciara("M10 60L38 -108", T, 6)}`,
  ],
  kamene: [
    `<ellipse cy="70" rx="86" ry="25" fill="${C}"/><ellipse cy="32" rx="62" ry="21" fill="${A}"/><ellipse cy="0" rx="42" ry="17" fill="${C}"/><ellipse cy="-26" rx="25" ry="13" fill="${A}"/>`,
    `${o(-38, -14, 76, 100, 7, P, `stroke="${C}" stroke-width="3"`)}<ellipse cy="-13" rx="38" ry="9" fill="${C}"/>${ciara("M0 -14V-30", T, 3)}${d("M0 -92C24 -62 20 -34 0 -30C-20 -34 -24 -62 0 -92z", A)}`,
    `${[-1, 0, 1].map((i) => `<g transform="rotate(${i * 46} 0 60)">${d("M0 66C-32 26 -28 -34 0 -74C28 -34 32 26 0 66z", i ? C : A)}</g>`).join("")}${ciara("M-84 82C-50 72 -30 92 0 82S50 72 84 82", A, 3)}`,
  ],
  tanier: [
    `${k(0, 0, 95, P, `stroke="${C}" stroke-width="3"`)}${k(0, 0, 70, A)}${k(0, 0, 60, B)}${dokola(3, (i) => k(0, -34, 13, i ? A : T))}${dokola(4, () => d("M12 -22C22 -30 34 -24 34 -10C22 -8 14 -12 12 -22z", P))}`,
    `${k(0, 0, 88, P, `stroke="${C}" stroke-width="3"`)}${d("M0 0V-76A76 76 0 0 1 72 -24z", A)}${d("M0 0L72 -24A76 76 0 0 1 45 61z", B)}${d("M0 0L45 61A76 76 0 0 1 -45 61z", T)}${d("M0 0L-45 61A76 76 0 0 1 -72 -24z", A, 'opacity=".55"')}${d("M0 0L-72 -24A76 76 0 0 1 0 -76z", B, 'opacity=".5"')}`,
    `${d("M-88 -6H88C84 56 44 84 0 84S-84 56 -88 -6z", A)}${k(-42, -14, 30, B)}${k(6, -28, 36, T)}${k(52, -12, 26, B)}${d("M-94 -8H94V8H-94z", A)}`,
  ],
  izba: [
    `${d("M-62 90V-20A62 62 0 0 1 62 -20V90z", C)}${d("M-48 90V-20A48 48 0 0 1 48 -20V90z", P)}${k(18, -22, 24, A)}${o(-90, 88, 180, 6, 3, T)}`,
    `${o(-62, -34, 124, 78, 26, A)}${o(-84, 2, 38, 60, 17, A)}${o(46, 2, 38, 60, 17, A)}${o(-50, 26, 100, 32, 10, P, 'opacity=".45"')}${ciara("M-60 62V88M60 62V88", T, 6)}`,
    `${ciara("M0 -100V-52", T, 3)}${d("M-58 8C-58 -72 58 -72 58 8z", A)}${k(0, 12, 15, B)}${o(-70, 72, 140, 8, 4, T)}${ciara("M-48 80V100M48 80V100", T, 5)}`,
  ],
  karty: [
    `${[[-20, C], [-2, B], [16, A]].map(([r, f]) => `<g transform="rotate(${r} 0 90)">${o(-48, -78, 96, 136, 10, String(f), `stroke="${P}" stroke-width="4"`)}</g>`).join("")}<g transform="rotate(16 0 90)">${d("M0 -46L11 -20L38 -18L17 0L24 27L0 12L-24 27L-17 0L-38 -18L-11 -20z", P)}</g>`,
    `${o(-58, -84, 116, 168, 12, A)}${o(-46, -72, 92, 84, 6, P)}${d("M0 -62L28 -30L0 2L-28 -30z", B)}${o(-46, 26, 92, 8, 4, P)}${o(-46, 44, 60, 8, 4, P)}`,
    `${d("M-78 -40L0 -74L78 -40L0 -6z", B)}${d("M-78 -40L0 -6V82L-78 48z", A)}${d("M78 -40L0 -6V82L78 48z", T, 'opacity=".85"')}${d("M-20 -66L58 -31V-8L38 -17V-22L-39 -57z", P)}`,
  ],
  tricko: [
    `${d("M-32 -80C-18 -62 18 -62 32 -80L88 -48L66 -4L48 -14V86H-48V-14L-66 -4L-88 -48z", A)}<g transform="translate(0 4) scale(.3)">${kvet(P, B, 8)}</g>`,
    `${d("M-32 -80C-18 -62 18 -62 32 -80L88 -48L66 -4L48 -14V86H-48V-14L-66 -4L-88 -48z", T)}${ciara("M-24 26L0 2L24 26M-24 46L0 22L24 46", B, 8)}`,
    `${d("M-62 -22H62L72 90H-72z", B)}${ciara("M-30 -20C-30 -92 30 -92 30 -20", T, 8)}${d("M0 6L22 34L0 62L-22 34z", A)}`,
  ],
  vrstvy: [
    [44, 4, -36].map((y, i) => d(`M0 ${y - 48}L86 ${y}L0 ${y + 48}L-86 ${y}z`, [C, T, A][i], `opacity="${[1, 0.75, 0.95][i]}"`)).join(""),
    `${o(-46, -92, 92, 184, 20, T)}${o(-39, -85, 78, 170, 14, P)}${o(-29, -58, 44, 22, 9, C)}${o(-15, -28, 44, 22, 9, A)}${o(-29, 2, 50, 22, 9, C)}${o(-29, 50, 58, 20, 10, A)}`,
    `${[86, 62, 38].map((r, i) => k(0, 0, r, "none", `stroke="${i === 1 ? C : A}" stroke-width="7" opacity="${0.4 + i * 0.3}"`)).join("")}${k(0, 0, 16, A)}`,
  ],
};

/** Kresba s predmetom. siroka = pozadie cez celú šírku s textom v strede. */
export function predmet(motiv: Motiv, seed: number, siroka: boolean): string {
  /* Motív s bohatou sadou (kresby/) má prednosť pred starými tvarmi. */
  const bohata = zoSady(motiv, seed, siroka);
  if (bohata) return bohata;
  const p = PREDMETY[motiv];
  if (!p) return "";
  if (siroka) {
    const miesta: [number, number, number, number][] = [[170, 190, 1.500, -12], [1070, 560, 1.700, 10], [1050, 130, 0.95, 24], [150, 620, 1.050, 16], [600, 760, 0.9, 0]];
    return `<svg viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0H1200V760H0z" fill="var(--plocha)"/>${miesta.map(([x, y, m, r], i) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${m})">${p[(i + seed) % 3]}</g>`).join("")}</svg>`;
  }
  const podklad = ["var(--plocha)", "var(--ton1)", "var(--ton2)"][seed % 3];
  const kruh = seed % 2 ? `<circle cx="200" cy="240" r="176" fill="var(--bg)" opacity=".45"/>` : "";
  return `<svg viewBox="0 0 400 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0H400V480H0z" fill="${podklad}"/>${kruh}<g transform="translate(200 240) scale(1.280)">${p[seed % 3]}</g></svg>`;
}
