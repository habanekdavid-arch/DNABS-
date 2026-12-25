/* ── PIZZERIA A REŠTAURÁCIA (motív „tanier") ─────────────────────────
   Pozri PRAVIDLA.md. Svetlo zľava zhora, tieň vpravo dole, farby len
   z palety webu. Každé id je odvodené od `p`, aby sa dve kresby na
   jednej stránke navzájom nepokazili.
   Téma „trattoria" má SVETLÉ pozadie, preto sú predmety tmavšie než
   podklad a odlesky sú striedme — inak by sa kresba na papieri stratila.
   ─────────────────────────────────────────────────────────────────── */

/* Odtiene palety. Miešame cez color-mix, aby kresba šla za farbou webu. */
const svetl = (c: string, n: number) => `color-mix(in srgb, #fff ${n}%, ${c})`;
const tmav = (c: string, n: number) => `color-mix(in srgb, #000 ${n}%, ${c})`;
/** Zmes dvoch farieb palety — tak vznikne drevo, zeleň aj omáčka. */
const zmes = (a: string, b: string, n: number) => `color-mix(in srgb, ${a} ${n}%, ${b})`;
const AKC = "var(--akc)", AKC2 = "var(--akc2)", TXT = "var(--text)", BG = "var(--bg)", PLO = "var(--plocha)";

/* Materiály dielne — všetko len z palety. Držíme ich v lokálnych CSS
   premenných kresby: zápis je kratší a kresba sa zmestí do limitu. */
const DREVO = "var(--kd)";    /* doska a varecha */
const DREVO2 = "var(--kd2)";  /* svetlejší javor — valček */
const ZELEN = "var(--kz)";    /* bazalka a vňať */
const OMAC = "var(--ko)";     /* paradajková omáčka */
const KERAM = "var(--kk)";    /* porcelán */
const OBRYS = "var(--kob)";   /* obrys skla — inak sa na papieri stratí */
const LIAT = "var(--kl)";     /* liatina hrnca */

/** Hodnoty tých premenných — platia len vnútri jednej kresby. */
const materialy = (p: string) => `<style>#${p}{`
  + `--kd:${zmes(AKC2, TXT, 62)};--kd2:${zmes(AKC2, TXT, 86)};`
  + `--kz:${zmes(AKC2, TXT, 64)};--ko:${zmes(AKC2, AKC, 14)};`
  + `--kk:${svetl(PLO, 62)};--kob:${tmav(PLO, 42)};--kl:${zmes(TXT, AKC, 72)}}</style>`;

/** Zvislý prechod: svetlá strana hore vľavo, tmavá dole vpravo. */
const prechod = (id: string, od: string, po: string, x2 = 1, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">`
  + `<stop offset="0" stop-color="${od}"/><stop offset="1" stop-color="${po}"/></linearGradient>`;

/** Guľatý prechod so svetlom zľava zhora — na plody a sklo. */
const gula = (id: string, od: string, po: string) =>
  `<radialGradient id="${id}" cx=".34" cy=".26" r=".86">`
  + `<stop offset="0" stop-color="${od}"/><stop offset="1" stop-color="${po}"/></radialGradient>`;

/** Mäkký vrhnutý tieň — vždy vpravo dole. Na svetlom podklade jemnejší. */
const tien = (id: string) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="#000" stop-opacity=".55"/>`
  + `<stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`;

const podTienom = (id: string, x: number, y: number, rx: number, ry: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`;

/** Bod na kružnici — na rozloženie polevy po pizzi. */
const bod = (a: number, r: number) => [
  Math.round(Math.cos((a * Math.PI) / 180) * r),
  Math.round(Math.sin((a * Math.PI) / 180) * r),
];

/** Para: tri jemné stúpajúce vlnky. */
const para = (x: number, y: number, m = 1) =>
  [0, 1, 2].map((i) => {
    const dx = (i - 1) * 24 * m, o = [0.22, 0.30, 0.18][i], d = [0, 10, 20][i];
    return `<path d="M${x + dx} ${y}c-${12 * m} -${24 * m} ${12 * m} -${32 * m} 0 -${56 * m}c-${10 * m} -${18 * m} ${8 * m} -${26 * m} ${2 * m} -${40 * m}"`
      + ` fill="none" stroke="${TXT}" stroke-opacity="${o}" stroke-width="${7 * m}" stroke-linecap="round">`
      + `<animate attributeName="stroke-opacity" values="${o};${o * 0.4};${o}" dur="${4 + i}s" begin="${d * 0.1}s" repeatCount="indefinite"/></path>`;
  }).join("");

/** Bazalkový list: špicatý tvar, stopka, stredná žilka a bočné žilky. */
const list = (x: number, y: number, r: number, m = 1, o = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${Math.round(m * 72) / 100})" opacity="${o}">`
  + `<path d="M-14 4h10" fill="none" stroke="${tmav(ZELEN, 34)}" stroke-width="6" stroke-linecap="round"/>`
  + `<path d="M-4 4c12 -24 34 -36 50 -36s38 12 50 36c-12 20 -34 30 -50 30s-38 -10 -50 -30z" fill="${ZELEN}"/>`
  + `<path d="M46 -32c16 0 38 12 50 36c-12 20 -34 30 -50 30c16 -14 20 -42 0 -66z" fill="#000" opacity=".2"/>`
  + `<path d="M4 2c26 -2 52 -8 78 -2" fill="none" stroke="${tmav(ZELEN, 20)}" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/>`
  + `<path d="${[0, 1, 2].map((i) => `M${18 + i * 22} ${2 - i}c2 -8 6 -14 12 -19`).join("")}${[0, 1].map((i) => `M${26 + i * 22} ${5 - i}c2 7 6 12 11 16`).join("")}" fill="none" stroke="${tmav(ZELEN, 28)}" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>`
  + `<path d="M8 -4c10 -14 26 -22 40 -23" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="6" stroke-linecap="round"/></g>`;

/** Paradajka: guľa so svetlom zľava hore, vňať a stopka. */
const paradajka = (p: string, x: number, y: number, m = 1, r = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${m})">`
  + `<ellipse cx="10" cy="76" rx="68" ry="16" fill="#000" opacity=".16"/>`
  + `<path d="M-70 4c0 -40 32 -66 70 -66s70 26 70 66c0 40 -32 66 -70 66S-70 44 -70 4z" fill="url(#${p}plod)"/>`
  + `<path d="M34 -56c26 12 36 34 36 60c0 36 -28 62 -62 66c46 -14 56 -42 56 -72c0 -22 -12 -42 -30 -54z" fill="#000" opacity=".18"/>`
  + `<path d="M-6 -62c-16 -2 -28 -10 -40 -4c8 -12 26 -12 38 -6c-6 -12 -2 -24 6 -30c6 8 8 18 6 28c12 -10 28 -12 38 -4c-12 -2 -24 6 -36 14z" fill="${ZELEN}"/>`
  + `<rect x="-5" y="-82" width="10" height="24" rx="5" fill="${tmav(ZELEN, 22)}"/>`
  + `<ellipse cx="-28" cy="-26" rx="20" ry="13" fill="#fff" opacity=".30" transform="rotate(-28 -28 -26)"/>`
  + `<ellipse cx="-44" cy="6" rx="7" ry="16" fill="#fff" opacity=".14"/></g>`;

/** Pizza zhora: kôrka, omáčka, syr, saláma, bazalka, rezy a odlesk. */
function pizzaZhora(p: string, m = 1): string {
  const R = 142;
  const salama: [number, number][] = [[-155, 62], [-96, 98], [-32, 66], [26, 100], [88, 62], [152, 96], [-58, 18]];
  const syr: [number, number][] = [[-142, 56], [-74, 94], [-16, 52], [44, 92], [110, 58], [176, 86], [86, 24]];
  return `<g transform="scale(${m})">`
    /* kôrka */
    + `<circle cx="0" cy="0" r="${R}" fill="url(#${p}kora)"/>`
    + `<path d="M${R} 0a${R} ${R} 0 0 1 -${R * 1.42} ${R * 0.71}a${R} ${R} 0 0 0 ${R * 1.42} -${R * 0.71}z" fill="#000" opacity=".12"/>`
    /* spečené pľuzgiere po okraji */
    + [18, 62, 106, 150, 194, 238, 282, 326].map((a, i) => {
      const [bx, by] = bod(a, R - 13);
      return `<circle cx="${bx}" cy="${by}" r="${8 - (i % 3)}" fill="${tmav(AKC2, 46)}" opacity=".38"/>`;
    }).join("")
    /* omáčka */
    + `<circle cx="0" cy="0" r="${R - 26}" fill="${tmav(AKC2, 34)}"/>`
    + `<circle cx="0" cy="-2" r="${R - 30}" fill="url(#${p}omac)"/>`
    /* syr */
    + syr.map(([a, r], i) => {
      const [sx, sy] = bod(a, r), k = 0.72 - (i % 3) * 0.12;
      return `<g transform="translate(${sx} ${sy}) rotate(${a % 70}) scale(${Math.round(k * 100) / 100})">`
        + `<path d="M-34 2c-6 -16 6 -28 22 -26c8 -14 28 -16 38 -4c16 -2 28 10 22 24c6 14 -10 26 -26 22c-12 10 -30 8 -38 -4c-14 2 -22 -4 -18 -12z" fill="url(#${p}syr)" opacity=".72"/>`
        + `<path d="M-22 -12c8 -10 22 -14 34 -10" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="6" stroke-linecap="round"/></g>`;
    }).join("")
    /* rezy na osem dielov */
    + `<path d="${[0, 45, 90, 135].map((a) => {
      const [ax, ay] = bod(a, R - 28), [bx, by] = bod(a + 180, R - 28);
      return `M${ax} ${ay}L${bx} ${by}`;
    }).join("")}" stroke="${tmav(OMAC, 44)}" stroke-opacity=".42" stroke-width="4"/>`
    /* saláma */
    + salama.map(([a, r], i) => {
      const [sx, sy] = bod(a, r), rr = 21 - (i % 3) * 2;
      return `<circle cx="${sx + 2}" cy="${sy + 3}" r="${rr}" fill="#000" opacity=".16"/>`
        + `<circle cx="${sx}" cy="${sy}" r="${rr}" fill="url(#${p}sal)"/>`;
    }).join("")
    /* bazalka */
    + list(-66, -62, -24, 0.68) + list(30, -100, 16, 0.6) + list(-16, 70, -14, 0.64)
    /* odlesk na ľavej hornej hrane kôrky */
    + `<path d="M${-R + 16} -42a${R - 10} ${R - 10} 0 0 1 72 -78" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="10" stroke-linecap="round"/>`
    + `</g>`;
}

/** Drevená doska pod pizzu: hrúbka, letokruhy a odlesk na hrane. */
function doska(p: string, R = 182): string {
  return `<g>`
    + podTienom(p + "t", 20, R * 0.78, R * 1.12, R * 0.26)
    + `<circle cx="9" cy="15" r="${R}" fill="${tmav(DREVO, 40)}"/>`
    + `<circle cx="0" cy="0" r="${R}" fill="url(#${p}drevo)"/>`
    + `<circle cx="0" cy="0" r="${R - 9}" fill="none" stroke="${tmav(DREVO, 22)}" stroke-opacity=".5" stroke-width="2"/>`
    + [0, 1, 2].map((i) => `<path d="M${-R + 22 + i * 10} ${-60 + i * 54}c${R * 0.6} ${-18 + i * 12} ${R * 1.2} ${10 - i * 6} ${2 * R - 44 - i * 20} ${i * 4}" fill="none" stroke="${tmav(DREVO, 26)}" stroke-opacity=".30" stroke-width="4" stroke-linecap="round"/>`).join("")
    + `<path d="M${-R + 6} -40a${R - 4} ${R - 4} 0 0 1 86 -94" fill="none" stroke="#fff" stroke-opacity=".26" stroke-width="9" stroke-linecap="round"/>`
    + `</g>`;
}

/** Fľaša oleja: sklo s obrysom, hladina, kovový uzáver, štítok a odlesk. */
function flasa(p: string, m = 1): string {
  const silueta = "M-64 -34c0 -34 42 -42 42 -78v-74h44v74c0 36 42 44 42 78v234c0 20 -18 30 -64 30s-64 -10 -64 -30z";
  return `<g transform="scale(${m})">`
    + podTienom(p + "t", 26, 232, 104, 24)
    /* kovový uzáver a prstenec na hrdle */
    + `<rect x="-27" y="-214" width="54" height="34" rx="7" fill="${tmav(AKC2, 34)}"/>`
    + `<rect x="-27" y="-214" width="22" height="34" rx="7" fill="#fff" opacity=".22"/>`
    + `<rect x="-25" y="-184" width="50" height="13" rx="5" fill="${tmav(AKC2, 48)}"/>`
    /* sklo */
    + `<path d="${silueta}" fill="url(#${p}sklo)" opacity=".92"/>`
    /* olej vnútri */
    + `<path d="M-56 -26c0 -28 34 -36 34 -70v-66h20v66c0 34 34 42 34 70v222c0 14 -14 22 -44 22s-44 -8 -44 -22z" fill="url(#${p}olej)"/>`
    + `<ellipse cx="0" cy="-26" rx="56" ry="9" fill="${svetl(AKC2, 34)}" opacity=".7"/>`
    /* tmavá strana vpravo */
    + `<path d="M34 -84c14 16 30 26 30 50v234c0 15 -11 24 -36 28c13 -7 16 -14 16 -24v-238c0 -22 -10 -34 -22 -42z" fill="#000" opacity=".16"/>`
    /* štítok */
    + `<rect x="-56" y="44" width="112" height="98" rx="9" fill="${AKC}"/>`
    + `<rect x="-56" y="44" width="112" height="9" rx="4" fill="#fff" opacity=".22"/>`
    + `<path d="M0 68c-16 12 -26 26 -26 40c0 16 12 26 26 26s26 -10 26 -26c0 -14 -10 -28 -26 -40z" fill="${svetl(AKC2, 46)}"/>`
    + `<path d="M-8 78c-10 10 -14 20 -14 30" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>`
    + `<rect x="-30" y="126" width="60" height="6" rx="3" fill="#fff" opacity=".4"/>`
    /* obrys a odlesk */
    + `<path d="${silueta}" fill="none" stroke="${OBRYS}" stroke-opacity=".55" stroke-width="3"/>`
    + `<path d="M-48 -18c-4 16 -6 32 -6 52v160" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="10" stroke-linecap="round"/>`
    + `<path d="M-14 -170c0 20 -2 36 -10 50" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="6" stroke-linecap="round"/>`
    + `</g>`;
}

/** Pohár vína: kalich, hladina, stopka, noha a odlesk. */
function poharVina(p: string, m = 1): string {
  const kalich = "M-86 -140c-4 24 -2 50 4 78c10 48 38 82 82 90c44 -8 72 -42 82 -90c6 -28 8 -54 4 -78z";
  return `<g transform="scale(${m})">`
    + podTienom(p + "t", 24, 202, 96, 22)
    /* noha a stopka */
    + `<path d="M-72 192c0 -14 32 -18 72 -18s72 4 72 18c0 12 -32 16 -72 16s-72 -4 -72 -16z" fill="url(#${p}sklo)"/>`
    + `<path d="M-72 192c0 -14 32 -18 72 -18s72 4 72 18c0 12 -32 16 -72 16s-72 -4 -72 -16z" fill="none" stroke="${OBRYS}" stroke-opacity=".5" stroke-width="3"/>`
    + `<path d="M-10 28h20v148h-20z" fill="url(#${p}sklo)"/>`
    + `<path d="M-10 28h20v148h-20z" fill="none" stroke="${OBRYS}" stroke-opacity=".5" stroke-width="3"/>`
    /* kalich */
    + `<path d="${kalich}" fill="url(#${p}sklo)" opacity=".9"/>`
    /* víno */
    + `<path d="M-78 -62c2 10 4 20 6 30c10 44 34 74 72 82c38 -8 62 -38 72 -82c2 -10 4 -20 6 -30z" fill="url(#${p}vino)"/>`
    + `<ellipse cx="0" cy="-62" rx="78" ry="14" fill="${svetl(AKC, 10)}"/>`
    + `<ellipse cx="-26" cy="-64" rx="28" ry="6" fill="#fff" opacity=".26"/>`
    /* tmavá strana */
    + `<path d="M58 -140h26c4 24 2 50 -4 78c-10 48 -38 82 -82 90c38 -22 62 -58 66 -102c2 -22 0 -44 -6 -66z" fill="#000" opacity=".13"/>`
    /* obrys a odlesk */
    + `<path d="${kalich}" fill="none" stroke="${OBRYS}" stroke-opacity=".55" stroke-width="3"/>`
    + `<path d="M-72 -118c0 54 12 98 32 126" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="10" stroke-linecap="round"/>`
    + `<path d="M-46 186c22 -4 48 -5 74 -4" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="5" stroke-linecap="round"/>`
    + `</g>`;
}

/** Spoločné definície pre jednu kresbu. */
const defs = (p: string) => `<defs>`
  + prechod(p + "kora", svetl(AKC2, 34), tmav(AKC2, 30))
  + prechod(p + "omac", svetl(OMAC, 10), tmav(OMAC, 24), 0.6, 1)
  + prechod(p + "syr", svetl(AKC2, 46), svetl(AKC2, 12), 0.5, 1)
  + prechod(p + "drevo", svetl(DREVO, 18), tmav(DREVO, 28))
  + prechod(p + "drevo2", svetl(DREVO2, 32), tmav(DREVO2, 18))
  + prechod(p + "keram", svetl(PLO, 78), tmav(PLO, 18))
  + prechod(p + "sklo", svetl(PLO, 26), tmav(PLO, 28))
  + prechod(p + "olej", svetl(AKC2, 18), tmav(AKC2, 22), 0.5, 1)
  + prechod(p + "stol", svetl(DREVO2, 10), tmav(DREVO2, 22), 0.2, 1)
  + prechod(p + "cest", svetl(AKC2, 70), svetl(AKC2, 40), 0.5, 1)
  + prechod(p + "liat", svetl(LIAT, 14), tmav(LIAT, 26))
  + gula(p + "plod", svetl(AKC, 16), tmav(AKC, 36))
  + gula(p + "sal", tmav(AKC, 6), tmav(AKC, 46))
  + gula(p + "vino", svetl(AKC, 2), tmav(AKC, 52))
  + tien(p + "t")
  + `</defs>`;

/* ── ÚVODNÁ SCÉNA ─────────────────────────────────────────────────────
   Text webu sedí v strede, preto je stredový pruh pokojný: doska s pizzou
   je vľavo, olej a víno vpravo, múka a paradajky v popredí dole. */
export function hero(seed: number): string {
  const p = `t${seed}h`;
  /* Plátno 1440 × 780 zodpovedá hero pruhu na počítači. Na mobile
     (390 × 680) sa scéna oreže VODOROVNE — vidno len pruh okolo x = 720,
     preto tam doska s pizzou prejde do stredu a vedľajšie veci zmiznú. */
  return `<svg viewBox="0 0 1440 780" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`
    + `<style>`
    + `#${p} .sirok{transform:translate(266px,548px) scale(.84)}`
    + `#${p} .uzke{display:none}`
    + `@media (max-width:760px){`
    + `#${p} .sirok{transform:translate(718px,516px) scale(.92)}`
    + `#${p} .lenSirok{display:none}`
    + `#${p} .uzke{display:block}}`
    + `</style>`
    + `<g id="${p}">`
    + materialy(p)
    + defs(p)
    + `<defs><radialGradient id="${p}svetlo" cx=".18" cy=".04" r=".95">`
    + `<stop offset="0" stop-color="#fff" stop-opacity=".75"/>`
    + `<stop offset=".5" stop-color="${svetl(AKC2, 50)}" stop-opacity=".18"/>`
    + `<stop offset="1" stop-color="${BG}" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="${p}kut" cx=".92" cy="1" r=".8">`
    + `<stop offset="0" stop-color="${tmav(AKC, 30)}" stop-opacity=".14"/>`
    + `<stop offset="1" stop-color="${BG}" stop-opacity="0"/></radialGradient></defs>`
    + `<rect width="1440" height="780" fill="${BG}"/>`
    + `<rect width="1440" height="780" fill="url(#${p}svetlo)"/>`
    + `<rect width="1440" height="780" fill="url(#${p}kut)"/>`
    /* pozadie: obkladačky vľavo hore a police vpravo */
    + `<g class="lenSirok" opacity=".5">`
    + [0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) =>
      `<rect x="${-10 + c * 96 + (r % 2) * 48}" y="${-6 + r * 96}" width="88" height="88" rx="6" fill="none" stroke="${TXT}" stroke-opacity=".1" stroke-width="3"/>`).join("")).join("")
    + `</g>`
    + `<g class="lenSirok">`
    + [0, 1].map((i) => `<rect x="1120" y="${150 + i * 112}" width="300" height="11" rx="5" fill="${TXT}" opacity=".12"/>`).join("")
    + [0, 1, 2, 3, 4].map((i) => {
      const x = 1146 + i * 54, y = 94 + (i % 2) * 112, h = 56 - (i % 3) * 8;
      return `<path d="M${x} ${y + 56}v-${h}c0 -10 9 -12 9 -22v-10h14v10c0 10 9 12 9 22v${h}z" fill="${TXT}" opacity="${0.08 + (i % 2) * 0.03}"/>`;
    }).join("")
    + `<path d="M1368 150v-40c0 -18 12 -30 26 -30s26 12 26 30v40z" fill="${TXT}" opacity=".09"/>`
    + `</g>`
    /* stôl cez celú šírku — drží scénu pokope pri každom oreze */
    + `<path d="M0 600c246 -26 468 -20 720 3s504 26 720 2V780H0z" fill="url(#${p}stol)"/>`
    + `<path d="M0 600c246 -26 468 -20 720 3s504 26 720 2v16c-220 24 -470 21 -720 -2s-468 -29 -720 -3z" fill="${svetl(DREVO2, 30)}" opacity=".6"/>`
    + `<path d="M0 600c246 -26 468 -20 720 3s504 26 720 2" fill="none" stroke="${tmav(DREVO, 26)}" stroke-opacity=".3" stroke-width="3"/>`
    + [0, 1, 2].map((i) => `<path d="M${40 + i * 470} ${676 + i * 22}c170 -12 340 -6 480 10" fill="none" stroke="${tmav(DREVO, 20)}" stroke-opacity=".18" stroke-width="4" stroke-linecap="round"/>`).join("")
    /* hlavný predmet: doska s pizzou vľavo od textu, na mobile v strede */
    + `<g class="sirok"><g transform="scale(1 .74)">${doska(p, 180)}<g transform="translate(-4 -6)">${pizzaZhora(p, 1.04)}</g>`
    /* múka na okraji dosky */
    + [[-162, 150, 26], [-88, 186, 18], [40, 188, 22], [148, 152, 15]].map(([x, y, r]) =>
      `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.5}" fill="#fff" opacity=".26"/>`).join("")
    + `</g></g>`
    /* fľaša oleja a pohár vína vpravo od textu */
    + `<g class="lenSirok" transform="translate(1108 442) scale(.88)">${flasa(p, 1)}</g>`
    + `<g class="lenSirok" transform="translate(1258 506) scale(.62)">${poharVina(p, 1)}</g>`
    + `<g class="lenSirok">${paradajka(p, 1040, 648, 0.58, -8)}${paradajka(p, 972, 676, 0.44, 12)}`
    + list(1098, 678, -16, 0.86) + `</g>`
    /* popredie pod textom: paradajky, bazalka, múka */
    + `<g class="lenSirok">${paradajka(p, 150, 714, 0.6, -10)}${paradajka(p, 236, 744, 0.48, 14)}`
    + list(300, 724, -18, 0.9)
    + `${paradajka(p, 1296, 712, 0.56, 8)}${paradajka(p, 1192, 740, 0.44, -16)}`
    + list(1118, 730, 8, 0.95)
    + [[214, 768, 70], [1250, 762, 66]].map(([x, y, r]) =>
      `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.2}" fill="#fff" opacity=".18"/>`).join("")
    + `</g>`
    /* mobil: pri pizzi ostanú dve paradajky a list, nech výrez nie je holý */
    + `<g class="uzke">${paradajka(p, 566, 706, 0.56, -12)}${paradajka(p, 874, 720, 0.48, 10)}`
    + list(638, 736, -14, 0.8) + `</g>`
    + `</g></svg>`;
}

/** Rám pre kresbu do galérie: podklad, svetlo zľava hore, obsah. */
const ram = (p: string, podklad: string, telo: string) =>
  `<svg viewBox="0 0 400 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`
  + `<g id="${p}">` + materialy(p) + defs(p)
  + `<defs><radialGradient id="${p}sv" cx=".26" cy=".16" r=".9">`
  + `<stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`
  + `<rect width="400" height="480" fill="${podklad}"/><rect width="400" height="480" fill="url(#${p}sv)"/>`
  + telo + `</g></svg>`;

/* ── GALÉRIA: šesť rôznych kresieb ───────────────────────────────────── */
export const galeria: ((seed: number) => string)[] = [
  /* 1 — pizza na drevenej doske */
  (s) => { const p = `t${s}g1`; return ram(p, PLO, `<g transform="translate(198 248) scale(.88)">${doska(p, 176)}${pizzaZhora(p, 1.05)}`
    + [[-150, 150, 22], [20, 180, 18], [140, 120, 14]].map(([x, y, r]) =>
      `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.4}" fill="#fff" opacity=".34"/>`).join("") + `</g>`); },

  /* 2 — valček na vyvaľkanom ceste */
  (s) => { const p = `t${s}g2`; return ram(p, `var(--ton2)`, ``
    + podTienom(p + "t", 214, 362, 158, 36)
    /* cesto */
    + `<ellipse cx="200" cy="322" rx="140" ry="62" fill="${tmav(AKC2, 30)}"/>`
    + `<ellipse cx="196" cy="312" rx="140" ry="60" fill="url(#${p}cest)"/>`
    + `<ellipse cx="196" cy="312" rx="140" ry="60" fill="none" stroke="${tmav(AKC2, 26)}" stroke-opacity=".35" stroke-width="3"/>`
    + [[150, 316], [222, 304], [186, 344], [262, 334], [120, 334], [248, 288]].map(([x, y], i) =>
      `<ellipse cx="${x}" cy="${y}" rx="${10 - i * 0.8}" ry="${6 - i * 0.4}" fill="${tmav(AKC2, 24)}" opacity=".26"/>`).join("")
    + `<path d="M74 300c20 -22 58 -36 108 -38" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="10" stroke-linecap="round"/>`
    + [[124, 290], [240, 288], [174, 356], [278, 344], [96, 342], [206, 276]].map(([x, y], i) =>
      `<ellipse cx="${x}" cy="${y}" rx="${9 - i * 0.7}" ry="4" fill="#fff" opacity=".55"/>`).join("")
    /* valček leží na ceste */
    + `<g transform="translate(198 230) rotate(-10)">`
    + `<ellipse cx="12" cy="62" rx="162" ry="20" fill="#000" opacity=".16"/>`
    /* rukoväte: tenké valce s guľatým koncom */
    + [-1, 1].map((d) => `<g transform="translate(${d * 118} 0)">`
      + `<rect x="${d > 0 ? 0 : -58}" y="-13" width="58" height="26" rx="13" fill="url(#${p}drevo)"/>`
      + `<ellipse cx="${d * 50}" cy="0" rx="9" ry="13" fill="${svetl(DREVO, 22)}"/>`
      + `<path d="M${d * 10} -11c${d * 16} -2 ${d * 30} -1 ${d * 38} 1" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="5" stroke-linecap="round"/>`
      + `</g>`).join("")
    /* telo */
    + `<rect x="-126" y="-39" width="252" height="78" rx="14" fill="url(#${p}drevo2)"/>`
    + [-1, 1].map((d) => `<ellipse cx="${d * 126}" cy="0" rx="12" ry="39" fill="${d > 0 ? tmav(DREVO2, 20) : svetl(DREVO2, 20)}"/>`).join("")
    + `<path d="M-126 8h252v17c0 8 -6 14 -14 14h-224c-8 0 -14 -6 -14 -14z" fill="#000" opacity=".2"/>`
    /* prstence pri krajoch a letokruhy */
    + [-1, 1].map((d) => `<path d="M${d * 104} -36c7 24 7 50 0 72" fill="none" stroke="${tmav(DREVO2, 30)}" stroke-opacity=".4" stroke-width="5" stroke-linecap="round"/>`).join("")
    + [-1, 1].map((d) => `<path d="M${d * 52} -36c-6 24 -6 50 0 72" fill="none" stroke="${tmav(DREVO2, 26)}" stroke-opacity=".3" stroke-width="4" stroke-linecap="round"/>`).join("")
    + `<path d="M-96 -22c58 -11 156 -11 200 -3" fill="none" stroke="#fff" stroke-opacity=".26" stroke-width="7" stroke-linecap="round"/>`
    + `<rect x="-126" y="-39" width="252" height="78" rx="14" fill="none" stroke="${tmav(DREVO2, 34)}" stroke-opacity=".3" stroke-width="3"/>`
    + `</g>`
    /* múka v popredí */
    + [[104, 408, 34], [226, 422, 46], [324, 398, 24]].map(([x, y, r]) =>
      `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.3}" fill="#fff" opacity=".5"/>`).join("")
    + [[150, 396], [262, 406], [86, 388]].map(([x, y], i) =>
      `<circle cx="${x}" cy="${y}" r="${5 - i}" fill="#fff" opacity=".6"/>`).join("")); },

  /* 3 — paradajka s bazalkovou vetvičkou */
  (s) => { const p = `t${s}g3`; return ram(p, PLO, ``
    + podTienom(p + "t", 206, 372, 146, 30)
    /* vetvička za plodom */
    + `<g transform="translate(286 206)"><path d="M0 150c-10 -54 -6 -104 10 -150" fill="none" stroke="${tmav(ZELEN, 18)}" stroke-width="7" stroke-linecap="round"/>`
    + list(6, 104, 34, 1.26) + list(0, 100, 154, 1.06) + list(10, 46, 12, 1.34) + list(4, 42, 176, 1) + list(16, -10, -12, 1.14) + `</g>`
    + paradajka(p, 168, 272, 1.32, -6)
    + paradajka(p, 300, 356, 0.6, 14)
    + list(96, 376, -24, 0.9)); },

  /* 4 — fľaša olivového oleja */
  (s) => { const p = `t${s}g4`; return ram(p, `var(--ton1)`, `<g transform="translate(192 222) scale(.92)">${flasa(p, 1)}</g>`
    + list(312, 372, -22, 0.86) + paradajka(p, 322, 420, 0.42, 10)
    + [[108, 432, 40], [230, 444, 32]].map(([x, y, r]) =>
      `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.26}" fill="#fff" opacity=".34"/>`).join("")); },

  /* 5 — tanier cestovín s omáčkou */
  (s) => { const p = `t${s}g5`; return ram(p, `var(--ton2)`, ``
    + podTienom(p + "t", 212, 348, 168, 38)
    /* tanier */
    + `<ellipse cx="204" cy="282" rx="168" ry="118" fill="${tmav(PLO, 22)}"/>`
    + `<ellipse cx="200" cy="272" rx="168" ry="118" fill="url(#${p}keram)"/>`
    + `<ellipse cx="200" cy="276" rx="130" ry="88" fill="${tmav(PLO, 10)}"/>`
    + `<ellipse cx="200" cy="274" rx="126" ry="85" fill="${KERAM}"/>`
    /* hniezdo cestovín */
    + `<defs><clipPath id="${p}hn"><ellipse cx="198" cy="268" rx="122" ry="80"/></clipPath></defs>`
    + `<ellipse cx="202" cy="280" rx="118" ry="74" fill="${tmav(AKC2, 30)}" opacity=".5"/>`
    + `<g clip-path="url(#${p}hn)">`
    + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((i) => {
      const r = i * 21 - 12, rx = 116 - (i % 5) * 13, ry = 62 - (i % 4) * 11;
      const c = i % 3 === 0 ? svetl(AKC2, 66) : i % 3 === 1 ? svetl(AKC2, 44) : tmav(AKC2, 16);
      return `<ellipse cx="${194 + (i % 4) * 7}" cy="${264 + (i % 3) * 8}" rx="${rx}" ry="${ry}" fill="none" stroke="${c}" stroke-width="9" transform="rotate(${r} 198 268)"/>`;
    }).join("")
    + `</g>`
    /* pramene, ktoré prepadli cez hniezdo */
    + [0, 1, 2].map((i) => `<path d="M${132 + i * 58} ${326 - i * 6}c18 14 44 18 70 10" fill="none" stroke="${i % 2 ? svetl(AKC2, 60) : svetl(AKC2, 38)}" stroke-width="7" stroke-linecap="round"/>`).join("")
    /* omáčka a bazalka navrchu */
    + `<path d="M152 236c34 -18 72 -14 92 10c16 20 4 44 -24 48c-32 6 -52 -6 -66 -22c-12 -14 -10 -30 -2 -36z" fill="${tmav(OMAC, 16)}"/>`
    + `<path d="M160 234c30 -16 66 -12 84 10c14 18 4 38 -22 42c-30 4 -48 -6 -60 -20c-10 -12 -10 -26 -2 -32z" fill="url(#${p}omac)"/>`
    + `<ellipse cx="186" cy="246" rx="18" ry="9" fill="#fff" opacity=".18" transform="rotate(-18 186 246)"/>`
    + list(206, 228, -14, 0.64) + list(168, 262, 162, 0.54)
    + paradajka(p, 268, 300, 0.3, 12)
    /* odlesk na ľavej hrane taniera */
    + `<path d="M58 250a168 118 0 0 1 72 -78" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="9" stroke-linecap="round"/>`); },

  /* 6 — pohár červeného vína */
  (s) => { const p = `t${s}g6`; return ram(p, PLO, `<g transform="translate(198 218) scale(.94)">${poharVina(p, 1)}</g>`
    + paradajka(p, 324, 408, 0.4, -12) + list(80, 410, -16, 0.8)); },

];

/* ── O NÁS: liatinový hrniec s omáčkou, vareška a para ───────────────── */
export function onas(seed: number): string {
  const p = `t${seed}o`;
  return ram(p, `var(--ton1)`, ``
    + para(176, 150, 1.1)
    + podTienom(p + "t", 214, 398, 158, 32)
    /* vareška opretá o hrniec */
    + `<g transform="translate(296 198) rotate(26)">`
    + `<rect x="-11" y="-36" width="22" height="206" rx="11" fill="url(#${p}drevo)"/>`
    + `<path d="M0 -108c25 0 42 24 42 52c0 25 -19 44 -42 44s-42 -19 -42 -44c0 -28 17 -52 42 -52z" fill="url(#${p}drevo)"/>`
    + `<path d="M0 -94c17 0 28 17 28 37c0 17 -12 30 -28 30s-28 -13 -28 -30c0 -20 11 -37 28 -37z" fill="#000" opacity=".24"/>`
    + `<path d="M-16 -86c6 -8 16 -12 26 -11" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="7" stroke-linecap="round"/>`
    + `<path d="M-6 -16c-2 54 -2 108 0 154" fill="none" stroke="#fff" stroke-opacity=".24" stroke-width="5" stroke-linecap="round"/>`
    + `</g>`
    /* ušká po bokoch */
    + `<path d="M82 248c-28 -2 -42 10 -42 26c0 14 12 22 30 24" fill="none" stroke="${tmav(LIAT, 18)}" stroke-width="17" stroke-linecap="round"/>`
    + `<path d="M318 248c28 -2 42 10 42 26c0 14 -12 22 -30 24" fill="none" stroke="${tmav(LIAT, 34)}" stroke-width="17" stroke-linecap="round"/>`
    /* telo hrnca */
    + `<path d="M74 236h252l-18 118c-3 22 -30 36 -108 36s-105 -14 -108 -36z" fill="url(#${p}liat)"/>`
    + `<path d="M232 236h94l-18 118c-2 17 -18 28 -58 33c24 -11 32 -22 34 -37z" fill="#000" opacity=".2"/>`
    + `<path d="M96 328c40 12 84 17 128 15c36 -2 64 -7 84 -13" fill="none" stroke="${tmav(LIAT, 30)}" stroke-opacity=".5" stroke-width="5"/>`
    /* okraj a omáčka */
    + `<ellipse cx="200" cy="236" rx="126" ry="36" fill="${tmav(LIAT, 26)}"/>`
    + `<ellipse cx="200" cy="231" rx="126" ry="34" fill="${svetl(LIAT, 16)}"/>`
    + `<ellipse cx="200" cy="233" rx="106" ry="27" fill="${tmav(OMAC, 34)}"/>`
    + `<ellipse cx="200" cy="230" rx="100" ry="24" fill="url(#${p}omac)"/>`
    + [[168, 222], [238, 238], [206, 216], [152, 240]].map(([x, y], i) =>
      `<ellipse cx="${x}" cy="${y}" rx="${14 - i * 2}" ry="${8 - i}" fill="#fff" opacity=".18"/>`).join("")
    + list(212, 218, -14, 0.6) + list(174, 238, 168, 0.52)
    /* odlesk na ľavej strane hrnca */
    + `<path d="M96 262c2 42 8 72 16 94" fill="none" stroke="#fff" stroke-opacity=".30" stroke-width="10" stroke-linecap="round"/>`
    + `<path d="M84 240c22 6 48 9 74 9" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="6" stroke-linecap="round"/>`
    /* paradajky pri hrnci */
    + paradajka(p, 332, 396, 0.46, 12) + paradajka(p, 78, 400, 0.36, -14));
}
