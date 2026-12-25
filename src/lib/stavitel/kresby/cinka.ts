/* ── FITNESS (motív „cinka") ─────────────────────────────────────────
   Pozri PRAVIDLA.md. Svetlo zľava zhora, tieň vpravo dole, farby len
   z palety webu. Každé id je odvodené od `p`, aby sa dve kresby na
   jednej stránke navzájom nepokazili.

   Téma `zelezo` má čierne pozadie a biely akcent. Kov preto staviame
   z TMAVŠÍCH odtieňov akcentu (`tmav`) a tvar držia ostré odlesky na
   ľavej hornej hrane — nie plné biele plochy.
   ─────────────────────────────────────────────────────────────────── */

/* Odtiene palety. Miešame cez color-mix, aby kresba šla za farbou webu. */
const svetl = (c: string, n: number) => `color-mix(in srgb, #fff ${n}%, ${c})`;
const tmav = (c: string, n: number) => `color-mix(in srgb, #000 ${n}%, ${c})`;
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

/** Brúsený valec: tmavá hrana, ostrý odlesk, telo, tmavé dno, odraz. */
const valec = (id: string, c: string, zvisly = false) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${zvisly ? 1 : 0}" y2="${zvisly ? 0 : 1}">`
  + `<stop offset="0" stop-color="${tmav(c, 64)}"/>`
  + `<stop offset=".12" stop-color="${tmav(c, 4)}"/>`
  + `<stop offset=".3" stop-color="${tmav(c, 34)}"/>`
  + `<stop offset=".66" stop-color="${tmav(c, 80)}"/>`
  + `<stop offset=".87" stop-color="${tmav(c, 90)}"/>`
  + `<stop offset="1" stop-color="${tmav(c, 62)}"/></linearGradient>`;

/** Guľatý kov: svetlo zľava zhora, okraj do tmy. */
const gula = (id: string, c: string, od: number, po: number) =>
  `<radialGradient id="${id}" cx=".32" cy=".24" r=".94">`
  + `<stop offset="0" stop-color="${tmav(c, od)}"/>`
  + `<stop offset=".5" stop-color="${tmav(c, (od + po) / 2)}"/>`
  + `<stop offset="1" stop-color="${tmav(c, po)}"/></radialGradient>`;

/** Mäkký vrhnutý tieň — vždy vpravo dole. */
const tien = (id: string) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="#000" stop-opacity=".55"/>`
  + `<stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`;

const podTienom = (id: string, x: number, y: number, rx: number, ry: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`;

/** Odlesk po ľavej hornej hrane kruhu. */
const obluk = (R: number, o = 0.45, w = 0.05, a1 = 190, a2 = 292) => {
  const t = (a: number) => `${z(Math.cos(a * Math.PI / 180) * R)} ${z(Math.sin(a * Math.PI / 180) * R)}`;
  return `<path d="M${t(a1)}A${R} ${R} 0 0 1 ${t(a2)}" fill="none" stroke="#fff"`
    + ` stroke-opacity="${o}" stroke-width="${z(R * w)}" stroke-linecap="round"/>`;
};

/** Zrno gumenej podlahy a prach z magnézia. */
const krupa = (s: number, n: number, x0: number, x1: number, y0: number, y1: number, kr = 2.4) =>
  Array.from({ length: n }, (_, i) => {
    const a = mix(i, s), b = mix(i, s + 7), c = mix(i, s + 19);
    return `<circle cx="${z(x0 + a * (x1 - x0))}" cy="${z(y0 + b * (y1 - y0))}"`
      + ` r="${z(0.9 + c * kr)}" fill="#fff" opacity="${z(0.04 + c * 0.07)}"/>`;
  }).join("");

/** Ryhovanie (knurling) na úchope: krátke zvislé vrypy. */
const ryhy = (x0: number, x1: number, h: number, krok = 9) =>
  Array.from({ length: Math.max(2, Math.round((x1 - x0) / krok)) }, (_, i) => {
    const x = z(x0 + i * krok);
    return `<path d="M${x} ${z(-h)}V${z(h)}" stroke="${tmav(AKC, 86)}" stroke-opacity=".3" stroke-width="2"/>`
      + `<path d="M${z(x + 2.6)} ${z(-h)}V${z(h)}" stroke="#fff" stroke-opacity=".1" stroke-width="1.6"/>`;
  }).join("");

/* ── DIELY ───────────────────────────────────────────────────────────── */

/** Predloha kotúča (polomer 100). Na stránke ju už len kopírujeme cez
    `<use>`, aby sa dlhé zápisy farieb neopakovali pri každom kotúči. */
const kotucDef = (p: string) => {
  const q = (v: number) => z(100 * v);
  return `<g id="${p}K">`
    /* hrúbka kotúča — odsadená kópia dole vpravo */
    + `<circle cx="${q(0.09)}" cy="${q(0.08)}" r="100" fill="${tmav(AKC, 90)}"/>`
    /* čelo */
    + `<circle r="100" fill="url(#${p}kot)"/>`
    /* vrúbkovaný obvod */
    + `<circle r="${q(0.9)}" fill="none" stroke="${tmav(AKC, 84)}" stroke-width="${q(0.045)}" stroke-opacity=".9"/>`
    /* vnútorné zapustené pole */
    + `<circle r="${q(0.74)}" fill="url(#${p}kot2)"/>`
    + `<circle r="${q(0.74)}" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="${q(0.03)}"/>`
    /* vybrania na prsty */
    + [0, 72, 144, 216, 288].map((a) => `<g transform="rotate(${a})">`
      + `<rect x="${q(-0.09)}" y="${q(-0.62)}" width="${q(0.18)}" height="${q(0.26)}" rx="${q(0.09)}" fill="url(#${p}diera)"/>`
      + `<rect x="${q(-0.09)}" y="${q(-0.62)}" width="${q(0.18)}" height="${q(0.07)}" rx="${q(0.035)}" fill="#fff" opacity=".14"/></g>`).join("")
    /* náboj a otvor na os */
    + `<circle r="${q(0.31)}" fill="url(#${p}nab)"/>`
    + `<circle r="${q(0.31)}" fill="none" stroke="${tmav(AKC, 88)}" stroke-width="${q(0.035)}"/>`
    + `<circle r="${q(0.13)}" fill="url(#${p}diera)"/>`
    /* odlesky na ľavej hornej hrane */
    + obluk(q(0.95), 0.5, 0.05)
    + obluk(q(0.62), 0.2, 0.06, 198, 268)
    + `</g>`;
};

/** Kotúč z boku — kópia predlohy v danom mieste a veľkosti. */
const kotuc = (p: string, x: number, y: number, r: number) =>
  `<use href="#${p}K" transform="translate(${x} ${y}) scale(${z(r / 100)})"/>`;

/** Čap stojana — koniec, ktorý kotúču prečnieva cez otvor. */
const capik = (p: string, x: number, y: number, r: number) =>
  `<g transform="translate(${x} ${y})"><circle r="${r}" fill="url(#${p}nab)"/>`
  + `<circle r="${r}" fill="none" stroke="${tmav(AKC, 86)}" stroke-width="${z(r * 0.18)}"/>`
  + obluk(z(r * 0.7), 0.45, 0.14) + `</g>`;

/** Os činky: rukávy, ryhovaný stred, objímky. `pol` je polovica dĺžky. */
function osCinky(p: string, pol: number, hr: number): string {
  const ruk = z(pol * 0.54), h2 = z(hr * 1.9);
  const rukav = (x: number, w: number) =>
    `<rect x="${x}" y="${z(-h2 / 2)}" width="${w}" height="${h2}" rx="${z(h2 * 0.3)}" fill="url(#${p}val)"/>`
    + `<rect x="${z(x + 3)}" y="${z(-h2 * 0.36)}" width="${z(w - 6)}" height="${z(h2 * 0.16)}" rx="${z(h2 * 0.08)}" fill="#fff" opacity=".34"/>`;
  return `<g>`
    + rukav(-pol, z(pol - ruk)) + rukav(ruk, z(pol - ruk))
    + `<rect x="${-ruk}" y="${z(-hr / 2)}" width="${z(ruk * 2)}" height="${hr}" rx="${z(hr * 0.4)}" fill="url(#${p}val)"/>`
    /* ryhovanie len v dvoch úchopových pásoch */
    + ryhy(z(-ruk * 0.86), z(-ruk * 0.3), z(hr * 0.3), 10)
    + ryhy(z(ruk * 0.3), z(ruk * 0.86), z(hr * 0.3), 10)
    + `<rect x="${z(-ruk * 0.97)}" y="${z(-hr * 0.36)}" width="${z(ruk * 1.94)}" height="${z(hr * 0.17)}" rx="${z(hr * 0.09)}" fill="#fff" opacity=".3"/>`
    /* objímky na prechode osi a rukáva */
    + [-1, 1].map((s) => `<g transform="translate(${z(s * ruk)} 0)">`
      + `<rect x="-6" y="${z(-h2 * 0.6)}" width="12" height="${z(h2 * 1.2)}" rx="4" fill="url(#${p}val)"/>`
      + `<rect x="-4" y="${z(-h2 * 0.44)}" width="3" height="${z(h2 * 0.88)}" rx="1.5" fill="#fff" opacity=".3"/></g>`).join("")
    + `</g>`;
}

/** Jednoručka: šesťhranné hlavy s ostrými hranami a ryhovaný úchop. */
function jednorucka(p: string, m = 1): string {
  const sest = (cx: number, w: number, h: number) =>
    `M${z(cx - w)} 0L${z(cx - w / 2)} ${-h}H${z(cx + w / 2)}L${z(cx + w)} 0L${z(cx + w / 2)} ${h}H${z(cx - w / 2)}Z`;
  const hlava = (cx: number) => {
    const w = 46, h = 40;
    return `<path d="${sest(cx + 5, w, h)}" fill="${tmav(AKC, 86)}" transform="translate(0 5)"/>`
      + `<path d="${sest(cx, w, h)}" fill="url(#${p}sest)"/>`
      /* zapustené čelo */
      + `<path d="${sest(cx, z(w * 0.64), z(h * 0.64))}" fill="url(#${p}sest2)"/>`
      + `<path d="${sest(cx, z(w * 0.64), z(h * 0.64))}" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="2.5"/>`
      + `<path d="${sest(cx, z(w * 0.3), z(h * 0.3))}" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width="2"/>`
      /* ostré hrany vľavo hore, tmavé vpravo dole */
      + `<path d="M${z(cx - w + 4)} -3L${z(cx - w / 2 + 3)} ${-h + 4}H${z(cx + w / 2 - 3)}" fill="none"`
      + ` stroke="#fff" stroke-opacity=".45" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<path d="M${z(cx + w - 4)} 3L${z(cx + w / 2 - 3)} ${h - 4}H${z(cx - w / 2 + 3)}" fill="none"`
      + ` stroke="#000" stroke-opacity=".4" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`
      /* plochá spodná hrana na zemi */
      + `<path d="M${z(cx - w / 2 + 4)} ${h - 1}h${w - 8}" stroke="#000" stroke-opacity=".45" stroke-width="5" stroke-linecap="round"/>`;
  };
  return `<g transform="scale(${m})">`
    + podTienom(p + "t", 16, 54, 152, 20)
    + `<rect x="-66" y="-12" width="132" height="24" rx="11" fill="url(#${p}val)"/>`
    + ryhy(-54, 54, 7.5, 10)
    + `<rect x="-63" y="-8" width="126" height="4.5" rx="2.2" fill="#fff" opacity=".34"/>`
    + [-1, 1].map((s2) => `<rect x="${s2 * 66 - (s2 > 0 ? 0 : 12)}" y="-18" width="12" height="36" rx="5" fill="url(#${p}val)"/>`
      + `<rect x="${s2 * 66 - (s2 > 0 ? -2 : 10)}" y="-13" width="4" height="26" rx="2" fill="#fff" opacity=".3"/>`).join("")
    + hlava(-74) + hlava(74)
    + `</g>`;
}

/** Kettlebell: guľaté liate telo s plochým dnom a rozkročenou rúčkou. */
function kettlebell(p: string, m = 1): string {
  const telo = "M0 -74C-50 -74 -88 -30 -88 20C-88 70 -56 110 -28 110H28C56 110 88 70 88 20C88 -30 50 -74 0 -74Z";
  const ruka = "M-45 -44L-29 -108Q0 -126 29 -108L45 -44";
  return `<g transform="scale(${m})">`
    + podTienom(p + "t", 20, 116, 114, 22)
    /* telo */
    + `<path d="${telo}" fill="url(#${p}zvon)"/>`
    /* tmavá pravá strana */
    + `<path d="M34 -70c32 16 54 50 54 90c0 38 -26 76 -56 90h-20c38 -20 58 -52 58 -92c0 -36 -14 -68 -36 -88z" fill="#000" opacity=".34"/>`
    /* odlesk na ľavom boku a odraz od zeme */
    + `<path d="M-62 -22c-14 20 -20 46 -18 72" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="9" stroke-linecap="round"/>`
    + `<ellipse cx="-40" cy="-36" rx="20" ry="8" fill="#fff" opacity=".18" transform="rotate(-42 -40 -36)"/>`
    + `<path d="M-64 84c26 22 102 22 128 0" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="9" stroke-linecap="round"/>`
    /* liatinové zrno */
    + krupa(77, 18, -62, 58, -30, 80, 1.2)
    /* pätka a ploché dno */
    + `<path d="M-56 94C-34 104 34 104 56 94" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="4"/>`
    /* obrysové svetlo po pravej hrane, nech telo nesplynie s čiernou */
    + `<path d="M86 10c3 34 -6 62 -26 80" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="3.5" stroke-linecap="round"/>`
    /* rúčka — vyrastá z tela, tmavý spoj na oboch nohách */
    + `<ellipse cx="-45" cy="-42" rx="22" ry="12" fill="#000" opacity=".18" transform="rotate(-14 -45 -42)"/>`
    + `<ellipse cx="45" cy="-42" rx="22" ry="12" fill="#000" opacity=".18" transform="rotate(14 45 -42)"/>`
    + `<path d="${ruka}" fill="none" stroke="${tmav(AKC, 86)}" stroke-width="31" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${ruka}" fill="none" stroke="url(#${p}ruc)" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="M-40 -58L-27 -102Q-8 -114 6 -114" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="7" stroke-linecap="round"/>`
    + `<path d="M31 -104q10 8 12 24" fill="none" stroke="#000" stroke-opacity=".34" stroke-width="8" stroke-linecap="round"/>`
    + `</g>`;
}

/** Fľaša na vodu: oceľové telo, gumený úchop, vrúbkovaný vrchnák s pútkom. */
function flasa(p: string, m = 1): string {
  return `<g transform="scale(${m})">`
    + podTienom(p + "t", 16, 110, 68, 16)
    /* telo */
    + `<path d="M-44 -94c0 -12 8 -18 18 -18h52c10 0 18 6 18 18l3 162c1 20 -16 30 -47 30s-48 -10 -47 -30z" fill="url(#${p}fla)"/>`
    /* tmavá pravá strana a svetlá ľavá hrana */
    + `<path d="M28 -112h8c10 0 18 6 18 18l3 162c1 16 -12 26 -36 29c16 -7 21 -16 20 -29z" fill="#000" opacity=".34"/>`
    + `<path d="M-36 -84c-3 60 -2 116 2 150" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="9" stroke-linecap="round"/>`
    + `<path d="M46 -70c3 54 4 102 2 132" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="3.5" stroke-linecap="round"/>`
    /* gumený úchop s rebrami */
    + `<path d="M-45 -18h90l1 46h-92z" fill="${tmav(TXT, 82)}"/>`
    + Array.from({ length: 9 }, (_, i) => `<rect x="${-40 + i * 10}" y="-16" width="4" height="42" rx="2" fill="#fff" opacity=".07"/>`).join("")
    + `<path d="M-45 -18h90l.3 6h-90.6z" fill="#fff" opacity=".2"/>`
    + `<path d="M30 -18h15l1 46h-16z" fill="#000" opacity=".3"/>`
    /* závit a vrchnák */
    + `<rect x="-29" y="-124" width="58" height="24" rx="7" fill="${tmav(AKC, 82)}"/>`
    + `<rect x="-35" y="-152" width="70" height="32" rx="11" fill="url(#${p}vrch)"/>`
    + Array.from({ length: 7 }, (_, i) => `<rect x="${-30 + i * 9}" y="-149" width="4" height="26" rx="2" fill="#000" opacity=".22"/>`).join("")
    + `<rect x="-31" y="-148" width="20" height="7" rx="3.5" fill="#fff" opacity=".42"/>`
    /* pútko na nosenie */
    + `<path d="M-33 -144c-18 -2 -26 8 -26 16s8 16 18 16" fill="none" stroke="${tmav(AKC2, 50)}" stroke-width="9" stroke-linecap="round"/>`
    + `<path d="M-35 -142c-14 0 -21 7 -21 14" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="3.5" stroke-linecap="round"/>`
    + `</g>`;
}

/** Uterák: stoh zloženého froté — oblé prehyby vľavo, vrchná plocha a cíp. */
function uterak(p: string, m = 1): string {
  const ohyb = "a12 12 0 0 1 0 -24";
  return `<g transform="scale(${m})">`
    + podTienom(p + "t", 20, 62, 128, 18)
    /* čelo stohu — štyri prehyby na ľavej hrane */
    + `<path d="M-90 -40H92V56H-90${ohyb}${ohyb}${ohyb}${ohyb}z" fill="url(#${p}latka)"/>`
    /* škáry medzi vrstvami */
    + [-16, 8, 32].map((y) => `<path d="M-90 ${y}H92" stroke="#000" stroke-opacity=".34" stroke-width="2.5"/>`
      + `<path d="M-88 ${y + 3}H90" stroke="#fff" stroke-opacity=".1" stroke-width="2"/>`).join("")
    /* svetlo na prehyboch vľavo */
    + [-28, -4, 20, 44].map((y) => `<path d="M-99 ${y - 7}a12 12 0 0 1 0 14" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="3"/>`).join("")
    /* tmavnúci pravý koniec a tieň pod stohom */
    + `<path d="M44 -40H92V56H44z" fill="url(#${p}koniec)"/>`
    + `<path d="M-84 54H92" stroke="#000" stroke-opacity=".38" stroke-width="4"/>`
    /* vrchná plocha */
    + `<path d="M-90 -40H92L104 -60H-78Z" fill="url(#${p}latka2)"/>`
    + `<path d="M-78 -58H102" stroke="#fff" stroke-opacity=".16" stroke-width="3" stroke-linecap="round"/>`
    /* prúžky na vrchnej ploche */
    + `<path d="M-34 -40l12 -20h18l-12 20z" fill="${tmav(AKC2, 44)}" opacity=".7"/>`
    + `<path d="M-8 -40l12 -20h8l-12 20z" fill="${tmav(AKC2, 44)}" opacity=".45"/>`
    /* prevesený cíp cez pravý roh — povie, že je to látka */
    + `<path d="M66 -60h26l10 18l-4 40c-1 8 -11 10 -14 3c-2 -4 -1 -8 0 -12l5 -29c1 -7 -4 -12 -23 -20z" fill="url(#${p}cip)"/>`
    + `<path d="M74 -56h16l7 13" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="3" stroke-linecap="round"/>`
    /* froté — jemné zrno */
    + krupa(91, 34, -80, 90, -54, 48, 0.8)
    + `</g>`;
}

/** Švihadlo: lano stočené do visiacej slučky a dve ryhované rukoväti. */
function svihadlo(p: string, m = 1): string {
  const lano = "M-52 -12C-142 -48 -132 -150 -26 -168C78 -186 144 -108 106 -46C90 -20 50 -8 14 -20";
  const rukovat = (x: number, y: number, uhol: number) =>
    `<g transform="translate(${x} ${y}) rotate(${uhol})">`
    /* objímka, kde lano vchádza do rukoväte */
    + `<rect x="-9" y="-18" width="18" height="24" rx="7" fill="url(#${p}val)"/>`
    + `<rect x="-6" y="-15" width="4" height="18" rx="2" fill="#fff" opacity=".4"/>`
    /* telo rukoväte */
    + `<rect x="-13" y="2" width="26" height="92" rx="12" fill="url(#${p}valz)"/>`
    + [0, 1, 2].map((i) => `<rect x="-13" y="${22 + i * 20}" width="26" height="8" rx="4" fill="#000" opacity=".24"/>`
      + `<rect x="-13" y="${22 + i * 20}" width="26" height="2.5" rx="1.2" fill="#fff" opacity=".12"/>`).join("")
    + `<rect x="-9" y="10" width="5" height="76" rx="2.5" fill="#fff" opacity=".36"/>`
    /* pätka */
    + `<rect x="-13" y="80" width="26" height="14" rx="7" fill="${tmav(AKC2, 46)}"/>`
    + `<rect x="-10" y="83" width="8" height="7" rx="3.5" fill="#fff" opacity=".3"/></g>`;
  return `<g transform="scale(${m})">`
    + podTienom(p + "t", 4, 102, 104, 17)
    /* lano: telo, tmavý spodok, svetlé stáčanie zhora zľava */
    + `<path d="${lano}" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="13" stroke-linecap="round" transform="translate(3 4)"/>`
    + `<path d="${lano}" fill="none" stroke="url(#${p}lano)" stroke-width="13" stroke-linecap="round"/>`
    + `<path d="${lano}" fill="none" stroke="#fff" stroke-opacity=".17" stroke-width="4" stroke-dasharray="6 12" stroke-linecap="round" transform="translate(-2 -2.5)"/>`
    + `<path d="M-116 -108c16 -32 52 -52 94 -54" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="5" stroke-linecap="round"/>`
    + rukovat(-52, -10, 14) + rukovat(14, -18, -7)
    + `</g>`;
}

/* ── DEFINÍCIE ───────────────────────────────────────────────────────── */

const defs = (p: string) => `<defs>`
  + prechod(p + "diera", tmav(AKC, 96), tmav(AKC, 90))
  + valec(p + "val", AKC)
  + valec(p + "valz", AKC, true)
  + gula(p + "kot", AKC, 10, 76)
  + gula(p + "kot2", AKC, 34, 88)
  + gula(p + "nab", AKC, 6, 64)
  + gula(p + "zvon", AKC, 40, 92)
  + gula(p + "sest", AKC, 26, 84)
  + gula(p + "sest2", AKC, 48, 92)
  + prechod(p + "fla", tmav(TXT, 38), tmav(TXT, 86), 0.9, 0.5)
  + prechod(p + "vrch", tmav(AKC2, 30), tmav(AKC2, 78), 0.7, 1)
  + prechod(p + "latka", tmav(TXT, 44), tmav(TXT, 78), 0.35, 1)
  + prechod(p + "latka2", tmav(TXT, 40), tmav(TXT, 64), 0.4, 1)
  + prechod(p + "cip", tmav(TXT, 50), tmav(TXT, 76), 0.3, 1)
  + `<linearGradient id="${p}koniec" x1="0" y1="0" x2="1" y2="0">`
  + `<stop offset="0" stop-color="#000" stop-opacity="0"/>`
  + `<stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient>`
  + prechod(p + "lano", tmav(AKC, 24), tmav(AKC, 74), 0.5, 1)
  + prechod(p + "ruc", tmav(AKC, 24), tmav(AKC, 84), 0.25, 1)
  + prechod(p + "pod", svetl(PLO, 12), tmav(PLO, 36))
  + prechod(p + "podlaha", tmav(PLO, 2), tmav(BG, 6), 0.2, 1)
  + tien(p + "t")
  + kotucDef(p)
  + `</defs>`;

/** Stojan s činkou: dva stĺpiky, hrazda, háky, naložená os. Počiatok na zemi. */
function stojanSCinkou(p: string): string {
  const stlpik = (x: number) => `<g>`
    /* noha */
    + `<path d="M${x - 58} 0h116l-14 -22h-88z" fill="url(#${p}pod)"/>`
    + `<path d="M${x - 58} 0h116l-3 -5h-110z" fill="#fff" opacity=".12"/>`
    /* stĺpik */
    + `<rect x="${x - 17}" y="-404" width="34" height="386" rx="5" fill="url(#${p}valz)"/>`
    + `<rect x="${x - 12}" y="-400" width="7" height="378" rx="3.5" fill="#fff" opacity=".3"/>`
    /* diery na nastavenie výšky */
    + Array.from({ length: 9 }, (_, i) => `<circle cx="${x}" cy="${-372 + i * 38}" r="6" fill="#000" opacity=".6"/>`
      + `<path d="M${x - 6} ${-374 + i * 38}a6 6 0 0 1 12 0" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="2"/>`).join("")
    + `</g>`;
  return `<g>`
    + podTienom(p + "t", 28, 12, 260, 30)
    + stlpik(-92) + stlpik(92)
    /* hrazda hore */
    + `<rect x="-110" y="-400" width="220" height="20" rx="10" fill="url(#${p}val)"/>`
    + `<rect x="-104" y="-396" width="208" height="5" rx="2.5" fill="#fff" opacity=".34"/>`
    /* háky na činku */
    + [-1, 1].map((s) => `<g transform="translate(${s * 92} -266)">`
      + `<path d="M-20 0h40v16c0 6 -5 10 -11 10h-8v-14h-21z" fill="url(#${p}val)" transform="scale(${s} 1)"/>`
      + `<path d="M-20 0h40v5h-40z" fill="#fff" opacity=".22" transform="scale(${s} 1)"/></g>`).join("")
    /* os činky v hákoch */
    + `<g transform="translate(0 -278)">${osCinky(p, 210, 14)}</g>`
    /* kotúče mimo stĺpikov */
    + kotuc(p, -140, -278, 54) + kotuc(p, 140, -278, 54)
    + kotuc(p, -172, -278, 38) + kotuc(p, 172, -278, 38)
    + `</g>`;
}

/* ── ÚVODNÁ SCÉNA ─────────────────────────────────────────────────────
   Text webu sedí v strede, preto je stredový pruh pokojný: stojan s
   činkou je vľavo, stojan na kotúče a kettlebell vpravo, drobnosti v
   popredí pod textom. Na mobile (390 × 680) sa scéna oreže VODOROVNE —
   vidno len pruh okolo x = 720 — preto sa tam stojan s činkou presunie
   do stredu a všetko ostatné zmizne. Výrez prepína media query v SVG. */
export function hero(seed: number): string {
  const p = `c${seed}h`;
  return `<svg viewBox="0 0 1440 780" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`
    + `<style>`
    + `#${p} .sirok{transform:translate(280px,648px) scale(.75)}`
    + `#${p} .uzke{display:none}`
    + `@media (max-width:760px){`
    + `#${p} .sirok{transform:translate(720px,672px) scale(.82)}`
    + `#${p} .lenSirok{display:none}`
    + `#${p} .uzke{display:block}}`
    + `</style>`
    + `<g id="${p}">`
    + defs(p)
    + `<defs><radialGradient id="${p}svetlo" cx=".2" cy=".02" r=".9">`
    + `<stop offset="0" stop-color="#fff" stop-opacity=".18"/>`
    + `<stop offset=".45" stop-color="#fff" stop-opacity=".06"/>`
    + `<stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="${p}kuzel" cx=".5" cy=".5" r=".5">`
    + `<stop offset="0" stop-color="#fff" stop-opacity=".13"/>`
    + `<stop offset=".55" stop-color="#fff" stop-opacity=".05"/>`
    + `<stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="${p}kaluz" cx=".5" cy=".5" r=".5">`
    + `<stop offset="0" stop-color="#fff" stop-opacity=".12"/>`
    + `<stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`
    + `<rect width="1440" height="780" fill="${BG}"/>`
    + `<rect width="1440" height="780" fill="url(#${p}svetlo)"/>`
    /* mäkké svetlo zľava zhora */
    + `<ellipse cx="250" cy="150" rx="420" ry="420" fill="url(#${p}kuzel)"/>`
    + `<ellipse cx="1240" cy="120" rx="300" ry="300" fill="url(#${p}kuzel)" opacity=".6"/>`
    /* stena vpravo: dierovaná doska na náradie */
    + `<g class="lenSirok" opacity=".5">`
    + `<rect x="1118" y="112" width="300" height="5" rx="2.5" fill="${TXT}" opacity=".14"/>`
    + Array.from({ length: 8 }, (_, i) => Array.from({ length: 5 }, (_, j) =>
      `<circle cx="${1136 + i * 38}" cy="${152 + j * 38}" r="3.2" fill="${TXT}" opacity=".2"/>`).join("")).join("")
    + `</g>`
    /* stena: obkladový pás a škáry panelov */
    + `<path d="M0 470h1440" stroke="#fff" stroke-opacity=".028" stroke-width="3"/>`
    + [120, 480, 840, 1200].map((x) => `<path d="M${x} 0v596" stroke="#fff" stroke-opacity=".012" stroke-width="2"/>`).join("")
    /* podlaha */
    + `<path d="M0 604c250 -13 470 -10 720 1s502 13 720 1V780H0z" fill="url(#${p}podlaha)"/>`
    + `<path d="M0 604c250 -13 470 -10 720 1s502 13 720 1v6c-218 12 -470 10 -720 -1s-468 -14 -720 -1z" fill="#fff" opacity=".075"/>`
    + `<ellipse cx="380" cy="690" rx="540" ry="150" fill="url(#${p}kaluz)"/>`
    /* škáry gumenej podlahy — zbiehajú sa dozadu, dávajú hĺbku */
    + [640, 700].map((y, i) => `<path d="M0 ${y}h1440" stroke="#fff" stroke-opacity="${z(0.035 - i * 0.012)}" stroke-width="2"/>`).join("")
    + [180, 560, 940, 1320].map((x) => `<path d="M${x} 640L${z(720 + (x - 720) * 2.1)} 780" stroke="#fff" stroke-opacity=".025" stroke-width="2"/>`).join("")
    + krupa(3, 54, 20, 1420, 606, 776, 2)
    /* hlavný predmet: stojan s činkou */
    + `<g class="sirok">${stojanSCinkou(p)}</g>`
    /* vpravo: stojan na kotúče, kettlebell a jednoručka */
    + `<g class="lenSirok" transform="translate(1282 640) scale(.72)">`
    + podTienom(p + "t", 22, 8, 150, 26)
    + `<path d="M-96 0h192l-20 -24h-152z" fill="url(#${p}pod)"/>`
    + `<rect x="-18" y="-362" width="36" height="342" rx="6" fill="url(#${p}valz)"/>`
    + `<rect x="-13" y="-358" width="7" height="332" rx="3.5" fill="#fff" opacity=".28"/>`
    + `<rect x="-26" y="-378" width="52" height="20" rx="10" fill="url(#${p}val)"/>`
    + kotuc(p, 0, -82, 66) + capik(p, 0, -82, 20)
    + kotuc(p, 0, -200, 50) + capik(p, 0, -200, 16)
    + kotuc(p, 0, -292, 38) + capik(p, 0, -292, 13)
    + `</g>`
    + `<g class="lenSirok" transform="translate(1146 628) scale(.42)">${kettlebell(p)}</g>`
    /* popredie pod textom */
    + `<g class="lenSirok" transform="translate(382 724) scale(.45)">${jednorucka(p)}</g>`
    + `<g class="lenSirok" transform="translate(196 748) scale(.34)">${uterak(p)}</g>`
    + `<g class="lenSirok" transform="translate(286 730) scale(.32)">${flasa(p)}</g>`
    + `<g class="lenSirok" transform="translate(1046 708) scale(.42)">${svihadlo(p)}</g>`
    /* mobil: kotúče na zemi pri stojane */
    + `<g class="uzke">`
    + podTienom(p + "t", 592, 762, 62, 14) + kotuc(p, 584, 722, 42)
    + podTienom(p + "t", 872, 770, 48, 11) + kotuc(p, 866, 736, 32)
    + `</g>`
    + `</g></svg>`;
}

/** Rám pre kresbu do galérie: podklad, svetlo, telo kresby. */
const ram = (p: string, podklad: string, telo: string) =>
  `<svg viewBox="0 0 400 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`
  + defs(p)
  + `<defs><radialGradient id="${p}sv" cx=".3" cy=".18" r=".88">`
  + `<stop offset="0" stop-color="#fff" stop-opacity=".13"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`
  + `<rect width="400" height="480" fill="${podklad}"/><rect width="400" height="480" fill="url(#${p}sv)"/>`
  + telo + `</svg>`;

/* ── GALÉRIA: šesť rôznych kresieb ───────────────────────────────────── */
export const galeria: ((seed: number) => string)[] = [
  /* 1 — veľká činka s kotúčmi */
  (s) => { const p = `c${s}g1`; return ram(p, PLO, ``
    + podTienom(p + "t", 212, 362, 182, 28)
    + `<g transform="translate(200 274)">${osCinky(p, 168, 20)}</g>`
    + kotuc(p, 74, 274, 64) + kotuc(p, 326, 274, 64)
    + kotuc(p, 42, 274, 46) + kotuc(p, 358, 274, 46)
    + krupa(11, 14, 70, 330, 344, 376, 1.6)); },

  /* 2 — jednoručka */
  (s) => { const p = `c${s}g2`; return ram(p, `var(--ton1)`, ``
    + `<g transform="translate(200 256) scale(1.26)">${jednorucka(p)}</g>`
    + krupa(23, 12, 96, 304, 344, 380, 1.6)); },

  /* 3 — kettlebell */
  (s) => { const p = `c${s}g3`; return ram(p, PLO, ``
    + `<g transform="translate(198 236) scale(1.12)">${kettlebell(p)}</g>`
    + krupa(41, 12, 88, 312, 394, 424, 1.6)); },

  /* 4 — stoh kotúčov na zemi */
  (s) => { const p = `c${s}g4`; return ram(p, `var(--ton2)`, ``
    + podTienom(p + "t", 214, 358, 168, 32)
    + kotuc(p, 256, 258, 88)
    + kotuc(p, 170, 288, 68)
    + kotuc(p, 106, 310, 48)
    + krupa(57, 10, 70, 330, 344, 372, 1.4)); },

  /* 5 — švihadlo */
  (s) => { const p = `c${s}g5`; return ram(p, PLO, ``
    + `<g transform="translate(202 250) scale(.98)">${svihadlo(p)}</g>`); },

  /* 6 — fľaša na vodu a uterák */
  (s) => { const p = `c${s}g6`; return ram(p, `var(--ton1)`, ``
    + `<g transform="translate(248 374) scale(.8)">${uterak(p)}</g>`
    + `<g transform="translate(136 272) scale(.9)">${flasa(p)}</g>`); },
];

/* ── O NÁS: stojan s kotúčmi ─────────────────────────────────────────── */
export function onas(seed: number): string {
  const p = `c${seed}o`;
  return ram(p, `var(--ton2)`, ``
    + podTienom(p + "t", 212, 420, 148, 26)
    + `<g transform="translate(192 412) scale(.88)">`
    + `<path d="M-104 0h40l28 -34h72l28 34h40l-6 -14h-32l-28 -34h-76l-28 34h-32z" fill="url(#${p}pod)"/>`
    + `<path d="M-104 0h40l28 -34h72l28 34h40l-1 -4h-36l-28 -34h-78l-28 34h-36z" fill="#fff" opacity=".14"/>`
    + `<rect x="-19" y="-404" width="38" height="382" rx="7" fill="url(#${p}valz)"/>`
    + `<rect x="-14" y="-400" width="8" height="372" rx="4" fill="#fff" opacity=".28"/>`
    + `<rect x="-29" y="-424" width="58" height="22" rx="11" fill="url(#${p}val)"/>`
    + kotuc(p, 0, -84, 70) + capik(p, 0, -84, 22)
    + kotuc(p, 0, -214, 56) + capik(p, 0, -214, 18)
    + kotuc(p, 0, -322, 42) + capik(p, 0, -322, 14)
    + `</g>`);
}
