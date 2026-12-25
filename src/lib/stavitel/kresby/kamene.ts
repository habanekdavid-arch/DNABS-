/* ── WELLNESS (motív „kamene") ───────────────────────────────────────
   Pozri PRAVIDLA.md. Svetlo zľava zhora, tieň vpravo dole, farby len
   z palety webu. Každé id je odvodené od `p`, aby sa dve kresby na
   jednej stránke navzájom nepokazili.
   ─────────────────────────────────────────────────────────────────── */

/* Odtiene palety. Miešame cez color-mix, aby kresba šla za farbou webu. */
const svetl = (c: string, n: number) => `color-mix(in srgb, #fff ${n}%, ${c})`;
const tmav = (c: string, n: number) => `color-mix(in srgb, #000 ${n}%, ${c})`;
const AKC = "var(--akc)", AKC2 = "var(--akc2)", TXT = "var(--text)", BG = "var(--bg)", PLO = "var(--plocha)";

/** Zvislý prechod: svetlá strana hore vľavo, tmavá dole vpravo. */
const prechod = (id: string, od: string, po: string, x2 = 1, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">`
  + `<stop offset="0" stop-color="${od}"/><stop offset="1" stop-color="${po}"/></linearGradient>`;

/** Mäkký vrhnutý tieň — vždy vpravo dole. */
const tien = (id: string) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="#000" stop-opacity=".55"/>`
  + `<stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`;

const podTienom = (id: string, x: number, y: number, rx: number, ry: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`;

/** Teplá žiara okolo plameňa. */
const ziara = (id: string) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${svetl(AKC, 40)}" stop-opacity=".55"/>`
  + `<stop offset=".45" stop-color="${AKC}" stop-opacity=".18"/>`
  + `<stop offset="1" stop-color="${AKC}" stop-opacity="0"/></radialGradient>`;

/** Spoločné definície pre jednu kresbu. */
const defs = (p: string) => `<defs>`
  + prechod(p + "kam", svetl(PLO, 44), tmav(PLO, 46), 0.7, 1)
  + prechod(p + "kam2", svetl(PLO, 26), tmav(PLO, 58), 0.7, 1)
  + prechod(p + "vosk", svetl(PLO, 64), svetl(PLO, 18), 0.6, 1)
  + prechod(p + "plamen", svetl(AKC, 72), tmav(AKC, 18), 0.4, 1)
  + prechod(p + "voda", svetl(AKC, 4), tmav(AKC, 62), 0.4, 1)
  + prechod(p + "list", svetl(AKC, 26), tmav(AKC, 44), 0.5, 1)
  + prechod(p + "zlato", svetl(AKC, 36), tmav(AKC, 34), 0.7, 1)
  + prechod(p + "sklo", svetl(PLO, 38), tmav(PLO, 24), 0.6, 1)
  + prechod(p + "uter", svetl(PLO, 50), svetl(PLO, 14), 0.5, 1)
  + prechod(p + "stol", svetl(PLO, 14), tmav(PLO, 34), 0.3, 1)
  + tien(p + "t")
  + ziara(p + "z")
  + `</defs>`;

/* ── PREDMETY ────────────────────────────────────────────────────────── */

/** Jeden okruhliak: svetlé temeno, tmavé brucho, odlesk zľava hore. */
const kamen = (p: string, x: number, y: number, rx: number, ry: number, rot = 0, tmavsi = false) => {
  const c = (n: number) => Math.round(n * 10) / 10;
  const telo = `M${-rx} ${c(ry * 0.08)}C${-rx} ${c(-ry * 0.72)} ${c(-rx * 0.56)} ${-ry} 0 ${-ry}`
    + `C${c(rx * 0.56)} ${-ry} ${rx} ${c(-ry * 0.72)} ${rx} ${c(ry * 0.08)}`
    + `C${rx} ${c(ry * 0.72)} ${c(rx * 0.56)} ${ry} 0 ${ry}`
    + `C${c(-rx * 0.56)} ${ry} ${-rx} ${c(ry * 0.72)} ${-rx} ${c(ry * 0.08)}Z`;
  return `<g transform="translate(${x} ${y}) rotate(${rot})">`
    + `<path d="${telo}" fill="url(#${p}${tmavsi ? "kam2" : "kam"})"/>`
    + `<path d="M${-rx} ${c(ry * 0.08)}C${-rx} ${c(ry * 0.72)} ${c(-rx * 0.56)} ${ry} 0 ${ry}`
    + `C${c(rx * 0.56)} ${ry} ${rx} ${c(ry * 0.72)} ${rx} ${c(ry * 0.08)}Z" fill="#000" opacity=".22"/>`
    + `<path d="M${c(-rx * 0.74)} ${c(-ry * 0.3)}C${c(-rx * 0.52)} ${c(-ry * 0.84)} ${c(-rx * 0.08)} ${c(-ry * 0.96)} ${c(rx * 0.34)} ${c(-ry * 0.78)}"`
    + ` fill="none" stroke="#fff" stroke-opacity=".30" stroke-width="${c(Math.max(3, ry * 0.17))}" stroke-linecap="round"/>`
    + `<ellipse cx="${c(rx * 0.3)}" cy="${c(ry * 0.3)}" rx="${c(rx * 0.1)}" ry="${c(ry * 0.13)}" fill="#fff" opacity=".07"/>`
    + `<ellipse cx="${c(-rx * 0.4)}" cy="${c(ry * 0.4)}" rx="${c(rx * 0.07)}" ry="${c(ry * 0.1)}" fill="#fff" opacity=".06"/>`
    + `</g>`;
};

/** Kôpka naukladaných kameňov. */
function kopa(p: string, m = 1): string {
  return `<g transform="scale(${m})">`
    + podTienom(p + "t", 26, 36, 150, 28)
    + kamen(p, 0, 0, 110, 34, -2)
    + `<ellipse cx="10" cy="-30" rx="86" ry="14" fill="#000" opacity=".22"/>`
    + kamen(p, -4, -44, 90, 30, 3, true)
    + `<ellipse cx="6" cy="-70" rx="68" ry="12" fill="#000" opacity=".20"/>`
    + kamen(p, 2, -82, 70, 25, -3)
    + `<ellipse cx="10" cy="-102" rx="50" ry="10" fill="#000" opacity=".18"/>`
    + kamen(p, -2, -115, 53, 21, 4, true)
    + `<ellipse cx="6" cy="-131" rx="34" ry="8" fill="#000" opacity=".16"/>`
    + kamen(p, 2, -143, 36, 16, -5)
    + `</g>`;
}

/** Sviečka s plameňom a žiarou. */
function sviecka(p: string, v: number, m = 1): string {
  return `<g transform="scale(${m})">`
    + `<circle cx="0" cy="-54" r="132" fill="url(#${p}z)"/>`
    /* telo */
    + `<rect x="-38" y="0" width="76" height="${v}" fill="url(#${p}vosk)"/>`
    + `<rect x="16" y="0" width="22" height="${v}" fill="#000" opacity=".22"/>`
    + `<rect x="-31" y="8" width="13" height="${v - 24}" rx="6" fill="#fff" opacity=".20"/>`
    + `<path d="M-38 10c-8 22 -2 38 4 50c6 -18 4 -34 2 -50Z" fill="${svetl(PLO, 58)}"/>`
    + `<path d="M-38 ${v - 16}h76v6q0 12 -38 12t-38 -12Z" fill="#000" opacity=".30"/>`
    + `<path d="M-38 ${v - 4}a38 10 0 0 0 76 0v4a38 10 0 0 1 -76 0Z" fill="${tmav(PLO, 24)}"/>`
    /* roztopené temeno */
    + `<ellipse cx="0" cy="0" rx="38" ry="13" fill="${svetl(PLO, 56)}"/>`
    + `<ellipse cx="-2" cy="1" rx="27" ry="8" fill="${tmav(AKC, 56)}"/>`
    + `<ellipse cx="-8" cy="-2" rx="14" ry="4" fill="#fff" opacity=".24"/>`
    /* knôt a plameň */
    + `<path d="M0 0c-4 -8 2 -12 0 -18" fill="none" stroke="${tmav(PLO, 70)}" stroke-width="5" stroke-linecap="round"/>`
    + `<path d="M0 -92c16 18 21 32 21 44c0 18 -9 30 -21 30s-21 -12 -21 -30c0 -12 5 -26 21 -44Z" fill="url(#${p}plamen)"/>`
    + `<path d="M0 -62c8 10 11 18 11 25c0 10 -5 17 -11 17s-11 -7 -11 -17c0 -7 3 -15 11 -25Z" fill="${svetl(AKC, 82)}" opacity=".9"/>`
    + `<path d="M-9 -58c-5 8 -7 16 -7 22" fill="none" stroke="#fff" stroke-opacity=".30" stroke-width="4" stroke-linecap="round"/>`
    + `</g>`;
}

/** Kvapka vody. */
const kvapka = (p: string, x: number, y: number, r: number) =>
  `<g transform="translate(${x} ${y})">`
  + `<path d="M0 ${-r * 2.1}C0 ${-r * 0.5} ${r} ${-r * 0.7} ${r} ${r * 0.2}`
  + `A${r} ${r} 0 0 1 ${-r} ${r * 0.2}C${-r} ${-r * 0.7} 0 ${-r * 0.5} 0 ${-r * 2.1}Z" fill="url(#${p}voda)"/>`
  + `<ellipse cx="${-r * 0.34}" cy="${-r * 0.3}" rx="${r * 0.22}" ry="${r * 0.34}" fill="#fff" opacity=".42" transform="rotate(-16)"/>`
  + `<path d="M${-r * 0.7} ${r * 0.5}a${r} ${r} 0 0 0 ${r * 1.4} 0" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="${r * 0.2}" stroke-linecap="round"/>`
  + `</g>`;

/** List s žilkami a stopkou. */
function list(p: string, m = 1): string {
  return `<g transform="scale(${m})">`
    + `<path d="M-112 0C-72 -48 46 -60 112 -4C46 54 -72 46 -112 0Z" fill="url(#${p}list)"/>`
    + `<path d="M-112 0C-72 -48 46 -60 112 -4C40 -26 -54 -24 -112 0Z" fill="#fff" opacity=".14"/>`
    + `<path d="M-108 0C-40 8 48 4 110 -4" fill="none" stroke="${tmav(AKC, 52)}" stroke-width="6" stroke-linecap="round"/>`
    + Array.from({ length: 5 }, (_, i) => {
      const x = -74 + i * 38;
      return `<path d="M${x} ${2.5 - i * 0.6}c14 -14 30 -20 46 -22" fill="none" stroke="${tmav(AKC, 46)}" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>`
        + `<path d="M${x} ${2.5 - i * 0.6}c12 12 26 16 40 17" fill="none" stroke="${tmav(AKC, 46)}" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/>`;
    }).join("")
    + `<path d="M-112 0c-24 0 -40 6 -54 16" fill="none" stroke="${tmav(AKC, 40)}" stroke-width="7" stroke-linecap="round"/>`
    + `</g>`;
}

/** Vetvička s okrúhlymi lístkami. */
function vetvicka(p: string, m = 1): string {
  const listok = (x: number, y: number, rot: number, v: number) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${v})">`
    + `<path d="M0 0C13 -21 44 -27 62 -9C44 13 13 17 0 0Z" fill="url(#${p}list)"/>`
    + `<path d="M0 0C13 -21 44 -27 62 -9C40 -10 14 -5 0 0Z" fill="#fff" opacity=".15"/>`
    + `<path d="M3 -1C21 0 45 -4 59 -8" fill="none" stroke="${tmav(AKC, 50)}" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>`
    + `</g>`;
  const uzly: [number, number, number][] = [[17, -36, 0.9], [34, -60, 0.82], [50, -81, 0.7], [66, -99, 0.58]];
  return `<g transform="scale(${m})">`
    + `<path d="M0 0C18 -38 42 -72 72 -103" fill="none" stroke="${tmav(AKC, 34)}" stroke-width="6" stroke-linecap="round"/>`
    + uzly.map(([x, y, v]) => listok(x, y, -156, v) + listok(x + 2, y + 4, -24, v * 0.94)).join("")
    + listok(72, -104, -74, 0.52)
    + `</g>`;
}

/** Miska s vodou, kruhmi na hladine a lístkom. */
function miska(p: string, m = 1): string {
  return `<g transform="scale(${m})">`
    + podTienom(p + "t", 26, 80, 148, 26)
    + `<path d="M-126 -28C-126 44 -72 78 0 78S126 44 126 -28Z" fill="url(#${p}kam)"/>`
    + `<path d="M54 -28C54 30 24 64 -16 76C58 72 126 40 126 -28Z" fill="#000" opacity=".24"/>`
    + `<path d="M-112 -8C-108 28 -86 54 -56 66" fill="none" stroke="#fff" stroke-opacity=".24" stroke-width="9" stroke-linecap="round"/>`
    + `<ellipse cx="0" cy="-28" rx="126" ry="36" fill="url(#${p}voda)"/>`
    + `<ellipse cx="0" cy="-28" rx="126" ry="36" fill="none" stroke="${svetl(PLO, 48)}" stroke-width="8"/>`
    + `<ellipse cx="-16" cy="-26" rx="62" ry="17" fill="none" stroke="#fff" stroke-opacity=".24" stroke-width="4"/>`
    + `<ellipse cx="-16" cy="-26" rx="34" ry="9" fill="none" stroke="#fff" stroke-opacity=".30" stroke-width="4"/>`
    + `<ellipse cx="-40" cy="-38" rx="30" ry="7" fill="#fff" opacity=".16"/>`
    + `<g transform="translate(34 -22) rotate(-7) scale(.46)">${list(p, 1)}</g>`
    + `</g>`;
}

/** Poskladané uteráky a jedna rolka navrchu. */
function uteraky(p: string, m = 1): string {
  const vrstva = (y: number, w: number, h: number) =>
    `<g transform="translate(${-w / 2} ${y})">`
    + `<rect width="${w}" height="${h}" rx="${h * 0.3}" fill="url(#${p}uter)"/>`
    + `<rect width="${w}" height="${h * 0.36}" rx="${h * 0.26}" fill="#fff" opacity=".16"/>`
    + `<rect y="${h * 0.64}" width="${w}" height="${h * 0.36}" rx="${h * 0.26}" fill="#000" opacity=".20"/>`
    + `<rect x="${w * 0.64}" width="${w * 0.36}" height="${h}" rx="${h * 0.3}" fill="#000" opacity=".12"/>`
    + `<path d="M${h * 0.62} 5v${h - 10}" fill="none" stroke="#000" stroke-opacity=".20" stroke-width="3"/>`
    + `<path d="M${w - h * 0.62} 5v${h - 10}" fill="none" stroke="#000" stroke-opacity=".14" stroke-width="3"/>`
    + `</g>`;
  return `<g transform="scale(${m})">`
    + podTienom(p + "t", 26, 78, 152, 24)
    + vrstva(26, 268, 46)
    + vrstva(-16, 238, 42)
    + vrstva(-54, 210, 38)
    /* rolka navrchu */
    + `<g transform="translate(-26 -82)">`
    + `<rect x="-56" y="-25" width="112" height="50" rx="25" fill="url(#${p}uter)"/>`
    + `<rect x="-46" y="-21" width="88" height="15" rx="7" fill="#fff" opacity=".24"/>`
    + `<rect x="14" y="-25" width="42" height="50" rx="25" fill="#000" opacity=".16"/>`
    + `<path d="M44 -24q20 5 16 20q-3 12 -16 14Z" fill="url(#${p}uter)"/>`
    + `<path d="M44 -24q20 5 16 20" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="3"/>`
    + `<ellipse cx="-56" cy="0" rx="13" ry="25" fill="${svetl(PLO, 44)}"/>`
    + `<path d="M-56 -20c-10 0 -14 10 -14 20c0 7 4 14 10 18" fill="none" stroke="#000" stroke-opacity=".24" stroke-width="4"/>`
    + `<ellipse cx="-56" cy="0" rx="4" ry="9" fill="#000" opacity=".22"/>`
    + `<path d="M-62 -16a13 25 0 0 0 -5 12" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="4" stroke-linecap="round"/>`
    + `</g>`
    + `</g>`;
}

/** Fľaštička s olejom a drevenou hlavicou. */
function flasticka(p: string, m = 1): string {
  return `<g transform="scale(${m})">`
    + `<rect x="-26" y="-162" width="52" height="46" rx="9" fill="url(#${p}kam2)"/>`
    + `<rect x="-21" y="-158" width="26" height="10" rx="5" fill="#fff" opacity=".22"/>`
    + `<rect x="-29" y="-120" width="58" height="14" rx="5" fill="url(#${p}zlato)"/>`
    + `<rect x="-25" y="-118" width="34" height="6" rx="3" fill="#fff" opacity=".34"/>`
    + `<rect x="-17" y="-112" width="34" height="30" fill="url(#${p}voda)" opacity=".8"/>`
    + `<path d="M-46 -84q0 -18 16 -22h60q16 4 16 22l4 110q2 26 -24 26h-52q-26 0 -24 -26Z" fill="url(#${p}voda)"/>`
    + `<path d="M-46 -84q0 -18 16 -22h26v158h-24q-26 0 -24 -26Z" fill="#fff" opacity=".10"/>`
    + `<path d="M20 -106h10q16 4 16 22l4 110q2 26 -24 26h-24q26 0 24 -26l-4 -110q0 -18 -2 -22Z" fill="#000" opacity=".20"/>`
    + `<path d="M-44 -54h92" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="6"/>`
    + `<rect x="-34" y="-40" width="68" height="46" rx="7" fill="${tmav(AKC, 62)}"/>`
    + `<rect x="-26" y="-30" width="52" height="7" rx="3" fill="${svetl(AKC, 46)}" opacity=".9"/>`
    + `<rect x="-26" y="-17" width="32" height="6" rx="3" fill="${svetl(AKC, 34)}" opacity=".7"/>`
    + `<path d="M-36 -72c-3 56 1 92 5 114" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="9" stroke-linecap="round"/>`
    + `</g>`;
}

/* ── ÚVODNÁ SCÉNA ─────────────────────────────────────────────────────
   Text webu sedí v strede, preto je stredový pruh (x 400–1100) pokojný:
   kamene a sviečka sú vľavo, miska s vodou vpravo, drobnosti v popredí.
   Na mobile (390 × 680) sa scéna oreže VODOROVNE — vidno len pruh okolo
   x = 720. Preto sa tam kôpka kameňov presunie do stredu a bočné veci
   zmiznú. Vlastný výrez prepína media query priamo v SVG. */
export function hero(seed: number): string {
  const p = `w${seed}h`;
  return `<svg viewBox="0 0 1440 780" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`
    + `<style>`
    + `#${p} .sirok{transform:translate(228px,620px)}`
    + `#${p} .uzke{display:none}`
    + `@media (max-width:760px){`
    + `#${p} .sirok{transform:translate(716px,628px) scale(.9)}`
    + `#${p} .lenSirok{display:none}`
    + `#${p} .uzke{display:block}}`
    + `</style>`
    + `<g id="${p}">`
    + defs(p)
    + `<defs><radialGradient id="${p}svetlo" cx=".2" cy=".08" r=".95">`
    + `<stop offset="0" stop-color="${svetl(AKC, 24)}" stop-opacity=".22"/>`
    + `<stop offset=".5" stop-color="${AKC}" stop-opacity=".07"/>`
    + `<stop offset="1" stop-color="${BG}" stop-opacity="0"/></radialGradient></defs>`
    + `<rect width="1440" height="780" fill="${BG}"/>`
    + `<rect width="1440" height="780" fill="url(#${p}svetlo)"/>`
    /* pokojný kruh za kameňmi */
    + `<g class="lenSirok">`
    + `<circle cx="268" cy="344" r="182" fill="none" stroke="${AKC}" stroke-opacity=".22" stroke-width="3"/>`
    + `<circle cx="268" cy="344" r="182" fill="${AKC}" opacity=".05"/>`
    + `</g>`
    /* stôl cez celú šírku */
    + `<path d="M0 610c250 -24 470 -18 720 4s502 24 720 0V780H0z" fill="url(#${p}stol)"/>`
    + `<path d="M0 610c250 -24 470 -18 720 4s502 24 720 0v14c-218 22 -470 19 -720 -3s-468 -27 -720 -1z" fill="${svetl(PLO, 34)}" opacity=".55"/>`
    /* hlavný predmet: kôpka kameňov */
    + `<g class="sirok">${kopa(p, 1.08)}</g>`
    /* sviečka vľavo za kameňmi */
    + `<g class="lenSirok">`
    + `<g transform="translate(150 508)">${sviecka(p, 126, 1)}</g>`
    + kamen(p, 320, 648, 54, 18, -4, true)
    /* miska s vodou vpravo */
    + `<g transform="translate(1206 574) scale(.88)">${miska(p, 1)}</g>`
    + `<g transform="translate(1118 544) scale(.7)">${sviecka(p, 120, 1)}</g>`
    + kamen(p, 1152, 654, 52, 17, -5, true)
    + kamen(p, 1294, 650, 44, 15, 6)
    /* popredie pod textom */
    + kamen(p, 566, 714, 62, 20, -4)
    + kamen(p, 664, 730, 44, 15, 5, true)
    + `<g transform="translate(922 716) rotate(-7) scale(.4)">${list(p, 1)}</g>`
    + kvapka(p, 1020, 704, 15)
    + `</g>`
    /* mobil: drobnosti pri kôpke */
    + `<g class="uzke">`
    + `<g transform="translate(546 580) scale(.62)">${sviecka(p, 110, 1)}</g>`
    + kamen(p, 604, 730, 52, 17, -5)
    + `<g transform="translate(856 722) rotate(-8) scale(.34)">${list(p, 1)}</g>`
    + kvapka(p, 912, 700, 13)
    + `</g>`
    + `</g></svg>`;
}

/** Rám pre kresbu do galérie: podklad, svetlo, tieň pod predmetom. */
const ram = (p: string, podklad: string, telo: string) =>
  `<svg viewBox="0 0 400 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`
  + defs(p)
  + `<defs><radialGradient id="${p}sv" cx=".3" cy=".2" r=".85">`
  + `<stop offset="0" stop-color="#fff" stop-opacity=".10"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`
  + `<rect width="400" height="480" fill="${podklad}"/><rect width="400" height="480" fill="url(#${p}sv)"/>`
  + telo + `</svg>`;

/* ── GALÉRIA: šesť rôznych kresieb ───────────────────────────────────── */
export const galeria: ((seed: number) => string)[] = [
  /* 1 — naukladané kamene */
  (s) => { const p = `w${s}g1`; return ram(p, PLO, `<g transform="translate(196 372) scale(1.04)">${kopa(p, 1)}</g>`); },

  /* 2 — sviečka */
  (s) => { const p = `w${s}g2`; return ram(p, `var(--ton1)`, ``
    + podTienom(p + "t", 222, 408, 118, 24)
    + `<g transform="translate(196 252)">${sviecka(p, 148, 1.06)}</g>`
    + kamen(p, 320, 390, 46, 16, 6, true)); },

  /* 3 — miska s vodou */
  (s) => { const p = `w${s}g3`; return ram(p, `var(--ton2)`, ``
    + kvapka(p, 206, 118, 20)
    + `<g transform="translate(196 300) scale(1.1)">${miska(p, 1)}</g>`); },

  /* 4 — list a kvapka */
  (s) => { const p = `w${s}g4`; return ram(p, PLO, ``
    + podTienom(p + "t", 212, 332, 140, 24)
    + `<g transform="translate(206 266) rotate(-9) scale(1.26)">${list(p, 1)}</g>`
    + kvapka(p, 176, 226, 24)
    + kvapka(p, 268, 300, 15)); },

  /* 5 — uteráky s vetvičkou */
  (s) => { const p = `w${s}g5`; return ram(p, `var(--ton1)`, ``
    + `<g transform="translate(196 302) scale(1.02)">${uteraky(p, 1)}</g>`
    + `<g transform="translate(250 262) rotate(-26) scale(.66)">${vetvicka(p, 1)}</g>`); },

  /* 6 — fľaštička s olejom */
  (s) => { const p = `w${s}g6`; return ram(p, `var(--ton2)`, ``
    + podTienom(p + "t", 210, 410, 112, 24)
    + `<g transform="translate(192 306) scale(1.16)">${flasticka(p, 1)}</g>`); },
];

/* ── O NÁS: vetvička vo váze a kameň pri nej ─────────────────────────── */
export function onas(seed: number): string {
  const p = `w${seed}o`;
  return ram(p, PLO, ``
    + podTienom(p + "t", 212, 430, 128, 24)
    + `<g transform="translate(190 268) scale(-.62 .62)">${vetvicka(p, 1)}</g>`
    + `<g transform="translate(202 258) scale(.98)">${vetvicka(p, 1)}</g>`
    /* keramická váza s úzkym hrdlom */
    + `<path d="M182 266h36l-3 44q31 17 34 57q3 47 -49 47t-49 -47q3 -40 34 -57Z" fill="url(#${p}sklo)"/>`
    + `<path d="M182 266h14v154q-45 -4 -45 -47q3 -40 34 -57Z" fill="#fff" opacity=".13"/>`
    + `<path d="M210 266h8l-3 44q31 17 34 57q3 44 -43 47q36 -7 34 -47q-3 -40 -34 -57Z" fill="#000" opacity=".26"/>`
    + `<rect x="175" y="258" width="50" height="13" rx="5" fill="${svetl(PLO, 48)}"/>`
    + `<rect x="179" y="260" width="28" height="5" rx="2" fill="#fff" opacity=".30"/>`
    + `<path d="M170 342c-6 26 -4 52 4 68" fill="none" stroke="#fff" stroke-opacity=".30" stroke-width="8" stroke-linecap="round"/>`
    + kamen(p, 282, 398, 54, 19, 5, true)
    + kamen(p, 320, 418, 36, 13, -6));
}
