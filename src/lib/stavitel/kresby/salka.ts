/* ── KAVIAREŇ (motív „salka") ────────────────────────────────────────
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

/** Para: tri jemné stúpajúce vlnky. */
const para = (x: number, y: number, m = 1) =>
  [0, 1, 2].map((i) => {
    const dx = (i - 1) * 26 * m, o = [0.30, 0.42, 0.26][i], d = [0, 10, 20][i];
    return `<path d="M${x + dx} ${y}c-${14 * m} -${26 * m} ${14 * m} -${34 * m} 0 -${60 * m}c-${11 * m} -${20 * m} ${9 * m} -${28 * m} ${2 * m} -${44 * m}"`
      + ` fill="none" stroke="${svetl(TXT, 10)}" stroke-opacity="${o}" stroke-width="${7 * m}" stroke-linecap="round">`
      + `<animate attributeName="stroke-opacity" values="${o};${o * 0.45};${o}" dur="${4 + i}s" begin="${d * 0.1}s" repeatCount="indefinite"/></path>`;
  }).join("");

/** Jedno kávové zrno so svetlou a tmavou stranou a odleskom. */
const zrno = (p: string, x: number, y: number, r: number, m = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${m})">`
  + `<ellipse cx="3" cy="4" rx="26" ry="34" fill="#000" opacity=".30"/>`
  + `<ellipse cx="0" cy="0" rx="26" ry="34" fill="url(#${p}zr)"/>`
  + `<path d="M0 -31c-7 10 -7 52 0 62" fill="none" stroke="${tmav(AKC, 55)}" stroke-width="5" stroke-linecap="round"/>`
  + `<ellipse cx="-10" cy="-14" rx="7" ry="12" fill="#fff" opacity=".22" transform="rotate(-18)"/></g>`;

/** Šálka z boku: podšálka, telo, ucho, hladina, srdiečko, odlesk, tieň. */
function salkaZboku(p: string, m = 1): string {
  return `<g transform="scale(${m})">`
    /* vrhnutý tieň vpravo dole */
    + podTienom(p + "t", 26, 104, 150, 30)
    /* podšálka */
    + `<ellipse cx="0" cy="92" rx="140" ry="34" fill="url(#${p}pod)"/>`
    + `<ellipse cx="0" cy="86" rx="140" ry="32" fill="${svetl(PLO, 6)}"/>`
    + `<ellipse cx="0" cy="86" rx="96" ry="21" fill="${tmav(PLO, 14)}"/>`
    /* ucho vpravo */
    + `<path d="M96 2c44 -10 60 22 50 48c-9 24 -34 30 -52 26" fill="none" stroke="url(#${p}ucho)" stroke-width="20" stroke-linecap="round"/>`
    /* telo šálky */
    + `<path d="M-104 -34H104l-16 92c-3 20 -22 32 -88 32S-85 78 -88 58z" fill="url(#${p}telo)"/>`
    /* tmavá strana vpravo */
    + `<path d="M58 -34h46l-16 92c-2 14 -12 24 -44 29c24 -10 28 -22 30 -36z" fill="#000" opacity=".22"/>`
    /* hladina kávy */
    + `<ellipse cx="0" cy="-34" rx="104" ry="27" fill="${tmav(AKC, 62)}"/>`
    + `<ellipse cx="0" cy="-34" rx="94" ry="23" fill="url(#${p}krem)"/>`
    /* srdiečko z mlieka */
    + `<path d="M0 -44c-9 -13 -30 -9 -30 5c0 11 17 20 30 28c13 -8 30 -17 30 -28c0 -14 -21 -18 -30 -5z" fill="${svetl(AKC, 72)}" opacity=".92"/>`
    /* odlesk na ľavej hornej hrane */
    + `<path d="M-96 -24c6 30 14 54 26 72" fill="none" stroke="#fff" stroke-opacity=".30" stroke-width="9" stroke-linecap="round"/>`
    + `<ellipse cx="-44" cy="-40" rx="26" ry="7" fill="#fff" opacity=".14"/>`
    + `</g>`;
}

/** Spoločné definície pre jednu kresbu. */
const defs = (p: string) => `<defs>`
  + prechod(p + "telo", svetl(PLO, 20), tmav(PLO, 24))
  + prechod(p + "ucho", svetl(PLO, 14), tmav(PLO, 18))
  + prechod(p + "krem", svetl(AKC, 26), tmav(AKC, 18), 0.6, 1)
  + prechod(p + "pod", svetl(PLO, 4), tmav(PLO, 30))
  + prechod(p + "zr", svetl(AKC, 12), tmav(AKC, 46), 0.7, 1)
  + prechod(p + "sklo", svetl(TXT, 4), tmav(TXT, 20))
  + prechod(p + "stol", tmav(PLO, 6), tmav(BG, 10))
  + tien(p + "t")
  + `</defs>`;

/* ── ÚVODNÁ SCÉNA ─────────────────────────────────────────────────────
   Text webu sedí v strede, preto je stredový pruh (x 400–800) pokojný:
   šálka je vľavo, konvica vpravo, zrná v popredí dole. Nič dôležité
   nesiaha k okraju, lebo hero sa oreže podľa pomeru obrazovky. */
export function hero(seed: number): string {
  const p = `k${seed}h`;
  /* Plátno 1440 × 780 je pomer hero pruhu na počítači (namerané 1440 × 784),
     takže sa takmer nič neoreže. Text je v strede, preto predmety stoja po
     stranách (x < 340 a x > 1100) a drobnosti pod textom.
     Na mobile (390 × 680) sa scéna oreže VODOROVNE — vidno len stredový pruh
     okolo x = 720. Preto tam konvica, police aj miska zmiznú a šálka sa
     presunie do stredu. Vlastný výrez prepína media query priamo v SVG. */
  return `<svg viewBox="0 0 1440 780" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`
    + `<style>`
    + `#${p} .sirok{transform:translate(250px,560px) scale(.95)}`
    + `#${p} .uzke{display:none}`
    + `@media (max-width:760px){`
    + `#${p} .sirok{transform:translate(720px,620px) scale(.74)}`
    + `#${p} .lenSirok{display:none}`
    + `#${p} .uzke{display:block}}`
    + `</style>`
    + `<g id="${p}">`
    + defs(p)
    + `<defs><radialGradient id="${p}svetlo" cx=".2" cy=".06" r=".95">`
    + `<stop offset="0" stop-color="${svetl(AKC, 10)}" stop-opacity=".30"/>`
    + `<stop offset=".55" stop-color="${svetl(AKC, 4)}" stop-opacity=".10"/>`
    + `<stop offset="1" stop-color="${BG}" stop-opacity="0"/></radialGradient>`
    + prechod(p + "pult", svetl(PLO, 10), tmav(PLO, 28), 0.3, 1)
    + `<radialGradient id="${p}okno" cx=".5" cy=".4" r=".55">`
    + `<stop offset="0" stop-color="${svetl(AKC, 14)}" stop-opacity=".16"/>`
    + `<stop offset="1" stop-color="${AKC}" stop-opacity="0"/></radialGradient></defs>`
    + `<rect width="1440" height="780" fill="${BG}"/>`
    + `<rect width="1440" height="780" fill="url(#${p}svetlo)"/>`
    + `<rect x="10" y="0" width="440" height="430" fill="url(#${p}okno)"/>`
    /* police vpravo hore — náznak hĺbky, na mobile aj tak mimo výrezu */
    + `<g class="lenSirok">`
    + [0, 1].map((i) => `<rect x="1150" y="${150 + i * 84}" width="220" height="9" rx="4" fill="${TXT}" opacity=".07"/>`).join("")
    + [0, 1, 2].map((i) => `<rect x="${1176 + i * 48}" y="${114 + (i % 2) * 84}" width="30" height="36" rx="6" fill="${TXT}" opacity=".06"/>`).join("")
    + `</g>`
    /* pult cez celú šírku — drží scénu pokope pri každom oreze */
    + `<path d="M0 620c250 -26 470 -20 720 3s502 26 720 2V780H0z" fill="url(#${p}pult)"/>`
    + `<path d="M0 620c250 -26 470 -20 720 3s502 26 720 2v14c-218 24 -470 21 -720 -2s-468 -29 -720 -3z" fill="${svetl(PLO, 16)}" opacity=".5"/>`
    /* hlavný predmet: šálka vľavo od textu, na mobile v strede */
    + `<g class="sirok">${para(0, -98, 1)}${salkaZboku(p, 1)}</g>`
    /* sklenená konvica vpravo od textu */
    + `<g class="lenSirok" transform="translate(1196 548) scale(.9)">`
    + podTienom(p + "t", 22, 116, 128, 26)
    + `<path d="M-76 -112h152l12 152c4 42 -30 72 -88 72s-92 -30 -88 -72z" fill="url(#${p}sklo)" opacity=".34"/>`
    + `<path d="M-68 -6l8 50c4 32 25 48 58 48s54 -16 58 -48l8 -50z" fill="url(#${p}krem)"/>`
    + `<path d="M76 -86c38 6 52 32 46 58c-5 23 -23 33 -40 33" fill="none" stroke="${svetl(PLO, 14)}" stroke-width="15" stroke-linecap="round"/>`
    + `<rect x="-80" y="-122" width="160" height="17" rx="8" fill="${svetl(PLO, 18)}"/>`
    + `<path d="M-62 -98c4 58 10 100 19 130" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="8" stroke-linecap="round"/>`
    + `</g>`
    /* popredie pod textom */
    + `<g class="lenSirok">${zrno(p, 486, 704, -24, 0.9)}${zrno(p, 548, 724, 16, 0.78)}`
    + `${zrno(p, 912, 710, -12, 0.84)}${zrno(p, 972, 730, 26, 0.7)}</g>`
    + `<g class="lenSirok" transform="translate(722 716) scale(.82)">`
    + `<ellipse cx="6" cy="20" rx="62" ry="14" fill="#000" opacity=".28"/>`
    + `<path d="M-54 -6h108l-8 22c-2 7 -16 12 -46 12s-44 -5 -46 -12z" fill="url(#${p}pod)"/>`
    + `<ellipse cx="0" cy="-6" rx="54" ry="13" fill="${svetl(PLO, 16)}"/>`
    + `<ellipse cx="0" cy="-6" rx="42" ry="9" fill="${tmav(PLO, 18)}"/>`
    + `<g transform="translate(-16 -26)"><rect width="30" height="26" rx="4" fill="${svetl(TXT, 4)}" opacity=".86"/>`
    + `<rect width="30" height="7" rx="3" fill="#fff" opacity=".30"/></g>`
    + `<g transform="translate(14 -22) rotate(8)"><rect width="26" height="22" rx="4" fill="${svetl(TXT, 4)}" opacity=".76"/>`
    + `<rect width="26" height="6" rx="3" fill="#fff" opacity=".26"/></g>`
    + `</g>`
    /* mobil: zrná tesne pri šálke, nech stredový výrez nie je holý */
    + `<g class="uzke">${zrno(p, 628, 724, -20, 0.62)}${zrno(p, 812, 732, 22, 0.56)}</g>`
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
  /* 1 — šálka z boku */
  (s) => { const p = `k${s}g1`; return ram(p, PLO, `<g transform="translate(200 268) scale(.92)">${para(0, -96)}${salkaZboku(p, 1)}</g>`); },

  /* 2 — pohľad zhora na šálku s kresbou v pene */
  (s) => { const p = `k${s}g2`; return ram(p, `var(--ton1)`, ``
    + podTienom(p + "t", 212, 268, 160, 150)
    + `<circle cx="200" cy="248" r="132" fill="url(#${p}pod)"/>`
    + `<circle cx="200" cy="244" r="112" fill="${tmav(PLO, 10)}"/>`
    + `<circle cx="200" cy="244" r="96" fill="url(#${p}krem)"/>`
    /* list z mlieka */
    + `<path d="M200 164c-26 30 -34 68 0 160c34 -92 26 -130 0 -160z" fill="${svetl(AKC, 74)}" opacity=".9"/>`
    + [0, 1, 2, 3].map((i) => `<path d="M200 ${196 + i * 26}c-22 -4 -32 6 -34 18c16 4 26 -4 34 -18z" fill="${svetl(AKC, 74)}" opacity=".9"/>`
      + `<path d="M200 ${196 + i * 26}c22 -4 32 6 34 18c-16 4 -26 -4 -34 -18z" fill="${svetl(AKC, 74)}" opacity=".9"/>`).join("")
    + `<path d="M118 196a112 112 0 0 1 56 -46" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="9" stroke-linecap="round"/>`); },

  /* 3 — kopa zŕn */
  (s) => { const p = `k${s}g3`; return ram(p, `var(--ton2)`, ``
    + podTienom(p + "t", 212, 352, 150, 36)
    + zrno(p, 150, 300, -22, 1.25) + zrno(p, 248, 312, 18, 1.15) + zrno(p, 200, 232, -6, 1.3)
    + zrno(p, 112, 214, 34, 0.95) + zrno(p, 286, 230, -36, 1) + zrno(p, 200, 358, 8, 1.05)); },

  /* 4 — prekvapkávač nad sklenenou konvicou */
  (s) => { const p = `k${s}g4`; return ram(p, PLO, ``
    + podTienom(p + "t", 214, 418, 118, 26)
    /* konvica dole */
    + `<path d="M132 268h136l10 108c3 26 -18 44 -78 44s-81 -18 -78 -44z" fill="url(#${p}sklo)" opacity=".4"/>`
    + `<path d="M138 330h124l6 46c2 18 -14 30 -68 30s-70 -12 -68 -30z" fill="url(#${p}krem)"/>`
    + `<path d="M268 292c30 5 40 26 36 46c-4 18 -18 26 -31 26" fill="none" stroke="${svetl(PLO, 12)}" stroke-width="12" stroke-linecap="round"/>`
    /* lievik s rebrami */
    + `<path d="M110 150h180l-62 104h-56z" fill="url(#${p}telo)"/>`
    + `<path d="M200 150h90l-62 104h-28z" fill="#000" opacity=".22"/>`
    + [0, 1, 2, 3, 4].map((i) => `<path d="M${128 + i * 36} 158L${176 + i * 12} 250" stroke="${tmav(PLO, 34)}" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/>`).join("")
    + `<ellipse cx="200" cy="150" rx="90" ry="21" fill="${tmav(AKC, 52)}"/>`
    + `<ellipse cx="200" cy="148" rx="78" ry="17" fill="url(#${p}krem)"/>`
    /* kvapka do konvice */
    + `<path d="M200 256c0 16 -7 22 -7 30a7 7 0 0 0 14 0c0 -8 -7 -14 -7 -30z" fill="${tmav(AKC, 34)}"/>`
    + `<path d="M122 158c7 36 23 66 40 86" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="8" stroke-linecap="round"/>`
    + `<path d="M146 284c3 58 7 86 11 104" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="7" stroke-linecap="round"/>`); },

  /* 5 — ľadová káva v pohári */
  (s) => { const p = `k${s}g5`; return ram(p, `var(--ton1)`, ``
    + podTienom(p + "t", 214, 414, 110, 24)
    + `<path d="M140 128h120l-14 252c-2 20 -20 30 -46 30s-44 -10 -46 -30z" fill="url(#${p}sklo)" opacity=".34"/>`
    + `<path d="M146 196h108l-10 184c-1 14 -14 22 -44 22s-43 -8 -44 -22z" fill="url(#${p}krem)"/>`
    + `<rect x="168" y="214" width="42" height="42" rx="8" fill="#fff" opacity=".34" transform="rotate(-14 189 235)"/>`
    + `<rect x="196" y="272" width="38" height="38" rx="8" fill="#fff" opacity=".28" transform="rotate(12 215 291)"/>`
    + `<rect x="160" y="300" width="34" height="34" rx="7" fill="#fff" opacity=".22" transform="rotate(-6 177 317)"/>`
    + `<rect x="236" y="92" width="13" height="200" rx="6" fill="${AKC2}" opacity=".85" transform="rotate(9 242 192)"/>`
    + `<path d="M150 150c2 86 8 160 16 212" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="8" stroke-linecap="round"/>`); },

  /* 6 — croissant a malá šálka */
  (s) => { const p = `k${s}g6`; return ram(p, PLO, ``
    + podTienom(p + "t", 198, 338, 140, 28)
    /* telo rožka: stred plný, rohy sa zužujú a stáčajú nahor */
    + `<path d="M200 198c42 0 76 24 84 56c6 24 -10 44 -30 40c-16 -4 -18 -22 -34 -28c-12 -5 -24 -4 -34 2c-18 10 -22 28 -40 30c-20 2 -32 -18 -26 -42c8 -32 38 -58 80 -58z" fill="url(#${p}zr)"/>`
    /* ľavý roh */
    + `<path d="M124 252c-22 -8 -42 2 -48 20c-5 15 6 28 22 26c14 -2 20 -14 26 -26z" fill="url(#${p}zr)"/>`
    /* pravý roh */
    + `<path d="M276 252c22 -8 42 2 48 20c5 15 -6 28 -22 26c-14 -2 -20 -14 -26 -26z" fill="url(#${p}zr)"/>`
    /* ryhy medzi záhybmi */
    + [-1, 0, 1].map((i) => `<path d="M${200 + i * 42} ${206 + Math.abs(i) * 10}c-6 20 -6 36 2 52" fill="none" stroke="${tmav(AKC, 42)}" stroke-opacity=".55" stroke-width="6" stroke-linecap="round"/>`).join("")
    /* odlesk na hornej ľavej strane */
    + `<path d="M150 230c16 -18 36 -26 58 -26" fill="none" stroke="#fff" stroke-opacity=".30" stroke-width="9" stroke-linecap="round"/>`
    + `<g transform="translate(300 352) scale(.4)">${salkaZboku(p, 1)}</g>`); },

];

/* ── O NÁS: vrecko kávy a lyžička so zrnami ──────────────────────────── */
export function onas(seed: number): string {
  const p = `k${seed}o`;
  return ram(p, `var(--ton2)`, ``
    + podTienom(p + "t", 206, 392, 136, 30)
    /* telo vrecka */
    + `<path d="M120 158h160l-12 206c-1 16 -15 24 -68 24s-67 -8 -68 -24z" fill="url(#${p}telo)"/>`
    + `<path d="M212 158h68l-12 206c-1 11 -8 18 -33 21c13 -8 15 -14 16 -23z" fill="#000" opacity=".22"/>`
    /* zahnutý a zvarený vrch */
    + `<path d="M114 140h172l-8 24H122z" fill="${svetl(PLO, 20)}"/>`
    + `<path d="M126 118h148l-10 24H136z" fill="${svetl(PLO, 10)}"/>`
    + [0, 1, 2, 3, 4, 5].map((i) => `<rect x="${134 + i * 22}" y="120" width="8" height="20" rx="4" fill="#000" opacity=".16"/>`).join("")
    /* štítok s menom a riadkami */
    + `<rect x="146" y="212" width="108" height="72" rx="10" fill="${AKC}"/>`
    + `<circle cx="200" cy="236" r="13" fill="${tmav(AKC, 62)}"/>`
    + `<path d="M200 227c-4 -6 -13 -4 -13 2c0 5 8 9 13 13c5 -4 13 -8 13 -13c0 -6 -9 -8 -13 -2z" fill="${svetl(AKC, 70)}"/>`
    + [0, 1].map((i) => `<rect x="${168 + i * 14}" y="${258 + i * 12}" width="${64 - i * 28}" height="7" rx="3" fill="${tmav(AKC, 58)}" opacity=".8"/>`).join("")
    /* odlesk po ľavej hrane */
    + `<path d="M134 176c2 70 6 132 12 182" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="8" stroke-linecap="round"/>`
    /* rozsypané zrná pri vrecku */
    + zrno(p, 296, 338, 22, 0.72) + zrno(p, 334, 364, -16, 0.62)
    + zrno(p, 300, 386, 8, 0.56) + zrno(p, 262, 372, -34, 0.5)
    + zrno(p, 346, 322, 40, 0.46));
}
