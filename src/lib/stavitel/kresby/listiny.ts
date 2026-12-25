/* ── ÚČTOVNÍCTVO A PORADENSTVO (motív „listiny") ─────────────────────
   Pozri PRAVIDLA.md. Svetlo zľava zhora, tieň vpravo dole, farby len
   z palety. Paleta `ucty` je svetlá (papierové pozadie), takže tvary
   držia jemné tiene a zelené či zlaté plochy, nie tmavé obrysy.
   Každé id má predponu z `seed`, aby sa dve kresby na jednej stránke
   navzájom nepokazili. Na papieroch sú len naznačené riadky — žiadne
   sumy, mená firiem ani dátumy.
   ─────────────────────────────────────────────────────────────────── */

const svetl = (c: string, n: number) => `color-mix(in srgb, #fff ${n}%, ${c})`;
const tmav = (c: string, n: number) => `color-mix(in srgb, #000 ${n}%, ${c})`;
const AKC = "var(--akc)", AKC2 = "var(--akc2)", TXT = "var(--text)", BG = "var(--bg)", PLO = "var(--plocha)";
/** Papier je o chlp svetlejší než pozadie, aby bol na ňom vidieť. */
const PAPIER = `color-mix(in srgb, ${TXT} 5%, ${BG})`;
const HRANA = `color-mix(in srgb, ${TXT} 18%, ${BG})`;

const prechod = (id: string, od: string, po: string, x2 = 1, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">`
  + `<stop offset="0" stop-color="${od}"/><stop offset="1" stop-color="${po}"/></linearGradient>`;

const tien = (id: string) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${tmav(TXT, 10)}" stop-opacity=".55"/>`
  + `<stop offset="1" stop-color="${tmav(TXT, 10)}" stop-opacity="0"/></radialGradient>`;

/** Kontaktný tieň. y musí sedieť na skutočné dno predmetu, inak pláva. */
const podTienom = (id: string, x: number, y: number, rx: number, ry: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`;

/** Naznačené riadky textu. Nikdy nie konkrétne čísla ani mená. */
const riadky = (x: number, y: number, sirky: number[], h = 7, rozstup = 15, f = tmav(PAPIER, 42)) =>
  sirky.map((w, i) => `<rect x="${x}" y="${y + i * rozstup}" width="${w}" height="${h}" rx="${h / 2}" fill="${f}"/>`).join("");

const defs = (p: string) => `<defs>`
  + prechod(p + "pap", svetl(PAPIER, 6), tmav(PAPIER, 10), 0.4, 1)
  + prechod(p + "zel", svetl(AKC, 16), tmav(AKC, 22), 0.5, 1)
  + prechod(p + "zlt", svetl(AKC2, 18), tmav(AKC2, 24), 0.5, 1)
  + prechod(p + "stol", svetl(PLO, 26), tmav(PLO, 12), 0.3, 1)
  + prechod(p + "kov", svetl(PLO, 48), tmav(PLO, 26), 0.6, 1)
  + tien(p + "t")
  + `</defs>`;

/** Stoh listín: niekoľko papierov mierne pootočených, navrchu riadky. */
function stoh(p: string, n = 4): string {
  let t = podTienom(p + "t", 16, 92, 142, 22);
  for (let i = n - 1; i >= 0; i--) {
    const r = (i % 2 ? 1 : -1) * (i * 0.9), dy = -i * 7;
    t += `<g transform="translate(${i * 2} ${dy}) rotate(${r})">`
      + `<rect x="-116" y="-150" width="232" height="240" rx="5" fill="${i === 0 ? `url(#${p}pap)` : tmav(PAPIER, 3 + i * 4)}" stroke="${HRANA}" stroke-width="1.5"/>`
      + (i === 0 ? riadky(-88, -112, [168, 140, 176, 120]) + riadky(-88, -34, [176, 150, 96]) : "")
      + `</g>`;
  }
  /* Zelená spona na hornej hrane */
  return t + `<path d="M-30 -158h60v34a16 16 0 0 1 -32 0v-22" fill="none" stroke="url(#${p}zel)" stroke-width="9" stroke-linecap="round"/>`;
}

/** Pečiatka: drevená rukoväť, kovový driek, zelená podušku pod ňou. */
function peciatka(p: string): string {
  return podTienom(p + "t", 10, 78, 86, 18)
    /* zelená podušku, na ktorej pečiatka stojí */
    + `<ellipse cx="0" cy="66" rx="78" ry="21" fill="${tmav(AKC, 26)}"/>`
    + `<ellipse cx="0" cy="60" rx="78" ry="20" fill="url(#${p}zel)"/>`
    + `<ellipse cx="0" cy="58" rx="58" ry="13" fill="${tmav(AKC, 32)}"/>`
    /* spodná doska s gumou */
    + `<rect x="-54" y="30" width="108" height="22" rx="4" fill="${tmav(PLO, 16)}"/>`
    + `<rect x="-54" y="30" width="108" height="8" rx="4" fill="#fff" opacity=".24"/>`
    /* telo: rovné boky, zreteľné okno so štítkom — nie kupola */
    + `<path d="M-46 -34h92v64H-46z" fill="url(#${p}kov)"/>`
    + `<path d="M-46 -34h26v64h-26z" fill="#fff" opacity=".20"/>`
    + `<rect x="-30" y="-16" width="60" height="26" rx="4" fill="${PAPIER}"/>`
    + riadky(-22, -9, [44, 30], 4, 9)
    /* vrchný hranatý uchop so zlatým pruhom */
    + `<rect x="-58" y="-56" width="116" height="26" rx="7" fill="url(#${p}zlt)"/>`
    + `<rect x="-58" y="-56" width="116" height="9" rx="4.5" fill="#fff" opacity=".30"/>`
    + `<rect x="-34" y="-74" width="68" height="20" rx="6" fill="${tmav(AKC2, 18)}"/>`
    + `<path d="M-50 -24c2 26 4 42 7 52" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="7" stroke-linecap="round"/>`;
}

/** Zakladač stojaci na hrane: chrbát, štítok, kovové oká. */
const zakladac = (p: string, h: number, w: number, farba: string, posun = 0) =>
  `<g transform="translate(${posun} 0)">`
  + `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="4" fill="${farba}"/>`
  + `<rect x="${-w / 2}" y="${-h}" width="${w * 0.3}" height="${h}" rx="4" fill="#fff" opacity=".16"/>`
  + `<rect x="${-w / 2 + 6}" y="${-h + 26}" width="${w - 12}" height="46" rx="4" fill="${PAPIER}"/>`
  + riadky(-w / 2 + 13, -h + 38, [w - 30, w - 46], 5, 11)
  + `<rect x="${-w / 2 + 6}" y="${-28}" width="${w - 12}" height="12" rx="6" fill="#000" opacity=".16"/>`
  + `</g>`;

/** Kalkulačka: telo, displej bez čísel, mriežka tlačidiel. */
function kalkulacka(p: string): string {
  return podTienom(p + "t", 12, 78, 100, 18)
    + `<rect x="-78" y="-96" width="156" height="170" rx="12" fill="url(#${p}kov)"/>`
    + `<rect x="-78" y="-96" width="156" height="170" rx="12" fill="url(#${p}zel)" opacity=".18"/>`
    + `<rect x="-62" y="-80" width="124" height="38" rx="6" fill="${tmav(AKC, 46)}"/>`
    + riadky(-52, -68, [48], 9, 0, svetl(AKC, 46))
    + [0, 1, 2, 3].map((r) => [0, 1, 2].map((c) =>
      `<rect x="${-60 + c * 42}" y="${-28 + r * 24}" width="32" height="17" rx="5" fill="${svetl(PLO, r === 3 && c === 2 ? 0 : 40)}"${r === 3 && c === 2 ? ` opacity=".9"` : ""}/>`).join("")).join("")
    + `<rect x="24" y="-28" width="32" height="41" rx="5" fill="url(#${p}zlt)"/>`
    + `<path d="M-70 -84c2 60 6 110 12 146" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="7" stroke-linecap="round"/>`;
}

/** Okuliare: dve sklá a mostík, ležiace na doske. */
const okuliare = (p: string) =>
  podTienom(p + "t", 8, 30, 118, 14)
  + [-56, 56].map((x) => `<circle cx="${x}" cy="0" r="40" fill="${svetl(PAPIER, 40)}" opacity=".5"/>`
    + `<circle cx="${x}" cy="0" r="40" fill="none" stroke="url(#${p}zlt)" stroke-width="9"/>`
    + `<path d="M${x - 28} -20a40 40 0 0 1 24 -14" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="7" stroke-linecap="round"/>`).join("")
  + `<path d="M-18 -4c8 -10 28 -10 36 0" fill="none" stroke="url(#${p}zlt)" stroke-width="8" stroke-linecap="round"/>`
  + `<path d="M-96 -2l-36 -16M96 -2l36 -16" stroke="url(#${p}zlt)" stroke-width="8" stroke-linecap="round"/>`;

/** Pero so zlatým hrotom. */
const pero = (p: string, r = 0) =>
  `<g transform="rotate(${r})">`
  + `<ellipse cx="6" cy="16" rx="76" ry="9" fill="url(#${p}t)"/>`
  + `<rect x="-78" y="-10" width="128" height="20" rx="10" fill="url(#${p}zel)"/>`
  + `<rect x="-78" y="-10" width="128" height="7" rx="3.5" fill="#fff" opacity=".26"/>`
  + `<path d="M50 -10h18l26 10l-26 10H50z" fill="url(#${p}zlt)"/>`
  + `<path d="M50 -2h40" stroke="${tmav(AKC2, 40)}" stroke-width="3"/>`
  + `<rect x="-62" y="-12" width="12" height="24" rx="4" fill="${tmav(AKC, 34)}"/>`
  + `</g>`;

/* ── ÚVODNÁ SCÉNA ───────────────────────────────────────────────────── */
export function hero(seed: number): string {
  const p = `l${seed}h`;
  return `<svg viewBox="0 0 1440 780" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`
    + `<style>`
    + `#${p} .sirok{transform:translate(268px,516px) scale(.92)}`
    + `#${p} .uzke{display:none}`
    + `@media (max-width:760px){`
    + `#${p} .sirok{transform:translate(720px,520px) scale(1.02)}`
    + `#${p} .lenSirok{display:none}`
    + `#${p} .uzke{display:block}}`
    + `</style>`
    + `<g id="${p}">`
    + defs(p)
    + `<defs><radialGradient id="${p}svetlo" cx=".2" cy=".05" r=".95">`
    + `<stop offset="0" stop-color="#fff" stop-opacity=".9"/>`
    + `<stop offset="1" stop-color="${BG}" stop-opacity="0"/></radialGradient></defs>`
    + `<rect width="1440" height="780" fill="${BG}"/>`
    + `<rect width="1440" height="780" fill="url(#${p}svetlo)"/>`
    /* polica v pozadí vpravo, len náznak */
    + `<g class="lenSirok" opacity=".5">`
    + `<rect x="1120" y="212" width="290" height="10" rx="5" fill="${tmav(PLO, 10)}"/>`
    + [0, 1, 2, 3].map((i) => `<rect x="${1142 + i * 34}" y="${142 + (i % 2) * 14}" width="24" height="${70 - (i % 2) * 14}" rx="3" fill="${i % 2 ? AKC : AKC2}" opacity=".22"/>`).join("")
    + `</g>`
    /* doska stola cez celú šírku */
    + `<path d="M0 596c250 -22 470 -16 720 3s502 22 720 2V780H0z" fill="url(#${p}stol)"/>`
    + `<path d="M0 596c250 -22 470 -16 720 3s502 22 720 2v12c-218 20 -470 18 -720 -2s-468 -25 -720 -3z" fill="#fff" opacity=".5"/>`
    /* hlavný predmet: stoh listín s pečiatkou vedľa */
    + `<g class="sirok">${stoh(p)}</g>`
    + `<g class="lenSirok" transform="translate(470 538) scale(.78)">${peciatka(p)}</g>`
    /* vpravo: zakladače a kalkulačka */
    + `<g class="lenSirok" transform="translate(1196 598)">`
    + podTienom(p + "t", 14, 10, 160, 20)
    + zakladac(p, 196, 54, `url(#${p}zel)`, -92) + zakladac(p, 214, 58, tmav(PAPIER, 16), -30)
    + zakladac(p, 184, 50, `url(#${p}zlt)`, 28) + zakladac(p, 206, 56, tmav(PAPIER, 8), 84)
    + `</g>`
    + `<g class="lenSirok" transform="translate(1016 530) scale(.84)">${kalkulacka(p)}</g>`
    /* popredie pod textom: pero a okuliare po stranách */
    + `<g class="lenSirok" transform="translate(372 712) scale(.8)">${pero(p, -6)}</g>`
    + `<g class="lenSirok" transform="translate(1066 716) scale(.68)">${okuliare(p)}</g>`
    /* mobil: pero pod stohom, nech scéna nie je holá */
    + `<g class="uzke" transform="translate(720 714) scale(.72)">${pero(p, -5)}</g>`
    + `</g></svg>`;
}

/** Rám pre kresbu do galérie. */
const ram = (p: string, podklad: string, telo: string) =>
  `<svg viewBox="0 0 400 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`
  + defs(p)
  + `<defs><radialGradient id="${p}sv" cx=".3" cy=".18" r=".85">`
  + `<stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`
  + `<rect width="400" height="480" fill="${podklad}"/><rect width="400" height="480" fill="url(#${p}sv)"/>`
  + telo + `</svg>`;

/* ── GALÉRIA: šesť rôznych kresieb ───────────────────────────────────── */
export const galeria: ((seed: number) => string)[] = [
  /* 1 — stoh listín so sponou */
  (s) => { const p = `l${s}g1`; return ram(p, PLO, `<g transform="translate(200 300) scale(.86)">${stoh(p)}</g>`); },

  /* 2 — zakladače v poličke */
  (s) => { const p = `l${s}g2`; return ram(p, `var(--ton1)`, ``
    + podTienom(p + "t", 206, 390, 150, 22)
    + `<g transform="translate(200 382)">`
    + zakladac(p, 196, 46, `url(#${p}zel)`, -78) + zakladac(p, 222, 50, tmav(PAPIER, 16), -24)
    + zakladac(p, 184, 44, `url(#${p}zlt)`, 26) + zakladac(p, 208, 48, tmav(PAPIER, 8), 76)
    + `</g>`
    + `<rect x="94" y="382" width="212" height="12" rx="6" fill="${tmav(PLO, 16)}"/>`); },

  /* 3 — kalkulačka */
  (s) => { const p = `l${s}g3`; return ram(p, PLO, `<g transform="translate(200 254) scale(1.08)">${kalkulacka(p)}</g>`); },

  /* 4 — pečiatka s poduškou */
  (s) => { const p = `l${s}g4`; return ram(p, `var(--ton2)`, `<g transform="translate(200 250) scale(1.1)">${peciatka(p)}</g>`); },

  /* 5 — otvorený zošit s perom */
  (s) => { const p = `l${s}g5`; return ram(p, PLO, ``
    + podTienom(p + "t", 208, 332, 150, 22)
    + `<path d="M46 316c52 -22 104 -22 154 -6V134c-50 -16 -102 -16 -154 6z" fill="url(#${p}pap)"/>`
    + `<path d="M354 316c-52 -22 -104 -22 -154 -6V134c50 -16 102 -16 154 6z" fill="${tmav(PAPIER, 5)}"/>`
    + riadky(66, 172, [112, 92, 118, 86], 6, 20)
    + riadky(218, 164, [112, 96, 76], 6, 20)
    + `<path d="M200 134v176" stroke="${tmav(PLO, 18)}" stroke-width="4"/>`
    + `<g transform="translate(252 282) scale(.62)">${pero(p, 22)}</g>`); },

  /* 6 — okuliare na doske */
  (s) => { const p = `l${s}g6`; return ram(p, `var(--ton1)`, `<g transform="translate(200 250) scale(1.18)">${okuliare(p)}</g>`); },
];

/* ── O NÁS: priečinok s dokladmi ─────────────────────────────────────── */
export function onas(seed: number): string {
  const p = `l${seed}o`;
  return ram(p, `var(--ton2)`, ``
    + podTienom(p + "t", 208, 372, 146, 24)
    /* papiere vykúkajúce z priečinka */
    + [-1, 0, 1].map((i) => `<g transform="translate(${200 + i * 16} ${196 + Math.abs(i) * 8}) rotate(${i * 3})">`
      + `<rect x="-78" y="-70" width="156" height="150" rx="5" fill="${i === 0 ? PAPIER : tmav(PAPIER, 6)}"/>`
      + (i === 0 ? riadky(-56, -44, [110, 86, 118], 6, 17) : "") + `</g>`).join("")
    /* predná strana priečinka */
    + `<path d="M98 212h204v126c0 8 -6 14 -14 14H112c-8 0 -14 -6 -14 -14z" fill="url(#${p}zel)"/>`
    + `<path d="M98 212h204v18H98z" fill="#fff" opacity=".18"/>`
    + `<rect x="128" y="250" width="92" height="44" rx="6" fill="${PAPIER}" opacity=".92"/>`
    + riadky(140, 262, [62, 44], 5, 12)
    + `<circle cx="266" cy="272" r="17" fill="url(#${p}zlt)"/>`
    + `<path d="M258 272l6 7l12 -14" fill="none" stroke="${tmav(AKC2, 48)}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="M110 226c2 48 4 82 6 102" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="7" stroke-linecap="round"/>`);
}
