/* ── REMESLÁ A STAVBA (motív „naradie") ──────────────────────────────
   Pozri PRAVIDLA.md. Svetlo zľava zhora, tieň vpravo dole, farby len
   z palety webu. Každé id má predponu z `seed` (`n…`), aby sa dve
   kresby na jednej stránke navzájom nepokazili.

   Téma `remeslo` má SVETLÉ pozadie, pracovnú modrú a žltú. Kov preto
   staviame zo stredných odtieňov textovej farby (`svetl(TXT, …)`) —
   na svetlom papieri musí mať oceľ tmavšie telo, inak zmizne.
   ─────────────────────────────────────────────────────────────────── */

/* Odtiene palety. Miešame cez color-mix, aby kresba šla za farbou webu. */
const svetl = (c: string, n: number) => `color-mix(in srgb, #fff ${n}%, ${c})`;
const tmav = (c: string, n: number) => `color-mix(in srgb, #000 ${n}%, ${c})`;
const zmes = (a: string, b: string, n: number) => `color-mix(in srgb, ${a} ${n}%, ${b})`;
const AKC = "var(--akc)", AKC2 = "var(--akc2)", TXT = "var(--text)", BG = "var(--bg)", PLO = "var(--plocha)";

/** Čísla do SVG držíme krátke, nech kresba nenarastie. */
const z = (v: number) => +v.toFixed(1);

/** Rozptyl bez náhody — rovnaký pri každom vykreslení aj na serveri. */
const mix = (i: number, s: number) => {
  let x = (i * 374761393 + s * 668265263) >>> 0;
  x = ((x ^ (x >>> 13)) * 1274126177) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
};

/** Zvislý prechod: svetlá strana hore vľavo, tmavá dole vpravo. */
const prechod = (id: string, od: string, po: string, x2 = 1, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">`
  + `<stop offset="0" stop-color="${od}"/><stop offset="1" stop-color="${po}"/></linearGradient>`;

/** Brúsená oceľ: tmavá hrana, ostré svetlo, telo, tmavé dno, odraz zeme. */
const kov = (id: string, zvisly = false) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${zvisly ? 1 : 0}" y2="${zvisly ? 0 : 1}">`
  + `<stop offset="0" stop-color="${svetl(TXT, 44)}"/>`
  + `<stop offset=".13" stop-color="${svetl(TXT, 86)}"/>`
  + `<stop offset=".36" stop-color="${svetl(TXT, 62)}"/>`
  + `<stop offset=".7" stop-color="${svetl(TXT, 34)}"/>`
  + `<stop offset=".88" stop-color="${svetl(TXT, 24)}"/>`
  + `<stop offset="1" stop-color="${svetl(TXT, 48)}"/></linearGradient>`;

/** Lakovaný plast alebo guma: svetlá strana hore vľavo. */
const lak = (id: string, c: string, od = 26, po = 34, x2 = 0.45, y2 = 1) =>
  prechod(id, svetl(c, od), tmav(c, po), x2, y2);

/** Mäkký vrhnutý tieň — vždy vpravo dole. */
const tien = (id: string) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="#000" stop-opacity=".55"/>`
  + `<stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`;

const podTienom = (id: string, x: number, y: number, rx: number, ry: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`;

/** Zrno omietky, prachu a piliny. */
const krupa = (s: number, n: number, x0: number, x1: number, y0: number, y1: number, kr = 2.4) =>
  Array.from({ length: n }, (_, i) => {
    const a = mix(i, s), b = mix(i, s + 7), c = mix(i, s + 19);
    return `<circle cx="${z(x0 + a * (x1 - x0))}" cy="${z(y0 + b * (y1 - y0))}"`
      + ` r="${z(0.9 + c * kr)}" fill="${TXT}" opacity="${z(0.05 + c * 0.08)}"/>`;
  }).join("");

/** Rebrá na gumenom úchope — krátke priečne valčeky. */
const rebra = (x: number, y: number, w: number, h: number, n: number, krok: number) =>
  Array.from({ length: n }, (_, i) => `<rect x="${z(x)}" y="${z(y + i * krok)}" width="${z(w)}" height="${z(h)}"`
    + ` rx="${z(h / 2)}" fill="#000" opacity=".2"/>`
    + `<rect x="${z(x)}" y="${z(y + i * krok)}" width="${z(w)}" height="${z(h * 0.34)}"`
    + ` rx="${z(h * 0.17)}" fill="#fff" opacity=".16"/>`).join("");

/* ── DIELY ───────────────────────────────────────────────────────────── */

/** Murárska lyžica: oceľový list s maltou, kolienko, objímka, modrá rukoväť. */
function lyzica(p: string, m = 1): string {
  const list = "M4 -62C-66 -56 -142 -24 -174 -2c-7 5 -7 11 0 16c32 22 108 54 178 60c9 1 14 -5 14 -13V-49c0 -8 -5 -14 -14 -13Z";
  return `<g transform="scale(${m})">`
    + podTienom(p + "t", 24, 92, 170, 26)
    /* list zospodu — hrúbka plechu */
    + `<path d="${list}" fill="${svetl(TXT, 22)}" transform="translate(4 9)"/>`
    + `<path d="${list}" fill="url(#${p}kov)"/>`
    /* malta na liste */
    + `<path d="M-20 -26c-42 2 -76 14 -96 24c18 12 56 22 94 26c22 2 36 -8 34 -24c-2 -14 -14 -26 -32 -26Z" fill="url(#${p}malta)"/>`
    + `<path d="M-108 -4c22 -10 50 -18 84 -20" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>`
    + krupa(13, 16, -112, 8, -24, 22, 1.3)
    /* stredové rebro a odlesk po ľavej hornej hrane */
    + `<path d="M8 0h-168" stroke="${svetl(TXT, 30)}" stroke-opacity=".35" stroke-width="3"/>`
    + `<path d="M0 -54c-62 6 -126 34 -158 54" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="7" stroke-linecap="round"/>`
    + `<path d="M4 58c-60 -6 -124 -30 -158 -50" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="6" stroke-linecap="round"/>`
    /* kolienko a objímka */
    + `<path d="M6 -4c30 -4 52 -20 64 -46" fill="none" stroke="${svetl(TXT, 26)}" stroke-width="21" stroke-linecap="round"/>`
    + `<path d="M6 -4c30 -4 52 -20 64 -46" fill="none" stroke="url(#${p}kovz)" stroke-width="16" stroke-linecap="round"/>`
    + `<g transform="translate(78 -62) rotate(-30)">`
    + `<rect x="-14" y="-17" width="30" height="34" rx="7" fill="url(#${p}kovz)"/>`
    + `<rect x="-11" y="-13" width="7" height="26" rx="3.5" fill="#fff" opacity=".45"/></g>`
    /* rukoväť */
    + `<g transform="translate(86 -70) rotate(-30)">`
    + `<path d="M0 -22c34 -6 78 -4 96 6c10 6 10 26 0 32c-18 10 -62 12 -96 6c-10 -2 -10 -42 0 -44Z" fill="url(#${p}modr)"/>`
    + `<path d="M62 -20c22 2 30 8 34 10c10 6 10 26 0 32c-6 4 -16 7 -30 9c14 -8 18 -14 18 -26c0 -12 -6 -20 -22 -25Z" fill="#000" opacity=".22"/>`
    + `<path d="M8 -18c26 -4 60 -3 80 3" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="7" stroke-linecap="round"/>`
    + [0, 1, 2].map((i) => `<rect x="${24 + i * 24}" y="-16" width="9" height="32" rx="4.5" fill="#000" opacity=".16"/>`).join("")
    + `<circle cx="100" cy="0" r="7" fill="${tmav(AKC, 52)}"/></g>`
    + `</g>`;
}

/** Vodováha: žlté telo, frézovaný otvor, libela s bublinou, oceľové čelá. */
function vodovaha(p: string, m = 1): string {
  const libela = (x: number, w: number, h: number) =>
    `<g transform="translate(${x} 0)">`
    + `<rect x="${-w - 8}" y="${-h - 8}" width="${2 * w + 16}" height="${2 * h + 16}" rx="7" fill="${tmav(AKC2, 54)}"/>`
    + `<rect x="${-w}" y="${-h}" width="${2 * w}" height="${2 * h}" rx="5" fill="url(#${p}sklo)"/>`
    + `<rect x="${-w}" y="${-h}" width="${2 * w}" height="${h * 0.5}" rx="4" fill="#fff" opacity=".3"/>`
    + `<ellipse cx="-2" cy="-1" rx="${z(h * 0.7)}" ry="${z(h * 0.58)}" fill="#fff" opacity=".9"/>`
    + `<ellipse cx="${z(-h * 0.26)}" cy="${z(-h * 0.3)}" rx="${z(h * 0.26)}" ry="${z(h * 0.2)}" fill="#fff"/>`
    + [-1, 1].map((s) => `<rect x="${z(s * w * 0.46 - 2)}" y="${-h}" width="3.5" height="${2 * h}" fill="${tmav(TXT, 10)}" opacity=".6"/>`).join("")
    + `</g>`;
  return `<g transform="scale(${m})">`
    /* kontaktny tien sem nepatri: vodovaha sa pouziva otocena a tien by
       sa otocil s nou. Kresli sa na mieste pouzitia, na zem. */
    /* telo */
    + `<rect x="-244" y="-40" width="488" height="80" rx="9" fill="url(#${p}zlt)"/>`
    + `<rect x="-244" y="-40" width="488" height="13" rx="6" fill="#fff" opacity=".4"/>`
    + `<rect x="-244" y="22" width="488" height="18" rx="7" fill="#000" opacity=".22"/>`
    /* frézovaný otvor na ruku */
    + `<rect x="-186" y="-20" width="104" height="40" rx="18" fill="${tmav(AKC2, 62)}"/>`
    + `<rect x="-180" y="-14" width="92" height="12" rx="6" fill="#000" opacity=".3"/>`
    + `<rect x="-180" y="8" width="92" height="7" rx="3.5" fill="#fff" opacity=".22"/>`
    /* oceľové čelá */
    + [-1, 1].map((s) => `<g transform="translate(${s * 226} 0)">`
      + `<rect x="-18" y="-40" width="36" height="80" rx="8" fill="url(#${p}kovz)"/>`
      + `<rect x="-14" y="-34" width="8" height="68" rx="4" fill="#fff" opacity=".4"/></g>`).join("")
    /* ryhy na tele */
    + [-70, 118].map((x) => `<rect x="${x}" y="-32" width="5" height="64" rx="2.5" fill="#000" opacity=".14"/>`).join("")
    + libela(0, 52, 22) + libela(160, 22, 26)
    + `</g>`;
}

/** Zvinovací meter: žlté puzdro, modrá spona, vytiahnutý pás s ryskami. */
function meter(p: string, m = 1): string {
  const puzdro = "M-86 72h172c12 0 20 -8 20 -20v-58c0 -54 -42 -92 -106 -92S-106 -60 -106 -6v58c0 12 8 20 20 20Z";
  /* rysky na páse — len naznačené, žiadne čísla */
  const rysky = Array.from({ length: 16 }, (_, i) => {
    const x = z(-94 - i * 19), h = i % 5 === 0 ? 19 : i % 5 === 2 ? 13 : 8;
    return `<rect x="${x}" y="${z(14 - h)}" width="3.4" height="${h}" rx="1.5" fill="${tmav(TXT, 0)}" opacity=".55"/>`;
  }).join("");
  return `<g transform="scale(${m})">`
    + podTienom(p + "t", 18, 84, 150, 22)
    /* vytiahnutý pás vľavo */
    + `<g transform="translate(-74 30) rotate(-4)">`
    + `<path d="M0 -22h-250c-8 0 -12 4 -12 11v22c0 7 4 11 12 11h250Z" fill="${svetl(TXT, 20)}" transform="translate(3 7)"/>`
    + `<path d="M0 -22h-250c-8 0 -12 4 -12 11v22c0 7 4 11 12 11h250Z" fill="url(#${p}pas)"/>`
    + `<path d="M-6 -16h-244" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>`
    + rysky
    /* háčik na konci */
    + `<g transform="translate(-262 0)"><rect x="-16" y="-26" width="18" height="52" rx="4" fill="url(#${p}kovz)"/>`
    + `<rect x="-13" y="-21" width="5" height="42" rx="2.5" fill="#fff" opacity=".5"/>`
    + `<rect x="-2" y="-9" width="14" height="18" rx="4" fill="${svetl(TXT, 34)}"/></g></g>`
    /* puzdro */
    + `<path d="${puzdro}" fill="${svetl(TXT, 16)}" transform="translate(5 9)"/>`
    + `<path d="${puzdro}" fill="url(#${p}zlt)"/>`
    + `<path d="M46 -100c34 16 60 50 60 94v38c0 12 -8 20 -20 20H38c14 -6 20 -12 20 -24v-38c0 -40 -14 -70 -12 -90Z" fill="#000" opacity=".2"/>`
    /* modré čelo s osou */
    + `<circle cx="-6" cy="-14" r="58" fill="url(#${p}modr)"/>`
    + `<circle cx="-6" cy="-14" r="58" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="5"/>`
    + `<circle cx="-6" cy="-14" r="26" fill="${tmav(AKC, 46)}"/>`
    + `<circle cx="-6" cy="-14" r="11" fill="url(#${p}kovz)"/>`
    + `<path d="M-50 -40a58 58 0 0 1 40 -30" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="8" stroke-linecap="round"/>`
    /* brzda a spona */
    + `<rect x="-34" y="52" width="68" height="22" rx="10" fill="${tmav(AKC, 34)}"/>`
    + `<rect x="-29" y="56" width="58" height="7" rx="3.5" fill="#fff" opacity=".26"/>`
    + `<path d="M96 -36c18 2 26 12 26 28v52c0 10 -14 10 -14 0v-46c0 -10 -5 -16 -14 -18Z" fill="url(#${p}kovz)"/>`
    /* odlesk po ľavej hornej hrane puzdra */
    + `<path d="M-96 -16c2 -44 26 -74 58 -86" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="9" stroke-linecap="round"/>`
    + `</g>`;
}

/** Kladivo: oceľová hlava s pazúrom, oceľová násada, modro-žltý úchop. */
function kladivo(p: string, m = 1): string {
  const hlava = "M22 -36C-16 -40 -48 -16 -62 22c-3 9 5 16 13 11C-30 20 -8 8 22 8Z";
  return `<g transform="scale(${m})">`
    /* násada smeruje dole */
    + `<path d="M30 10h34l6 150c1 10 -2 16 -8 18l-24 4c-7 1 -11 -4 -11 -12Z" fill="url(#${p}kovz)"/>`
    + `<rect x="33" y="20" width="8" height="140" rx="4" fill="#fff" opacity=".4"/>`
    /* gumený úchop */
    + `<path d="M28 158h42l-4 104c-1 14 -8 22 -18 22s-17 -8 -18 -22Z" fill="url(#${p}modr)"/>`
    + `<path d="M54 158h16l-4 104c-1 11 -5 18 -12 21c5 -7 6 -13 6 -21Z" fill="#000" opacity=".24"/>`
    + rebra(30, 176, 38, 10, 5, 19)
    + `<path d="M34 168l-2 96" stroke="#fff" stroke-opacity=".34" stroke-width="7" stroke-linecap="round"/>`
    + `<path d="M26 150h48v14h-48z" fill="url(#${p}zlt)"/>`
    + `<path d="M31 272h36l-1 10c-1 9 -7 14 -17 14s-16 -5 -17 -14Z" fill="${tmav(AKC2, 20)}"/>`
    /* hlava */
    + `<path d="M${-62} -36h178v72h-178Z" fill="none"/>`
    + `<path d="${hlava}" fill="${svetl(TXT, 18)}" transform="translate(4 7)"/>`
    + `<path d="M18 -44h26l10 16h36c14 0 24 10 26 24l4 22c1 10 -6 18 -16 18H52l-8 14H18Z" fill="${svetl(TXT, 18)}" transform="translate(4 7)"/>`
    + `<path d="${hlava}" fill="url(#${p}kov)"/>`
    + `<path d="M18 -44h26l10 16h36c14 0 24 10 26 24l4 22c1 10 -6 18 -16 18H52l-8 14H18Z" fill="url(#${p}kov)"/>`
    /* zárez pazúra */
    + `<path d="M-46 24c14 -18 32 -28 50 -32" fill="none" stroke="${tmav(TXT, 0)}" stroke-opacity=".45" stroke-width="7" stroke-linecap="round"/>`
    /* oko a nábeh */
    + `<rect x="24" y="-26" width="22" height="58" rx="7" fill="#000" opacity=".2"/>`
    + `<path d="M96 -22c8 2 12 8 13 16l3 20c1 7 -3 12 -11 12" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="7" stroke-linecap="round"/>`
    /* odlesk na hornej hrane a tmavá spodná hrana */
    + `<path d="M22 -36c-30 -2 -56 14 -70 42" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="7" stroke-linecap="round"/>`
    + `<path d="M22 -37h32l10 16h36c12 0 20 8 23 20" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="7" stroke-linecap="round"/>`
    + `<path d="M50 42h4l-8 14H22" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="6" stroke-linecap="round"/>`
    + `</g>`;
}

/** Aku vŕtačka: modré telo, oceľové skľučovadlo s vrtákom, batéria, spúšť. */
function vrtacka(p: string, m = 1): string {
  return `<g transform="scale(${m})">`
    + podTienom(p + "t", 30, 214, 150, 24)
    /* vrták */
    + `<g transform="translate(-196 -24)">`
    + `<rect x="-6" y="-9" width="92" height="18" rx="5" fill="url(#${p}kov)"/>`
    + [0, 1, 2, 3, 4].map((i) => `<path d="M${6 + i * 17} -9l12 18" stroke="${svetl(TXT, 16)}" stroke-opacity=".6" stroke-width="4"/>`).join("")
    + `<rect x="-4" y="-7" width="86" height="4" rx="2" fill="#fff" opacity=".5"/>`
    + `<path d="M-6 -9l-16 9l16 9Z" fill="${svetl(TXT, 30)}"/></g>`
    /* skľučovadlo */
    + `<g transform="translate(-118 -24)">`
    + `<path d="M-6 -26l12 -8h62l6 8v52l-6 8h-62l-12 -8Z" fill="url(#${p}kov)"/>`
    + [0, 1, 2].map((i) => `<path d="M${-2 + i * 26} -30v60" stroke="#000" stroke-opacity=".3" stroke-width="4"/>`).join("")
    + `<path d="M-2 -28h66" stroke="#fff" stroke-opacity=".5" stroke-width="6" stroke-linecap="round"/>`
    + `<rect x="60" y="-32" width="18" height="64" rx="6" fill="url(#${p}kovz)"/></g>`
    /* telo */
    + `<path d="M-46 -74h102c30 0 48 18 48 46v56c0 20 -14 34 -36 34H-28c-16 0 -26 -10 -26 -26v-24l-8 -4v-32l8 -4v-26c0 -12 5 -20 8 -20Z" fill="url(#${p}modr)"/>`
    + `<path d="M74 -70c18 8 30 22 30 42v56c0 20 -14 34 -36 34H40c24 -4 36 -16 36 -36v-58c0 -16 -4 -28 -2 -38Z" fill="#000" opacity=".22"/>`
    + `<path d="M-40 -64h94c24 0 40 14 42 36" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width="9" stroke-linecap="round"/>`
    /* chladiace štrbiny a krúžok na nastavenie */
    + [0, 1, 2].map((i) => `<rect x="${44 + i * 20}" y="-46" width="8" height="34" rx="4" fill="#000" opacity=".22"/>`).join("")
    + `<rect x="-60" y="-56" width="20" height="78" rx="9" fill="url(#${p}kovz)"/>`
    + `<rect x="-56" y="-50" width="6" height="66" rx="3" fill="#fff" opacity=".42"/>`
    /* rukoväť a spúšť */
    + `<path d="M-26 44h92l-14 112c-2 16 -14 26 -32 26s-30 -10 -32 -26Z" fill="url(#${p}modr)"/>`
    + `<path d="M44 44h22l-14 112c-2 13 -10 22 -23 25c9 -7 13 -14 15 -25Z" fill="#000" opacity=".24"/>`
    + rebra(-20, 62, 54, 11, 4, 22)
    + `<path d="M-18 56l-8 92" stroke="#fff" stroke-opacity=".34" stroke-width="8" stroke-linecap="round"/>`
    + `<path d="M-30 56h-22c-8 0 -12 6 -12 14v16c0 8 4 14 12 14h18Z" fill="${tmav(AKC, 52)}"/>`
    + `<path d="M-46 62h-6c-6 0 -8 4 -8 10" fill="none" stroke="#fff" stroke-opacity=".26" stroke-width="5" stroke-linecap="round"/>`
    /* batéria */
    + `<path d="M-54 160h116c10 0 16 6 16 16v24c0 10 -6 16 -16 16H-54c-10 0 -16 -6 -16 -16v-24c0 -10 6 -16 16 -16Z" fill="url(#${p}zlt)"/>`
    + `<path d="M-50 168h104" stroke="#fff" stroke-opacity=".45" stroke-width="8" stroke-linecap="round"/>`
    + `<path d="M-54 200h132v6c0 6 -6 10 -16 10H-54c-10 0 -16 -6 -16 -16Z" fill="#000" opacity=".2"/>`
    + [0, 1, 2].map((i) => `<rect x="${-30 + i * 28}" y="182" width="18" height="8" rx="4" fill="#000" opacity=".2"/>`).join("")
    + `</g>`;
}

/** Maliarsky valček: vlasová vrstva, oceľová vidlica, modrá rukoväť. */
function valcek(p: string, m = 1): string {
  return `<g transform="scale(${m})">`
    /* valec */
    + `<rect x="-128" y="-36" width="252" height="72" rx="34" fill="url(#${p}val)"/>`
    + `<rect x="-128" y="-36" width="252" height="20" rx="10" fill="#fff" opacity=".34"/>`
    + `<rect x="-128" y="16" width="252" height="20" rx="10" fill="#000" opacity=".2"/>`
    /* vlas — krátke čiarky po obvode */
    + Array.from({ length: 30 }, (_, i) => {
      const x = z(-118 + i * 8.2), h = z(5 + mix(i, 5) * 8);
      return `<path d="M${x} ${-36 + h * 0.4}v${-h}" stroke="${svetl(TXT, 52)}" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>`
        + `<path d="M${z(x + 4)} ${36 - h * 0.4}v${h}" stroke="${svetl(TXT, 24)}" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>`;
    }).join("")
    /* čelo valca a farba na ňom */
    + `<ellipse cx="124" cy="0" rx="20" ry="36" fill="url(#${p}val2)"/>`
    + `<ellipse cx="124" cy="0" rx="11" ry="20" fill="${tmav(TXT, 0)}" opacity=".22"/>`
    + `<ellipse cx="-128" cy="0" rx="18" ry="36" fill="${svetl(TXT, 72)}"/>`
    + `<path d="M-120 -26c-6 16 -6 36 0 52" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="6" stroke-linecap="round"/>`
    /* vidlica */
    + `<path d="M124 0h46c10 0 16 6 16 16v62" fill="none" stroke="${svetl(TXT, 20)}" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="M124 0h46c10 0 16 6 16 16v62" fill="none" stroke="url(#${p}kovz)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="M130 -5h40c6 0 10 4 10 10" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4.5" stroke-linecap="round"/>`
    /* rukoväť */
    + `<path d="M164 72h44l-4 116c-1 14 -7 22 -18 22s-17 -8 -18 -22Z" fill="url(#${p}modr)"/>`
    + `<path d="M192 72h16l-4 116c-1 11 -5 18 -12 21c5 -8 6 -14 6 -21Z" fill="#000" opacity=".24"/>`
    + rebra(166, 92, 40, 10, 4, 21)
    + `<path d="M170 82l-2 102" stroke="#fff" stroke-opacity=".34" stroke-width="7" stroke-linecap="round"/>`
    + `<path d="M167 196h38l-1 8c-1 9 -7 14 -18 14s-17 -5 -18 -14Z" fill="${tmav(AKC2, 18)}"/>`
    + `</g>`;
}

/** Vedro s farbou. `faza`: 0 celé, 1 bez predného okraja, 2 len predný okraj. */
function vedro(p: string, faza = 0): string {
  const lip = `<path d="M-124 -118c0 -17 56 -26 124 -26s124 9 124 26c0 17 -56 26 -124 26s-124 -9 -124 -26Z" fill="url(#${p}kovz)"/>`
    + `<path d="M-124 -118c0 17 56 26 124 26s124 -9 124 -26v16c0 17 -56 26 -124 26s-124 -9 -124 -26Z" fill="#000" opacity=".2"/>`
    + `<path d="M-116 -126c14 -8 54 -14 96 -14" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="7" stroke-linecap="round"/>`;
  if (faza === 2) return lip;
  return `<g>`
    + podTienom(p + "t", 26, 134, 148, 26)
    /* ucho */
    + `<path d="M-120 -130C-112 -236 112 -236 120 -130" fill="none" stroke="${svetl(TXT, 16)}" stroke-width="13" stroke-linecap="round"/>`
    + `<path d="M-120 -130C-112 -236 112 -236 120 -130" fill="none" stroke="url(#${p}kov)" stroke-width="9" stroke-linecap="round"/>`
    + `<path d="M-114 -154c14 -44 56 -62 96 -62" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>`
    /* telo */
    + `<path d="M-124 -118h248l-22 228c-2 18 -44 28 -102 28s-100 -10 -102 -28Z" fill="url(#${p}vedro)"/>`
    + `<path d="M66 -118h58l-22 228c-2 13 -24 22 -58 26c20 -8 28 -16 30 -26Z" fill="#000" opacity=".2"/>`
    /* farba vnútri */
    + `<ellipse cx="0" cy="-118" rx="124" ry="26" fill="${tmav(AKC, 42)}"/>`
    + `<ellipse cx="0" cy="-114" rx="112" ry="22" fill="url(#${p}farba)"/>`
    + `<ellipse cx="-38" cy="-120" rx="34" ry="8" fill="#fff" opacity=".28"/>`
    /* stekajúca farba po stene */
    + `<path d="M64 -96c-4 28 2 44 0 66c-1 9 -12 9 -13 0c-2 -22 5 -38 5 -66Z" fill="url(#${p}farba)" opacity=".92"/>`
    + `<path d="M60 -92c-2 24 2 40 1 58" stroke="#fff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>`
    /* obruče a štítok */
    + `<path d="M-120 -66h240" stroke="#000" stroke-opacity=".12" stroke-width="5"/>`
    + `<path d="M-112 84h224" stroke="#000" stroke-opacity=".12" stroke-width="5"/>`
    + `<rect x="-78" y="-40" width="156" height="92" rx="10" fill="#fff" opacity=".82"/>`
    + `<rect x="-62" y="-24" width="92" height="13" rx="6.5" fill="${AKC}" opacity=".8"/>`
    + `<rect x="-62" y="2" width="124" height="9" rx="4.5" fill="${TXT}" opacity=".3"/>`
    + `<rect x="-62" y="20" width="84" height="9" rx="4.5" fill="${TXT}" opacity=".22"/>`
    + `<circle cx="48" cy="34" r="12" fill="${AKC2}" opacity=".85"/>`
    /* odlesk po ľavom boku */
    + `<path d="M-108 -96c0 72 6 140 12 186" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="10" stroke-linecap="round"/>`
    + (faza === 0 ? lip : "")
    + `</g>`;
}

/** Vedro s valčekom opretým o okraj — hlavný predmet úvodnej scény. */
const vedroSValcekom = (p: string) => `<g>`
  + vedro(p, 1)
  + `<g transform="translate(-18 -186) rotate(-54) scale(.62)">${valcek(p)}</g>`
  + vedro(p, 2)
  + `</g>`;

/** Skrutka z boku: zapustená hlava, závit, hrot. */
const skrutka = (p: string, x: number, y: number, r: number, m = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${m})">`
  + `<ellipse cx="4" cy="46" rx="30" ry="7" fill="#000" opacity=".2"/>`
  + `<path d="M-26 -42h52l-13 20h-26Z" fill="url(#${p}kov)"/>`
  + `<path d="M-9 -22h18l-3 58l-6 14l-6 -14Z" fill="url(#${p}kovz)"/>`
  + [0, 1, 2, 3].map((i) => `<path d="M-9 ${-14 + i * 15}l17 7" stroke="#000" stroke-opacity=".3" stroke-width="3.4"/>`).join("")
  + `<path d="M-22 -38h44" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>`
  + `<path d="M-6 -36h12" stroke="#000" stroke-opacity=".4" stroke-width="5" stroke-linecap="round"/>`
  + `</g>`;

/** Tehla z boku. */
const tehla = (p: string, x: number, y: number, w: number, h: number) =>
  `<g transform="translate(${x} ${y})">`
  + `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="4" fill="url(#${p}tehla)"/>`
  + `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="6" rx="3" fill="#fff" opacity=".24"/>`
  + `<rect x="${-w / 2}" y="${h / 2 - 8}" width="${w}" height="8" rx="3" fill="#000" opacity=".2"/>`
  + krupa(Math.round(w), 10, -w / 2 + 8, w / 2 - 8, -h / 2 + 8, h / 2 - 8, 1.1)
  + `</g>`;

/* ── DEFINÍCIE ───────────────────────────────────────────────────────── */

const defs = (p: string) => `<defs>`
  + kov(p + "kov") + kov(p + "kovz", true)
  + lak(p + "modr", AKC, 24, 30)
  + lak(p + "zlt", AKC2, 26, 26)
  + lak(p + "vedro", AKC, 16, 44, 0.5, 1)
  + prechod(p + "farba", svetl(AKC, 34), tmav(AKC, 16), 0.5, 1)
  + prechod(p + "malta", svetl(TXT, 86), svetl(TXT, 62), 0.4, 1)
  + prechod(p + "val", svetl(TXT, 92), svetl(TXT, 64), 0.25, 1)
  + prechod(p + "val2", svetl(TXT, 74), svetl(TXT, 46), 0.4, 1)
  + prechod(p + "pas", svetl(AKC2, 56), svetl(AKC2, 22), 0.2, 1)
  + prechod(p + "sklo", zmes(AKC, BG, 46), zmes(AKC, BG, 72), 0.3, 1)
  + prechod(p + "tehla", zmes(AKC2, TXT, 72), zmes(AKC2, TXT, 46), 0.35, 1)
  + prechod(p + "doska", zmes(AKC2, PLO, 26), zmes(AKC2, TXT, 76), 0.2, 1)
  + prechod(p + "pod", svetl(PLO, 10), tmav(PLO, 18))
  + tien(p + "t")
  + `</defs>`;

/* ── ÚVODNÁ SCÉNA ─────────────────────────────────────────────────────
   Text webu sedí v strede, preto je stredový pruh (x 340–1100) pokojný:
   vodováha, kladivo a vŕtačka sú vľavo, vedro s valčekom vpravo, meter
   a skrutky v popredí pri krajoch. Na mobile (390 × 680) sa scéna oreže
   VODOROVNE — vidno len pruh okolo x = 720 — preto sa tam vedro s
   valčekom presunie do stredu a všetko ostatné zmizne. */
export function hero(seed: number): string {
  const p = `n${seed}h`;
  return `<svg viewBox="0 0 1440 780" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`
    + `<style>`
    + `#${p} .sirok{transform:translate(1222px,560px) scale(.82)}`
    + `#${p} .uzke{display:none}`
    + `@media (max-width:760px){`
    + `#${p} .sirok{transform:translate(716px,596px) scale(.96)}`
    + `#${p} .lenSirok{display:none}`
    + `#${p} .uzke{display:block}}`
    + `</style>`
    + `<g id="${p}">`
    + defs(p)
    + `<defs><radialGradient id="${p}svetlo" cx=".18" cy=".04" r=".92">`
    + `<stop offset="0" stop-color="#fff" stop-opacity=".9"/>`
    + `<stop offset=".5" stop-color="#fff" stop-opacity=".3"/>`
    + `<stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`
    + prechod(p + "stol", zmes(AKC2, PLO, 22), zmes(AKC2, TXT, 64), 0.15, 1)
    + `<linearGradient id="${p}stena" x1="0" y1="0" x2=".3" y2="1">`
    + `<stop offset="0" stop-color="${svetl(BG, 0)}"/>`
    + `<stop offset="1" stop-color="${zmes(TXT, BG, 7)}"/></linearGradient></defs>`
    /* stena */
    + `<rect width="1440" height="780" fill="url(#${p}stena)"/>`
    + `<rect width="1440" height="780" fill="url(#${p}svetlo)" opacity=".5"/>`
    /* dierovaná doska na náradie vpravo hore */
    + `<g class="lenSirok" opacity=".55">`
    + `<rect x="1106" y="96" width="312" height="300" rx="10" fill="${TXT}" opacity=".05"/>`
    + Array.from({ length: 7 }, (_, i) => Array.from({ length: 6 }, (_, j) =>
      `<circle cx="${1142 + i * 40}" cy="${132 + j * 40}" r="3.6" fill="${TXT}" opacity=".22"/>`).join("")).join("")
    + `</g>`
    /* latkové obloženie steny vľavo */
    + `<g class="lenSirok">`
    + [60, 150, 240, 330].map((x) => `<rect x="${x}" y="0" width="54" height="470" rx="4" fill="${TXT}" opacity=".035"/>`).join("")
    + `</g>`
    /* zavesená murárska lyžica na doske */
    + `<g class="lenSirok" transform="translate(1268 268) rotate(96) scale(.46)">${lyzica(p)}</g>`
    /* pracovný stôl */
    + `<path d="M0 556h1440v24H0Z" fill="${zmes(AKC2, PLO, 34)}"/>`
    + `<path d="M0 556h1440v7H0Z" fill="#fff" opacity=".5"/>`
    + `<path d="M0 580h1440v200H0Z" fill="url(#${p}stol)"/>`
    + `<path d="M0 580h1440v6H0Z" fill="#000" opacity=".18"/>`
    /* škáry dosiek — zbiehajú sa dozadu */
    + [120, 470, 980, 1330].map((x) => `<path d="M${x} 586L${z(720 + (x - 720) * 2.4)} 780" stroke="#000" stroke-opacity=".1" stroke-width="2.5"/>`).join("")
    + [640, 710].map((y, i) => `<path d="M0 ${y}h1440" stroke="#000" stroke-opacity="${z(0.055 - i * 0.02)}" stroke-width="2"/>`).join("")
    + krupa(3, 46, 20, 1420, 592, 772, 2.2)
    /* VĽAVO: vodováha opretá o stenu, kladivo a vŕtačka na stole */
    + `<g class="lenSirok">`
    + podTienom(p + "t", 132, 560, 74, 15)
    + `<g transform="translate(170 334) rotate(-76) scale(.86)">${vodovaha(p)}</g>`
    + podTienom(p + "t", 352, 502, 88, 14)
    + `<g transform="translate(330 552) rotate(-104) scale(.56)">${kladivo(p)}</g>`
    + `<g transform="translate(118 560) scale(.52)">${vrtacka(p)}</g>`
    + `</g>`
    /* VPRAVO: vedro s valčekom (na mobile v strede) */
    + `<g class="sirok">${vedroSValcekom(p)}</g>`
    /* POPREDIE pri krajoch: meter a skrutky */
    + `<g class="lenSirok">`
    + `<g transform="translate(276 672) rotate(-5) scale(.78)">${meter(p)}</g>`
    + skrutka(p, 404, 742, 74, 0.8) + skrutka(p, 452, 760, 102, 0.68)
    + podTienom(p + "t", 1086, 752, 78, 14)
    + `<g transform="translate(1092 724) rotate(8) scale(.44)">${kladivo(p)}</g>`
    + skrutka(p, 1010, 742, -66, 0.74)
    + `</g>`
    /* mobil: skrutky a meter pri vedre, nech stredový výrez nie je holý */
    + `<g class="uzke">`
    + `<g transform="translate(566 710) rotate(-6) scale(.52)">${meter(p)}</g>`
    + skrutka(p, 880, 706, 70, 0.6) + skrutka(p, 906, 744, 100, 0.52)
    + `</g>`
    + `</g></svg>`;
}

/** Rám pre kresbu do galérie: podklad, svetlo zľava zhora, telo kresby. */
const ram = (p: string, podklad: string, telo: string) =>
  `<svg viewBox="0 0 400 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`
  + defs(p)
  + `<defs><radialGradient id="${p}sv" cx=".28" cy=".16" r=".88">`
  + `<stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`
  + `<rect width="400" height="480" fill="${podklad}"/><rect width="400" height="480" fill="url(#${p}sv)" opacity=".55"/>`
  + telo + `</svg>`;

/* ── GALÉRIA: šesť rôznych kresieb ───────────────────────────────────── */
export const galeria: ((seed: number) => string)[] = [
  /* 1 — murárska lyžica s maltou */
  (s) => { const p = `n${s}g1`; return ram(p, PLO, ``
    + `<g transform="translate(206 254) rotate(-9) scale(.92)">${lyzica(p)}</g>`
    + krupa(21, 14, 90, 310, 340, 390, 1.5)); },

  /* 2 — vodováha s bublinou */
  (s) => { const p = `n${s}g2`; return ram(p, `var(--ton1)`, ``
    + podTienom(p + "t", 206, 316, 156, 18)
    + `<g transform="translate(200 252) rotate(-14) scale(.74)">${vodovaha(p)}</g>`
    + skrutka(p, 292, 386, 72, 0.66) + skrutka(p, 120, 398, -58, 0.56)); },

  /* 3 — zvinovací meter */
  (s) => { const p = `n${s}g3`; return ram(p, PLO, ``
    + `<g transform="translate(248 250) scale(.9)">${meter(p)}</g>`); },

  /* 4 — kladivo a skrutky */
  (s) => { const p = `n${s}g4`; return ram(p, `var(--ton2)`, ``
    + podTienom(p + "t", 212, 386, 128, 24)
    + podTienom(p + "t", 248, 362, 66, 14)
    + `<g transform="translate(236 124) rotate(9) scale(.78)">${kladivo(p)}</g>`
    + skrutka(p, 122, 392, -12, 0.78) + skrutka(p, 86, 352, 64, 0.6)); },

  /* 5 — aku vŕtačka */
  (s) => { const p = `n${s}g5`; return ram(p, PLO, ``
    + `<g transform="translate(228 192) scale(.82)">${vrtacka(p)}</g>`); },

  /* 6 — vedro s farbou a valček */
  (s) => { const p = `n${s}g6`; return ram(p, `var(--ton1)`, ``
    + `<g transform="translate(196 324) scale(.8)">${vedroSValcekom(p)}</g>`); },
];

/* ── O NÁS: stoh tehál s maltou a lyžicou ────────────────────────────── */
export function onas(seed: number): string {
  const p = `n${seed}o`;
  const malta = (y: number, w: number) => `<rect x="${z(200 - w / 2)}" y="${y}" width="${w}" height="11" rx="4"`
    + ` fill="url(#${p}malta)"/><rect x="${z(200 - w / 2)}" y="${y}" width="${w}" height="4" rx="2" fill="#fff" opacity=".3"/>`;
  return ram(p, `var(--ton2)`, ``
    + podTienom(p + "t", 212, 420, 158, 26)
    /* stoh tehál */
    + tehla(p, 200, 396, 248, 54) + malta(361, 248)
    + tehla(p, 182, 334, 248, 54) + malta(299, 248)
    + tehla(p, 206, 272, 212, 54)
    /* malta a lyžica navrchu */
    + `<g transform="translate(196 206) rotate(-13) scale(.56)">${lyzica(p)}</g>`
    + krupa(31, 18, 80, 320, 410, 446, 1.4));
}
