/* ── KVETINÁRSTVO (motív „kvety") ────────────────────────────────────
   Pozri PRAVIDLA.md. Svetlo zľava zhora, tieň vpravo dole, farby len
   z palety webu. Každé id je odvodené od `p`, aby sa dve kresby na
   jednej stránke navzájom nepokazili.
   Téma „zahon" má takmer biele pozadie a jedinú akcentnú farbu, preto
   si zeleň, papier aj kov miešame z akcentu a textu — a predmety držíme
   tmavšie než podklad, nech sú na papieri čitateľné.
   ─────────────────────────────────────────────────────────────────── */

/* Odtiene palety. Miešame cez color-mix, aby kresba šla za farbou webu. */
const svetl = (c: string, n: number) => `color-mix(in srgb, #fff ${n}%, ${c})`;
const tmav = (c: string, n: number) => `color-mix(in srgb, #000 ${n}%, ${c})`;
/** Zmes dvoch farieb palety — tak vznikne zeleň, papier aj kov. */
const zmes = (a: string, b: string, n: number) => `color-mix(in srgb, ${a} ${n}%, ${b})`;
const AKC = "var(--akc)", AKC2 = "var(--akc2)", TXT = "var(--text)", BG = "var(--bg)", PLO = "var(--plocha)";

/* Materiály dielne. Držíme ich v lokálnych CSS premenných kresby:
   zápis je kratší a kresba sa zmestí do limitu. */
const ZELEN = "var(--qz)";    /* stonky a listy */
const ZELEN2 = "var(--qz2)";  /* svetlejšia zeleň na odvrátené listy */
const PAPIER = "var(--qp)";   /* baliaci papier */
const KOV = "var(--qk)";      /* nožnice a kanva */
const SUCHE = "var(--qs)";    /* sušená vetvička */
const DRUHY = "var(--qd)";    /* tmavší odtieň tých istých kvetov */

/** Hodnoty tých premenných — platia len vnútri jednej kresby. */
const materialy = (p: string) => `<style>#${p}{`
  + `--qz:${zmes(AKC2, TXT, 86)};--qz2:${svetl(AKC2, 22)};`
  + `--qp:${zmes(AKC, PLO, 42)};--qk:${zmes(zmes(TXT, PLO, 44), AKC, 86)};`
  + `--qs:${zmes(AKC, TXT, 52)};--qd:${zmes(AKC, TXT, 78)}}</style>`;

/** Zvislý prechod: svetlá strana hore vľavo, tmavá dole vpravo. */
const prechod = (id: string, od: string, po: string, x2 = 1, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">`
  + `<stop offset="0" stop-color="${od}"/><stop offset="1" stop-color="${po}"/></linearGradient>`;

/** Guľatý prechod so svetlom zľava zhora. */
const gula = (id: string, od: string, po: string) =>
  `<radialGradient id="${id}" cx=".34" cy=".26" r=".86">`
  + `<stop offset="0" stop-color="${od}"/><stop offset="1" stop-color="${po}"/></radialGradient>`;

/** Mäkký vrhnutý tieň — vždy vpravo dole. Na svetlom podklade jemnejší. */
const tien = (id: string) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="#000" stop-opacity=".55"/>`
  + `<stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`;

const podTienom = (id: string, x: number, y: number, rx: number, ry: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`;

/** Objem na okrúhly predmet: tieň vpravo dole a odlesk vľavo hore. */
const objem = (p: string, r: number) =>
  `<circle r="${r}" fill="url(#${p}ob)"/><circle r="${r}" fill="url(#${p}od)"/>`;

const bod = (a: number, r: number) => [
  Math.round(Math.cos((a * Math.PI) / 180) * r),
  Math.round(Math.sin((a * Math.PI) / 180) * r),
];

/** Veniec lupeňov do defs — kvet z neho potom vznikne dvoma klonmi. */
const kvetTvar = (p: string) => {
  const lupen = "M0 -12c-13 -8 -21 -26 -21 -44c0 -20 9 -34 21 -34s21 14 21 34c0 18 -8 36 -21 44z";
  return `<g id="${p}lp"><path d="${lupen}" stroke="none"/>`
    + `<path d="M0 -18c-4 -14 -4 -30 0 -46" fill="none" stroke-width="2.5" stroke-opacity=".45" stroke-linecap="round"/>`
    + `<path d="M-7 -34c-2 -8 -2 -16 0 -22M7 -34c2 -8 2 -16 0 -22" fill="none" stroke-width="2" stroke-opacity=".3" stroke-linecap="round"/></g>`
    + `<g id="${p}ven">`
    + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => `<use href="#${p}lp" transform="rotate(${i * 30})"/>`).join("")
    + `</g>`;
};

/** Kvet spredu: zadný a predný veniec lupeňov, ryhy a terč so semienkami. */
function kvet(p: string, x: number, y: number, m = 1, r = 0, druhy = false): string {
  const f = druhy ? DRUHY : AKC;
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${Math.round(m * 100) / 100})">`
    + `<use href="#${p}ven" fill="${tmav(f, 34)}" stroke="${tmav(f, 52)}" transform="rotate(15)"/>`
    + `<use href="#${p}ven" fill="${druhy ? svetl(f, 16) : f}" stroke="${tmav(f, 40)}" transform="scale(.9)"/>`
    + `<path d="${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => { const [ax, ay] = bod(i * 30 - 90, 26), [bx, by] = bod(i * 30 - 90, 66); return `M${ax} ${ay}L${bx} ${by}`; }).join("")}" stroke="${tmav(f, 34)}" stroke-opacity=".38" stroke-width="3"/>`
    + `<circle r="30" fill="#000" opacity=".16"/>`
    + objem(p, 60)
    + `<circle r="23" fill="${tmav(f, 52)}"/>`
    + `<circle r="20" fill="url(#${p}str)"/>`
    + `<path d="${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const [bx, by] = bod(a, 13); return `M${bx} ${by}h.1`; }).join("")}" stroke="${tmav(f, 62)}" stroke-opacity=".55" stroke-width="6" stroke-linecap="round"/>`
    + `<ellipse cx="-8" cy="-9" rx="7" ry="5" fill="#fff" opacity=".45" transform="rotate(-30 -8 -9)"/>`
    + `</g>`;
}

/** Pukajúce púčik na stonke — do kytice pre rozmanitosť. */
const pucik = (p: string, x: number, y: number, m = 1, r = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${Math.round(m * 100) / 100})">`
  + `<path d="M0 34c-18 0 -28 -16 -28 -36c0 -22 14 -40 28 -40s28 18 28 40c0 20 -10 36 -28 36z" fill="${tmav(AKC, 18)}"/>`
  + `<path d="M0 34c-10 -10 -14 -24 -14 -36c0 -14 5 -28 14 -40c14 0 28 18 28 40c0 20 -10 36 -28 36z" fill="#000" opacity=".16"/>`
  + `<path d="M-16 -22c2 -14 8 -24 16 -30" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="7" stroke-linecap="round"/>`
  + `<path d="M0 30c-4 -22 -4 -42 0 -60" fill="none" stroke="${tmav(AKC, 40)}" stroke-opacity=".5" stroke-width="3"/>`
  + `<path d="M-20 26c6 10 12 14 20 14s14 -4 20 -14" fill="${ZELEN}"/></g>`;

/** List na stonke — telo je v defs, tu ho len klonujeme. */
const listTvar = (p: string) => `<g id="${p}li">`
  + `<path d="M-14 4h10" fill="none" stroke="${tmav(ZELEN, 34)}" stroke-width="6" stroke-linecap="round"/>`
  + `<path d="M-4 4c12 -24 34 -36 50 -36s38 12 50 36c-12 20 -34 30 -50 30s-38 -10 -50 -30z"/>`
  + `<path d="M46 -32c16 0 38 12 50 36c-12 20 -34 30 -50 30c16 -14 20 -42 0 -66z" fill="#000" opacity=".2"/>`
  + `<path d="M4 2c26 -2 52 -8 78 -2" fill="none" stroke="${tmav(ZELEN, 20)}" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/>`
  + `<path d="${[0, 1, 2].map((i) => `M${18 + i * 22} ${2 - i}c2 -8 6 -14 12 -19`).join("")}${[0, 1].map((i) => `M${26 + i * 22} ${5 - i}c2 7 6 12 11 16`).join("")}" fill="none" stroke="${tmav(ZELEN, 28)}" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>`
  + `<path d="M8 -4c10 -14 26 -22 40 -23" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="6" stroke-linecap="round"/></g>`;

const list = (p: string, x: number, y: number, r: number, m = 1, odvratny = false) =>
  `<use href="#${p}li" fill="${odvratny ? ZELEN2 : ZELEN}" transform="translate(${x} ${y}) rotate(${r}) scale(${Math.round(m * 72) / 100})"/>`;

/** Stonka: oblúk s tmavšou spodnou hranou. */
const stonka = (d: string, w = 9) =>
  `<path d="${d}" fill="none" stroke="${tmav(ZELEN, 22)}" stroke-width="${w}" stroke-linecap="round"/>`
  + `<path d="${d}" fill="none" stroke="${ZELEN}" stroke-width="${w - 3}" stroke-linecap="round"/>`;

/** Opadnutý lupienok — do popredia scén. */
const lupienok = (x: number, y: number, r: number, m = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${Math.round(m * 100) / 100})">`
  + `<path d="M0 8c-19 -10 -29 -27 -29 -45c0 -15 8 -26 17 -26c5 0 9 3 12 9c3 -6 7 -9 12 -9c9 0 17 11 17 26c0 18 -10 35 -29 45z" fill="${tmav(AKC, 8)}"/>`
  + `<path d="M12 -1c9 -14 13 -32 10 -52c5 4 7 13 7 24c0 18 -10 35 -29 45c5 -5 9 -11 12 -17z" fill="#000" opacity=".18"/>`
  + `<path d="M-16 -32c0 -16 5 -28 13 -36" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width="7" stroke-linecap="round"/>`
  + `<path d="M0 4c-3 -18 -3 -42 0 -62" fill="none" stroke="${tmav(AKC, 30)}" stroke-opacity=".45" stroke-width="3"/></g>`;

/** Kytica: zväzok stoniek, kónický papier, stuha a hlavy kvetov. */
function kytica(p: string, m = 1): string {
  return `<g transform="scale(${m})">`
    + podTienom(p + "t", 22, 176, 140, 28)
    /* stonky nad papierom */
    + stonka("M-40 -20c-6 -40 -14 -72 -30 -104", 10)
    + stonka("M-12 -22c-2 -44 -2 -82 2 -120", 10)
    + stonka("M16 -20c6 -40 18 -72 42 -102", 10)
    + stonka("M-26 -18c-2 -30 -10 -52 -24 -72", 8)
    + stonka("M32 -16c10 -26 24 -44 44 -58", 8)
    + list(p, -58, -78, 196, 1.15, true) + list(p, 34, -70, -16, 1.1) + list(p, -6, -104, 206, 0.95)
    + list(p, -104, -30, 208, 1.05, true) + list(p, 96, -26, -24, 1) + list(p, -34, -22, 186, 0.8)
    /* hlavy kvetov */
    + kvet(p, -96, -142, 0.78, -16) + kvet(p, 72, -134, 0.72, 14, true)
    + kvet(p, -14, -168, 0.92, 4) + kvet(p, -70, -56, 0.56, 24, true)
    + pucik(p, 94, -70, 0.66, 26) + pucik(p, -116, -48, 0.56, -30)
    /* papier */
    + `<path d="M-108 -40h216l-62 190c-3 11 -20 18 -46 18s-43 -7 -46 -18z" fill="url(#${p}pap)"/>`
    + `<path d="M14 -40h94l-62 190c-2 9 -12 15 -30 17c11 -7 14 -12 16 -19z" fill="#000" opacity=".14"/>`
    + `<path d="M-108 -40l44 -30h128l44 30z" fill="${svetl(PAPIER, 26)}"/>`
    + `<path d="M-64 -70l20 230c1 7 6 12 14 14M64 -70l-20 230" fill="none" stroke="${tmav(PAPIER, 20)}" stroke-opacity=".35" stroke-width="3"/>`
    + `<path d="${[0, 1, 2, 3, 4, 5].map((i) => `M${-88 + i * 35} -36L${-38 + i * 15} 162`).join("")}" fill="none" stroke="${tmav(PAPIER, 16)}" stroke-opacity=".22" stroke-width="2"/>`
    + `<path d="${[0, 1, 2].map((i) => `M${-56 + i * 40} ${74 + i * 18}c12 4 26 5 40 3`).join("")}" fill="none" stroke="${tmav(PAPIER, 14)}" stroke-opacity=".16" stroke-width="2"/>`
    + `<path d="M-94 -44c8 62 18 118 30 164" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="10" stroke-linecap="round"/>`
    /* stuha */
    + `<path d="M-88 22h176l-8 26h-160z" fill="${tmav(AKC, 24)}"/>`
    + `<path d="M-88 22h176l-3 11h-170z" fill="#fff" opacity=".22"/>`
    + `<path d="M-6 30c-22 -16 -48 -18 -54 -4c-5 12 12 22 32 20c-16 10 -18 26 -6 30c12 4 24 -10 28 -28z" fill="${tmav(AKC, 16)}"/>`
    + `<path d="M6 30c22 -16 48 -18 54 -4c5 12 -12 22 -32 20c16 10 18 26 6 30c-12 4 -24 -10 -28 -28z" fill="${tmav(AKC, 32)}"/>`
    + `<circle cx="0" cy="34" r="9" fill="${tmav(AKC, 40)}"/>`
    + `<path d="M-50 50c-2 7 -5 12 -9 16M-40 52c-1 7 -3 13 -6 18M-30 52c0 7 -1 13 -3 18M30 52c0 7 1 13 3 18M40 52c1 7 3 13 6 18M50 50c2 7 5 12 9 16" fill="none" stroke="${tmav(AKC, 34)}" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>`
    + `</g>`;
}

/** Váza so sklom, vodou a stonkami pod hladinou. */
function vaza(p: string, m = 1): string {
  const silueta = "M-64 -96c0 34 -22 56 -22 96c0 48 34 76 86 76s86 -28 86 -76c0 -40 -22 -62 -22 -96z";
  return `<g transform="scale(${m})">`
    + podTienom(p + "t", 22, 84, 96, 22)
    + `<path d="${silueta}" fill="url(#${p}skl)" opacity=".9"/>`
    /* voda */
    + `<path d="M-80 24c-3 8 -4 16 -4 24c0 32 30 52 84 52s84 -20 84 -52c0 -8 -1 -16 -4 -24z" fill="${zmes(AKC, PLO, 22)}" opacity=".8"/>`
    + `<ellipse cx="0" cy="24" rx="78" ry="13" fill="${svetl(AKC, 56)}" opacity=".7"/>`
    /* stonky pod hladinou sú zlomené svetlom */
    + `<path d="M-26 28l-8 36M2 28l5 38M28 26l11 34" fill="none" stroke="${ZELEN}" stroke-opacity=".5" stroke-width="7" stroke-linecap="round"/>`
    + `<path d="${silueta}" fill="none" stroke="${tmav(PLO, 40)}" stroke-opacity=".55" stroke-width="3"/>`
    + `<path d="M-60 -84c-4 30 -20 52 -20 86c0 28 12 48 32 60" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="10" stroke-linecap="round"/>`
    + `<ellipse cx="0" cy="-96" rx="64" ry="12" fill="${tmav(PLO, 22)}"/>`
    + `<ellipse cx="0" cy="-98" rx="64" ry="12" fill="${svetl(PLO, 50)}"/>`
    + `</g>`;
}

/** Kanva: telo, hubica s ružicou, ucho, odlesk. */
function kanva(p: string, m = 1): string {
  return `<g transform="scale(${m})">`
    + podTienom(p + "t", 26, 150, 150, 28)
    /* hubica s ružicou */
    + `<path d="M-70 16L-196 -62c-13 -8 -16 -24 -8 -35c9 -12 24 -13 35 -5l70 56z" fill="url(#${p}kov)"/>`
    + `<path d="M-70 16L-196 -62c-13 -8 -16 -24 -8 -35c-3 11 2 20 12 26l78 54z" fill="#fff" opacity=".22"/>`
    + `<ellipse cx="-206" cy="-86" rx="19" ry="38" fill="${tmav(KOV, 26)}" transform="rotate(34 -206 -86)"/>`
    + `<ellipse cx="-211" cy="-89" rx="15" ry="33" fill="${svetl(KOV, 20)}" transform="rotate(34 -211 -89)"/>`
    + [[-224, -104], [-210, -96], [-198, -82], [-222, -82], [-208, -70], [-212, -116]].map(([cx, cy]) =>
      `<circle cx="${cx}" cy="${cy}" r="3.4" fill="${tmav(KOV, 46)}"/>`).join("")
    /* telo */
    + `<path d="M-78 -66h156l-18 168c-2 20 -26 32 -60 32s-58 -12 -60 -32z" fill="url(#${p}kov)"/>`
    + `<path d="M26 -66h52l-18 168c-2 15 -16 25 -42 30c16 -10 22 -18 23 -30z" fill="#000" opacity=".16"/>`
    + `<ellipse cx="0" cy="-66" rx="78" ry="18" fill="${tmav(KOV, 26)}"/>`
    + `<ellipse cx="0" cy="-70" rx="78" ry="18" fill="${svetl(KOV, 26)}"/>`
    + `<ellipse cx="0" cy="-70" rx="62" ry="12" fill="${tmav(KOV, 36)}"/>`
    /* ucho ponad otvor */
    + `<path d="M-56 -78c10 -44 102 -44 112 0" fill="none" stroke="${tmav(KOV, 16)}" stroke-width="15" stroke-linecap="round"/>`
    + `<path d="M-52 -82c8 -34 70 -38 96 -14" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="6" stroke-linecap="round"/>`
    /* zadné držadlo, pásik a odlesk */
    + `<path d="M64 -44c26 6 34 26 28 46c-5 17 -18 26 -32 28" fill="none" stroke="${tmav(KOV, 24)}" stroke-width="14" stroke-linecap="round"/>`
    + `<path d="M-74 -22h148l-3 26h-148z" fill="${AKC}"/>`
    + `<path d="M-74 -22h148l-1 8h-148z" fill="#fff" opacity=".28"/>`
    + `<path d="M-62 -46c2 60 7 110 13 146" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="10" stroke-linecap="round"/>`
    + `</g>`;
}

/** Nožnice na stonky: dve čepele, skrutka a farebné rukoväte. */
function noznice(p: string, m = 1): string {
  return `<g transform="scale(${m})">`
    + podTienom(p + "t", 22, 150, 110, 24)
    /* rovná protičepeľ vzadu */
    + `<path d="M4 -6L-46 -126c-5 -12 -16 -17 -26 -12c-10 5 -13 17 -8 28l48 116z" fill="${tmav(KOV, 26)}"/>`
    + `<path d="M-6 -22L-44 -118" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="5" stroke-linecap="round"/>`
    /* zahnutá hlavná čepeľ */
    + `<path d="M-2 -10c6 -42 28 -80 68 -108c11 9 15 22 11 35c-10 30 -34 58 -48 94z" fill="url(#${p}kov)"/>`
    + `<path d="M8 -26c8 -32 26 -60 54 -82" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="8" stroke-linecap="round"/>`
    + `<path d="M22 -16c8 -26 24 -50 46 -68" fill="none" stroke="${tmav(KOV, 34)}" stroke-opacity=".5" stroke-width="3"/>`
    /* rukoväte, ktoré sa smerom dole zužujú */
    + `<path d="M-20 10c-16 34 -26 70 -30 104c-1 11 6 19 17 19c10 0 17 -7 18 -17c4 -32 12 -64 24 -94z" fill="${tmav(AKC, 6)}"/>`
    + `<path d="M20 8c18 32 30 68 36 102c2 11 -5 20 -15 21c-10 1 -18 -5 -20 -16c-6 -32 -16 -64 -30 -92z" fill="${tmav(AKC, 32)}"/>`
    + `<path d="M-26 34c-12 28 -19 58 -22 84" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="9" stroke-linecap="round"/>`
    + `<path d="M26 32c12 26 20 56 25 82" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="7" stroke-linecap="round"/>`
    /* kĺb */
    + `<circle cx="0" cy="0" r="19" fill="${svetl(KOV, 22)}"/>`
    + `<circle cx="0" cy="0" r="8" fill="${tmav(KOV, 42)}"/>`
    + `<path d="M-7 -7c4 -4 10 -5 15 -3" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>`
    + `</g>`;
}

/** Sušená vetvička: drevnatá stonka a drobné klásky. */
function vetvicka(p: string, m = 1): string {
  const lupienokSuchy = (x: number, y: number, r: number, k: number) =>
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">`
    + `<path d="M0 0c4 -18 20 -30 42 -30c2 20 -14 36 -42 30z" fill="${SUCHE}"/>`
    + `<path d="M22 -6c10 -6 18 -14 20 -24c2 20 -14 36 -42 30c8 -1 16 -3 22 -6z" fill="#000" opacity=".2"/>`
    + `<path d="M4 -4c12 -8 24 -15 36 -20" fill="none" stroke="${tmav(SUCHE, 26)}" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>`
    + `<path d="M8 -8c8 -8 18 -13 28 -15" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="4" stroke-linecap="round"/></g>`;
  return `<g transform="scale(${m})">`
    + podTienom(p + "t", 22, 178, 116, 24)
    + `<path d="M6 176c-12 -76 -14 -146 -4 -216" fill="none" stroke="${tmav(SUCHE, 36)}" stroke-width="10" stroke-linecap="round"/>`
    + `<path d="M3 174c-11 -74 -13 -144 -3 -212" fill="none" stroke="${SUCHE}" stroke-width="5" stroke-linecap="round"/>`
    + [0, 1, 2, 3, 4].map((i) => {
      const y = 110 - i * 58, k = 1.65 - i * 0.18;
      return `<path d="M${2 - i} ${y}c-${16 + i * 3} -6 -${26 + i * 4} -16 -${30 + i * 4} -30" fill="none" stroke="${tmav(SUCHE, 30)}" stroke-width="5" stroke-linecap="round"/>`
        + `<path d="M${2 - i} ${y - 26}c${16 + i * 3} -8 ${26 + i * 4} -18 ${30 + i * 4} -32" fill="none" stroke="${tmav(SUCHE, 30)}" stroke-width="5" stroke-linecap="round"/>`
        + lupienokSuchy(-30 - i * 4, y - 30, 196, k) + lupienokSuchy(32 + i * 4, y - 58, -22, k * 0.95);
    }).join("")
    + lupienokSuchy(0, -212, -80, 1.1)
    + `</g>`;
}

/** Spoločné definície pre jednu kresbu. */
const defs = (p: string) => `<defs>`
  + kvetTvar(p) + listTvar(p)
  + prechod(p + "pap", svetl(PAPIER, 30), tmav(PAPIER, 22), 0.4, 1)
  + prechod(p + "kov", svetl(KOV, 30), tmav(KOV, 26), 0.4, 1)
  + prechod(p + "skl", svetl(PLO, 26), tmav(PLO, 26))
  + prechod(p + "stol", svetl(zmes(zmes(AKC, TXT, 58), PLO, 34), 16), tmav(zmes(zmes(AKC, TXT, 58), PLO, 34), 10), 0.2, 1)
  + gula(p + "str", svetl(zmes(AKC, TXT, 54), 12), tmav(zmes(AKC, TXT, 54), 30))
  + `<radialGradient id="${p}ob" cx=".74" cy=".8" r=".72">`
  + `<stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`
  + `<radialGradient id="${p}od" cx=".26" cy=".2" r=".6">`
  + `<stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`
  + tien(p + "t")
  + `</defs>`;

/* ── ÚVODNÁ SCÉNA ─────────────────────────────────────────────────────
   Pracovný stôl kvetinárky: vľavo kytica so stuhou, vpravo váza, kanva
   a nožnice. Stred je pokojný, tam sedí text. */
export function hero(seed: number): string {
  const p = `q${seed}h`;
  /* Plátno 1440 × 780 zodpovedá hero pruhu na počítači. Na mobile
     (390 × 680) sa scéna oreže VODOROVNE — vidno len pruh okolo x = 720,
     preto tam kytica prejde do stredu a vedľajšie veci zmiznú. */
  return `<svg viewBox="0 0 1440 780" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`
    + `<style>`
    + `#${p} .sirok{transform:translate(262px,506px) scale(.88)}`
    + `#${p} .uzke{display:none}`
    + `@media (max-width:760px){`
    + `#${p} .sirok{transform:translate(718px,528px) scale(.86)}`
    + `#${p} .lenSirok{display:none}`
    + `#${p} .uzke{display:block}}`
    + `</style>`
    + `<g id="${p}">`
    + materialy(p)
    + defs(p)
    + `<defs><radialGradient id="${p}svetlo" cx=".18" cy=".04" r=".95">`
    + `<stop offset="0" stop-color="#fff" stop-opacity=".8"/>`
    + `<stop offset=".5" stop-color="${svetl(AKC, 64)}" stop-opacity=".2"/>`
    + `<stop offset="1" stop-color="${BG}" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="${p}kut" cx=".9" cy="1" r=".8">`
    + `<stop offset="0" stop-color="${zmes(AKC, TXT, 40)}" stop-opacity=".12"/>`
    + `<stop offset="1" stop-color="${BG}" stop-opacity="0"/></radialGradient></defs>`
    + `<rect width="1440" height="780" fill="${BG}"/>`
    + `<rect width="1440" height="780" fill="url(#${p}svetlo)"/>`
    + `<rect width="1440" height="780" fill="url(#${p}kut)"/>`
    /* pozadie: okno vľavo a polica s kvetináčmi vpravo */
    + `<g class="lenSirok" opacity=".55">`
    + `<rect x="34" y="-10" width="300" height="330" rx="14" fill="none" stroke="${TXT}" stroke-opacity=".1" stroke-width="4"/>`
    + `<path d="M184 -10v330M34 150h300" stroke="${TXT}" stroke-opacity=".08" stroke-width="4"/>`
    + `</g>`
    + `<g class="lenSirok">`
    + `<rect x="1116" y="208" width="310" height="11" rx="5" fill="${TXT}" opacity=".12"/>`
    + [0, 1, 2].map((i) => `<path d="M${1148 + i * 76} 208v-48c0 -6 4 -10 10 -10h${38 - i * 4}c6 0 10 4 10 10v48z" fill="${TXT}" opacity="${0.08 + (i % 2) * 0.03}"/>`
      + `<path d="M${1142 + i * 76} 158h${54 - i * 4}" stroke="${TXT}" stroke-opacity=".1" stroke-width="7" stroke-linecap="round"/>`).join("")
    + `</g>`
    /* stôl cez celú šírku */
    + `<path d="M0 644c246 -22 468 -16 720 4s504 22 720 2V780H0z" fill="url(#${p}stol)"/>`
    + `<path d="M0 644c246 -22 468 -16 720 4s504 22 720 2v13c-220 21 -470 18 -720 -2s-468 -25 -720 -3z" fill="#fff" opacity=".34"/>`
    + [0, 1].map((i) => `<path d="M${60 + i * 620} ${704 + i * 22}c180 -10 360 -4 500 10" fill="none" stroke="${TXT}" stroke-opacity=".09" stroke-width="4" stroke-linecap="round"/>`).join("")
    + `<path d="M0 760c250 -12 470 -8 720 4s500 10 720 0v22H0z" fill="#000" opacity=".05"/>`
    /* hlavný predmet: kytica vľavo od textu, na mobile v strede */
    + `<g class="sirok">${kytica(p, 1)}</g>`
    /* váza s kvetmi vpravo od textu */
    + `<g class="lenSirok" transform="translate(1288 582) scale(.84)">${vaza(p, 1)}`
    + stonka("M-22 -98c-8 -60 -4 -104 10 -140", 9) + stonka("M8 -98c10 -54 30 -90 62 -116", 9)
    + stonka("M-6 -100c-2 -48 -14 -84 -36 -112", 8)
    + list(p, -44, -170, 198, 0.9, true) + list(p, 30, -166, -14, 0.86)
    + kvet(p, -14, -258, 0.62, -8) + kvet(p, 78, -226, 0.54, 16, true) + pucik(p, -52, -222, 0.5, -24)
    + `</g>`
    /* kanva na stole vpravo */
    + `<g class="lenSirok" transform="translate(1122 594) scale(.5)">${kanva(p, 1)}</g>`
    /* popredie pod textom: nožnice, klbko stuhy, lupienky a odstrižky */
    + `<g class="lenSirok">`
    + `<g transform="translate(1286 726) scale(.46) rotate(104)">${noznice(p, 1)}</g>`
    + `<g transform="translate(212 740)"><ellipse cx="12" cy="30" rx="52" ry="12" fill="#000" opacity=".14"/>`
    + `<circle r="40" fill="${tmav(AKC, 24)}"/><circle r="40" fill="url(#${p}ob)"/><circle r="40" fill="url(#${p}od)"/>`
    + [0, 1, 2, 3, 4].map((i) => `<ellipse cx="0" cy="0" rx="${38 - i * 2}" ry="${34 - i * 7}" fill="none" stroke="${tmav(AKC, 38)}" stroke-opacity=".4" stroke-width="3" transform="rotate(${-24 + i * 9})"/>`).join("")
    + `<path d="M-32 -22c12 -10 30 -13 46 -8" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="7" stroke-linecap="round"/>`
    + `<path d="M32 26c22 2 42 8 60 18c-3 7 -7 13 -11 18c-16 -12 -34 -20 -54 -22z" fill="${tmav(AKC, 18)}"/>`
    + `<path d="M34 28c20 3 38 9 54 18" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="4" stroke-linecap="round"/></g>`
    + lupienok(120, 720, -28, 0.72) + lupienok(306, 758, 18, 0.62)
    + list(p, 288, 716, 16, 0.78, true)
    + lupienok(1142, 750, 32, 0.7) + lupienok(1384, 752, -14, 0.58)
    + list(p, 1200, 764, -12, 0.8)
    + `</g>`
    /* mobil: pri kytici ostanú lupienky a list */
    + `<g class="uzke">${lupienok(566, 736, -24, 0.74)}${lupienok(874, 748, 20, 0.68)}`
    + list(p, 630, 762, -12, 0.8) + `</g>`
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
  /* 1 — kytica v papieri */
  (s) => { const p = `q${s}g1`; return ram(p, PLO, `<g transform="translate(198 300) scale(.84)">${kytica(p, 1)}</g>`); },

  /* 2 — váza s kvetmi */
  (s) => { const p = `q${s}g2`; return ram(p, `var(--ton1)`, `<g transform="translate(200 356) scale(.86)">${vaza(p, 1)}`
    + stonka("M-24 -96c-10 -58 -6 -102 8 -138", 9) + stonka("M10 -96c10 -52 30 -88 60 -114", 9)
    + stonka("M-4 -98c-2 -46 -16 -82 -38 -110", 8) + stonka("M24 -96c16 -34 34 -58 58 -74", 8)
    + list(p, -46, -166, 198, 0.95, true) + list(p, 32, -162, -14, 0.9) + list(p, -10, -214, 204, 0.8)
    + kvet(p, -16, -252, 0.66, -8) + kvet(p, 74, -220, 0.56, 16, true)
    + kvet(p, -52, -214, 0.5, -22) + pucik(p, 88, -164, 0.5, 30)
    + `</g>`); },

  /* 3 — jeden kvet zblízka */
  (s) => { const p = `q${s}g3`; return ram(p, PLO, ``
    + podTienom(p + "t", 212, 428, 128, 26)
    + stonka("M198 420c6 -74 6 -134 2 -170", 12)
    + list(p, 206, 336, -12, 1.3) + list(p, 190, 382, 200, 1.12, true)
    + kvet(p, 196, 208, 1.34, -6)); },

  /* 4 — kanva */
  (s) => { const p = `q${s}g4`; return ram(p, `var(--ton2)`, `<g transform="translate(236 230) scale(.8)">${kanva(p, 1)}</g>`
    + lupienok(318, 420, 24, 0.7) + list(p, 96, 416, -14, 0.9)); },

  /* 5 — nožnice na stonky */
  (s) => { const p = `q${s}g5`; return ram(p, PLO, `<g transform="translate(200 246) scale(.96) rotate(-8)">${noznice(p, 1)}</g>`
    + stonka("M64 418c66 -18 140 -22 212 -10", 9)
    + list(p, 246, 404, -18, 0.95) + lupienok(118, 416, -22, 0.66)); },

  /* 6 — sušená vetvička */
  (s) => { const p = `q${s}g6`; return ram(p, `var(--ton1)`, `<g transform="translate(206 266) scale(.92)">${vetvicka(p, 1)}</g>`); },

];

/* ── O NÁS: veniec zo stoniek, kvetov a listov ───────────────────────── */
export function onas(seed: number): string {
  const p = `q${seed}o`;
  const R = 118;
  return ram(p, `var(--ton2)`, ``
    + podTienom(p + "t", 212, 410, 150, 28)
    /* prútený kruh */
    + `<circle cx="200" cy="248" r="${R}" fill="none" stroke="${tmav(SUCHE, 34)}" stroke-width="22"/>`
    + `<circle cx="200" cy="248" r="${R}" fill="none" stroke="${SUCHE}" stroke-width="15"/>`
    + `<circle cx="200" cy="248" r="${R + 5}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="4" stroke-dasharray="26 34"/>`
    + `<circle cx="200" cy="248" r="${R - 6}" fill="none" stroke="${tmav(SUCHE, 36)}" stroke-opacity=".5" stroke-width="4" stroke-dasharray="22 30"/>`
    /* listy po obvode */
    + [20, 68, 116, 164, 212, 260, 308, 352].map((a, i) => {
      const [lx, ly] = bod(a, R);
      return list(p, 200 + lx, 248 + ly, a + 16, 0.9 - (i % 3) * 0.08, i % 2 === 0);
    }).join("")
    /* kvety na venci */
    + [[-40, 1], [92, 0.8], [196, 0.9], [286, 0.72]].map(([a, k], i) => {
      const [kx, ky] = bod(a as number, R);
      return kvet(p, 200 + kx, 248 + ky, (k as number) * 0.62, (a as number) / 3, i % 2 === 1);
    }).join("")
    + pucik(p, 200 + bod(150, R)[0], 248 + bod(150, R)[1], 0.5, 130)
    /* stužka dole */
    + `<path d="M182 374c-14 32 -38 52 -58 56c14 -26 22 -48 24 -66z" fill="${tmav(AKC, 24)}"/>`
    + `<path d="M218 374c14 32 38 52 58 56c-14 -26 -22 -48 -24 -66z" fill="${tmav(AKC, 38)}"/>`
    + `<path d="M182 374c-8 20 -20 36 -34 48" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="5" stroke-linecap="round"/>`);
}
