/* ── BARBERSHOP (motív „strih") ──────────────────────────────────────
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

/** Spoločné definície pre jednu kresbu. */
const defs = (p: string) => `<defs>`
  + prechod(p + "ocel", svetl(PLO, 52), tmav(PLO, 46), 0.8, 1)
  + prechod(p + "ocel2", svetl(PLO, 8), tmav(PLO, 64), 0.8, 1)
  + prechod(p + "zlato", svetl(AKC, 38), tmav(AKC, 34), 0.7, 1)
  + prechod(p + "zlato2", svetl(AKC, 4), tmav(AKC, 56), 0.7, 1)
  + prechod(p + "roh", svetl(TXT, 44), svetl(TXT, 6), 0.6, 1)
  + prechod(p + "roh2", svetl(TXT, 24), tmav(TXT, 30), 0.6, 1)
  + prechod(p + "pena", svetl(PLO, 78), svetl(PLO, 36), 0.5, 1)
  + prechod(p + "sklo", svetl(TXT, 10), tmav(TXT, 16), 0.6, 1)
  + prechod(p + "olej", svetl(AKC, 28), tmav(AKC, 28), 0.5, 1)
  + prechod(p + "pult", svetl(PLO, 14), tmav(PLO, 32), 0.3, 1)
  + prechod(p + "uter", svetl(PLO, 34), tmav(PLO, 16), 0.5, 1)
  + tien(p + "t")
  + `</defs>`;

/* ── PREDMETY ────────────────────────────────────────────────────────── */

/** Jedna polovica nožníc: čepeľ hore, krk a prsteň dole. */
const polovicaNoznic = (p: string, uhol: number, ocel: string, hak: boolean) =>
  `<g transform="rotate(${uhol})">`
  /* čepeľ */
  + `<path d="M-18 10C-19 -58 -14 -134 -8 -182Q-2 -208 6 -182C13 -134 17 -58 18 10Z" fill="url(#${ocel})"/>`
  /* výbrus: svetlá ľavá fazeta */
  + `<path d="M-18 10C-19 -58 -14 -134 -8 -182L-3 -190C-6 -132 -9 -58 -9 10Z" fill="#fff" opacity=".20"/>`
  /* tmavá pravá strana */
  + `<path d="M6 -182C13 -134 17 -58 18 10H7C6 -58 4 -134 2 -182Z" fill="#000" opacity=".26"/>`
  /* ostrie */
  + `<path d="M-13 2C-14 -60 -10 -130 -5 -176" fill="none" stroke="#fff" stroke-opacity=".52" stroke-width="4" stroke-linecap="round"/>`
  /* krk */
  + `<path d="M-18 8C-20 52 -15 78 -10 100h24c-5 -22 -9 -50 -6 -92Z" fill="url(#${ocel})"/>`
  + `<path d="M-14 16C-16 54 -12 78 -8 98" fill="none" stroke="#fff" stroke-opacity=".30" stroke-width="5" stroke-linecap="round"/>`
  /* prsteň */
  + `<ellipse cx="4" cy="146" rx="37" ry="44" fill="none" stroke="url(#${p}zlato)" stroke-width="18"/>`
  + `<path d="M-28 130a37 44 0 0 1 17 -24" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width="6" stroke-linecap="round"/>`
  + (hak ? `<ellipse cx="4" cy="146" rx="37" ry="44" fill="none" stroke="#000" stroke-opacity=".14" stroke-width="18"/>` : "")
  + `</g>`;

/** Nožnice: dve polovice sa križujú na skrutke. */
function noznice(p: string, m = 1): string {
  return `<g transform="scale(${m})">`
    + polovicaNoznic(p, 15, p + "ocel2", true)
    + polovicaNoznic(p, -15, p + "ocel", false)
    /* skrutka */
    + `<circle cx="0" cy="0" r="17" fill="url(#${p}zlato)"/>`
    + `<circle cx="0" cy="0" r="7" fill="#000" opacity=".32"/>`
    + `<circle cx="-5" cy="-6" r="5" fill="#fff" opacity=".42"/>`
    + `</g>`;
}

/** Otvorená britva: široká čepeľ vľavo, rukoväť odklopená vpravo dole. */
function britvaKus(p: string, m = 1): string {
  return `<g transform="scale(${m})">`
    /* rukoväť */
    + `<g transform="rotate(27)">`
    + `<path d="M-16 -24h178q28 0 28 22v4q0 22 -28 22H-16q-15 0 -15 -15v-18q0 -15 15 -15Z" fill="url(#${p}roh)"/>`
    + `<path d="M6 -19h154q22 0 22 12H6Z" fill="#fff" opacity=".24"/>`
    + `<path d="M92 -24h70q28 0 28 22v4q0 22 -28 22H92Z" fill="#000" opacity=".20"/>`
    + `<path d="M-16 -24h26v48h-26q-15 0 -15 -15v-18q0 -15 15 -15Z" fill="url(#${p}zlato)"/>`
    + `<circle cx="170" cy="0" r="8" fill="url(#${p}zlato2)"/>`
    + `</g>`
    /* čepeľ: chrbát hore, duté ostrie dole, špica vľavo */
    + `<path d="M-34 -60L-206 -60a9 9 0 0 0 -9 9L-215 -4Q-126 24 -34 8Z" fill="url(#${p}ocel)"/>`
    + `<path d="M-210 -34Q-126 -2 -36 -18L-36 -3Q-126 11 -212 -20Z" fill="#000" opacity=".16"/>`
    + `<path d="M-215 -4Q-126 24 -34 8L-34 0Q-126 16 -213 -12Z" fill="#fff" opacity=".46"/>`
    + `<path d="M-204 -53L-42 -53" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width="9" stroke-linecap="round"/>`
    + `<path d="M-206 -60a9 9 0 0 0 -9 9L-215 -14" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="7"/>`
    /* rameno a čap */
    + `<path d="M-38 -50h34q13 0 13 13v26q0 13 -13 13h-34Z" fill="url(#${p}ocel2)"/>`
    + `<circle cx="0" cy="0" r="16" fill="url(#${p}zlato)"/>`
    + `<circle cx="0" cy="0" r="6" fill="#000" opacity=".30"/>`
    + `<circle cx="-5" cy="-6" r="5" fill="#fff" opacity=".46"/>`
    + `</g>`;
}

/** Holiaci štetec: rukoväť, objímka, štetiny a pena. */
function stetec(p: string, m = 1): string {
  return `<g transform="scale(${m})">`
    /* štetiny: zväzok sa rozširuje nahor a hore je kupola */
    + `<path d="M-34 -4C-44 -40 -54 -72 -46 -94C-38 -120 38 -120 46 -94C54 -72 44 -40 34 -4Z" fill="url(#${p}pena)"/>`
    + Array.from({ length: 6 }, (_, i) => `<path d="M${-27 + i * 11} -6C${-33 + i * 13} -40 ${-39 + i * 15} -74 ${-33 + i * 13} -96" fill="none" stroke="#000" stroke-opacity=".07" stroke-width="5" stroke-linecap="round"/>`).join("")
    + `<path d="M-48 -76C-22 -62 22 -62 48 -76C54 -98 34 -114 0 -114C-34 -114 -54 -98 -48 -76Z" fill="#000" opacity=".20"/>`
    + `<path d="M-36 -24C-44 -52 -46 -80 -34 -96" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="8" stroke-linecap="round"/>`
    /* pena navrchu */
    + `<circle cx="-22" cy="-120" r="26" fill="${svetl(PLO, 74)}"/>`
    + `<circle cx="20" cy="-126" r="22" fill="${svetl(PLO, 64)}"/>`
    + `<circle cx="0" cy="-106" r="26" fill="${svetl(PLO, 80)}"/>`
    + `<circle cx="38" cy="-104" r="15" fill="${svetl(PLO, 58)}"/>`
    + `<circle cx="-40" cy="-102" r="16" fill="${svetl(PLO, 70)}"/>`
    + `<circle cx="-30" cy="-130" r="9" fill="#fff" opacity=".50"/>`
    /* objímka */
    + `<rect x="-42" y="-14" width="84" height="28" rx="10" fill="url(#${p}zlato)"/>`
    + `<rect x="-37" y="-10" width="60" height="8" rx="4" fill="#fff" opacity=".34"/>`
    + `<rect x="-42" y="6" width="84" height="8" fill="#000" opacity=".16"/>`
    /* rukoväť */
    + `<path d="M-36 12C-36 34 -25 42 -27 64C-29 88 -39 96 -37 112C-35 130 -19 138 0 138C19 138 35 130 37 112C39 96 29 88 27 64C25 42 36 34 36 12Z" fill="url(#${p}roh)"/>`
    + `<path d="M-28 20C-28 38 -19 46 -21 66C-23 88 -31 96 -29 110C-27 124 -18 130 -8 132" fill="none" stroke="#fff" stroke-opacity=".30" stroke-width="8" stroke-linecap="round"/>`
    + `<path d="M20 14C20 36 31 42 29 64C27 88 37 96 35 112C33 128 20 136 4 137C21 138 35 130 37 112C39 96 29 88 27 64C25 42 36 34 36 12Z" fill="#000" opacity=".22"/>`
    + `</g>`;
}

/** Hrebeň: chrbát a dva druhy zubov. */
function hreben(p: string, m = 1): string {
  return `<g transform="scale(${m})">`
    + `<rect x="-150" y="-36" width="300" height="38" rx="14" fill="url(#${p}roh)"/>`
    + `<rect x="-142" y="-31" width="258" height="11" rx="5" fill="#fff" opacity=".26"/>`
    + Array.from({ length: 13 }, (_, i) => `<rect x="${-144 + i * 11}" y="-4" width="6" height="42" rx="3" fill="url(#${p}roh2)"/>`).join("")
    + Array.from({ length: 9 }, (_, i) => `<rect x="${6 + i * 16}" y="-4" width="10" height="58" rx="5" fill="url(#${p}roh2)"/>`).join("")
    + `<rect x="-150" y="-6" width="300" height="9" fill="#000" opacity=".18"/>`
    + `</g>`;
}

/** Strojček: široká hlava so zubami, úzke telo, páčka, pätka a kábel. */
function strojcek(p: string, m = 1): string {
  return `<g transform="scale(${m})">`
    /* zuby */
    + Array.from({ length: 13 }, (_, i) => `<rect x="${-42 + i * 7}" y="-180" width="5" height="26" rx="2" fill="url(#${p}zlato)"/>`).join("")
    /* nožová hlava — širšia ako telo */
    + `<path d="M-60 -156h120l-9 28H-51Z" fill="url(#${p}zlato)"/>`
    + `<rect x="-52" y="-152" width="74" height="11" rx="5" fill="#fff" opacity=".40"/>`
    + `<path d="M26 -156h34l-9 28h-34Z" fill="#000" opacity=".18"/>`
    /* krk — zreteľné zúženie */
    + `<path d="M-46 -128h92l5 22H-51Z" fill="url(#${p}zlato2)"/>`
    /* telo */
    + `<path d="M-47 -106h94q13 0 12 15l-11 148q-2 21 -22 21h-52q-20 0 -22 -21l-11 -148q-1 -15 12 -15Z" fill="url(#${p}roh)"/>`
    + `<path d="M14 -106h33q13 0 12 15l-11 148q-2 21 -22 21h-30q20 0 22 -21l11 -148q1 -15 -15 -15Z" fill="#000" opacity=".24"/>`
    + `<rect x="-38" y="-96" width="16" height="160" rx="8" fill="#fff" opacity=".24"/>`
    + Array.from({ length: 2 }, (_, i) => `<rect x="${-26 + i}" y="${-14 + i * 26}" width="52" height="9" rx="4" fill="#000" opacity=".22"/>`).join("")
    /* páčka na boku */
    + `<path d="M47 -74l27 12v40l-27 12Z" fill="url(#${p}zlato2)"/>`
    + `<path d="M47 -74l27 12v10l-27 -8Z" fill="#fff" opacity=".24"/>`
    /* pätka */
    + `<path d="M-41 56h82l-3 22q-2 21 -22 21h-32q-20 0 -22 -21Z" fill="url(#${p}zlato2)"/>`
    + `<path d="M-38 60h38v8h-39Z" fill="#fff" opacity=".28"/>`
    + `</g>`;
}

/** Fľaštička s olejom a kvapkadlom. */
function flasticka(p: string, m = 1): string {
  return `<g transform="scale(${m})">`
    /* uzáver */
    + `<rect x="-32" y="-170" width="64" height="54" rx="12" fill="url(#${p}roh)"/>`
    + Array.from({ length: 4 }, (_, i) => `<rect x="${-24 + i * 14}" y="-166" width="6" height="46" rx="3" fill="#000" opacity=".18"/>`).join("")
    + `<rect x="-26" y="-165" width="32" height="12" rx="6" fill="#fff" opacity=".28"/>`
    + `<rect x="-28" y="-120" width="56" height="15" rx="5" fill="url(#${p}zlato)"/>`
    + `<rect x="-24" y="-118" width="34" height="6" rx="3" fill="#fff" opacity=".34"/>`
    /* hrdlo */
    + `<rect x="-19" y="-112" width="38" height="36" fill="url(#${p}olej)" opacity=".7"/>`
    /* telo a olej v ňom */
    + `<path d="M-52 -80q0 -20 18 -24h68q18 4 18 24l6 120q2 28 -26 28h-64q-28 0 -26 -28Z" fill="url(#${p}olej)"/>`
    + `<path d="M-52 -80q0 -20 18 -24h30v172h-32q-28 0 -26 -28Z" fill="#fff" opacity=".10"/>`
    + `<path d="M22 -104h12q18 4 18 24l6 120q2 28 -26 28h-28q28 0 26 -28l-6 -120q0 -20 -2 -24Z" fill="#000" opacity=".18"/>`
    /* hladina */
    + `<path d="M-50 -46h100" fill="none" stroke="#fff" stroke-opacity=".26" stroke-width="7"/>`
    /* štítok */
    + `<rect x="-38" y="-30" width="76" height="52" rx="8" fill="${tmav(AKC, 58)}"/>`
    + `<rect x="-30" y="-20" width="60" height="8" rx="4" fill="${svetl(AKC, 52)}" opacity=".9"/>`
    + `<rect x="-30" y="-4" width="36" height="7" rx="3" fill="${svetl(AKC, 40)}" opacity=".7"/>`
    + `<rect x="-30" y="9" width="48" height="6" rx="3" fill="${svetl(AKC, 30)}" opacity=".55"/>`
    /* odlesk */
    + `<path d="M-40 -68c-3 58 1 96 5 120" fill="none" stroke="#fff" stroke-opacity=".40" stroke-width="10" stroke-linecap="round"/>`
    + `</g>`;
}

/** Barberský stĺp: pruhy vo valci, zlaté klobúčiky. */
function stlp(p: string, v: number, m = 1): string {
  const pasy = Array.from({ length: Math.ceil(v / 46) + 2 }, (_, i) =>
    `<path d="M-34 ${-46 + i * 46}l68 -42v24l-68 42Z" fill="url(#${p}zlato)"/>`).join("");
  return `<g transform="scale(${m})">`
    + `<defs><clipPath id="${p}pk"><rect x="-32" y="0" width="64" height="${v}" rx="10"/></clipPath></defs>`
    + `<rect x="-32" y="0" width="64" height="${v}" rx="10" fill="${svetl(PLO, 58)}"/>`
    + `<g clip-path="url(#${p}pk)">${pasy}`
    + `<rect x="-32" y="0" width="14" height="${v}" fill="#fff" opacity=".30"/>`
    + `<rect x="14" y="0" width="18" height="${v}" fill="#000" opacity=".26"/></g>`
    /* klobúčiky */
    + `<path d="M-42 -18h84l-9 20h-66Z" fill="url(#${p}zlato)"/>`
    + `<ellipse cx="0" cy="-24" rx="24" ry="18" fill="url(#${p}zlato)"/>`
    + `<ellipse cx="-8" cy="-30" rx="8" ry="5" fill="#fff" opacity=".42"/>`
    + `<path d="M-42 ${v + 18}h84l-9 -20h-66Z" fill="url(#${p}zlato2)"/>`
    + `<ellipse cx="0" cy="${v + 24}" rx="24" ry="18" fill="url(#${p}zlato2)"/>`
    + `</g>`;
}

/* ── ÚVODNÁ SCÉNA ─────────────────────────────────────────────────────
   Text webu sedí v strede, preto je stredový pruh (x 400–1100) pokojný:
   štetec a britva sú vľavo, stĺp a fľaštička vpravo, hrebeň v popredí.
   Na mobile (390 × 680) sa scéna oreže VODOROVNE — vidno len pruh okolo
   x = 720. Preto sa tam štetec s britvou presunú do stredu a bočné veci
   zmiznú. Vlastný výrez prepína media query priamo v SVG. */
export function hero(seed: number): string {
  const p = `s${seed}h`;
  return `<svg viewBox="0 0 1440 780" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`
    + `<style>`
    + `#${p} .sirok{transform:translate(254px,546px)}`
    + `#${p} .uzke{display:none}`
    + `@media (max-width:760px){`
    + `#${p} .sirok{transform:translate(716px,544px) scale(1.04)}`
    + `#${p} .lenSirok{display:none}`
    + `#${p} .uzke{display:block}}`
    + `</style>`
    + `<g id="${p}">`
    + defs(p)
    + `<defs><radialGradient id="${p}svetlo" cx=".18" cy=".04" r=".95">`
    + `<stop offset="0" stop-color="${svetl(AKC, 16)}" stop-opacity=".38"/>`
    + `<stop offset=".55" stop-color="${svetl(AKC, 4)}" stop-opacity=".12"/>`
    + `<stop offset="1" stop-color="${BG}" stop-opacity="0"/></radialGradient>`
    + prechod(p + "zrk", tmav(BG, 40), tmav(BG, 14), 0.4, 1)
    + `</defs>`
    + `<rect width="1440" height="780" fill="${BG}"/>`
    + `<rect width="1440" height="780" fill="url(#${p}svetlo)"/>`
    + `<g class="lenSirok">`
    /* zrkadlo vľavo */
    + `<path d="M108 470V286a110 110 0 0 1 220 0v184Z" fill="url(#${p}zrk)"/>`
    + `<path d="M108 470V286a110 110 0 0 1 220 0v184" fill="none" stroke="url(#${p}zlato)" stroke-width="17"/>`
    + `<path d="M122 466V288a96 96 0 0 1 192 0v178" fill="none" stroke="${AKC2}" stroke-opacity=".40" stroke-width="4"/>`
    + `<path d="M122 404h192" fill="none" stroke="#fff" stroke-opacity=".10" stroke-width="16"/>`
    + `<path d="M122 414h192" fill="none" stroke="#000" stroke-opacity=".07" stroke-width="6"/>`
    + `<path d="M140 460L238 246h28L168 460Z" fill="#fff" opacity=".11"/>`
    + `<path d="M124 456L152 390h12l-28 66Z" fill="#fff" opacity=".07"/>`
    + `<rect x="96" y="468" width="244" height="14" rx="5" fill="url(#${p}zlato2)"/>`
    + `<rect x="102" y="470" width="184" height="5" rx="2" fill="#fff" opacity=".30"/>`
    /* barberský stĺp na stene vpravo */
    + `<rect x="1236" y="206" width="44" height="12" rx="6" fill="url(#${p}zlato2)"/>`
    + `<g transform="translate(1258 228)">${stlp(p, 240, 1)}</g>`
    + `</g>`
    /* pult: pokojná doska s ostrou hranou, nie cesta cez scénu */
    + `<path d="M0 618c240 -12 480 -8 720 2s480 10 720 -2V780H0z" fill="url(#${p}pult)"/>`
    + `<path d="M0 618c240 -12 480 -8 720 2s480 10 720 -2v7c-240 12 -480 8 -720 -2s-480 -10 -720 2z" fill="${svetl(PLO, 36)}"/>`
    + `<path d="M0 625c240 -12 480 -8 720 2s480 10 720 -2v20c-240 12 -480 8 -720 -2s-480 -10 -720 2z" fill="#000" opacity=".07"/>`
    /* hlavná dvojica: štetec a britva pred ním */
    + `<g class="sirok">`
    + podTienom(p + "t", 34, 140, 186, 28)
    + podTienom(p + "t", -16, 118, 62, 13)
    + `<g transform="translate(-36 -12) scale(.94)">${stetec(p, 1)}</g>`
    + `<g transform="translate(-24 126) rotate(-5)">${britvaKus(p, 0.56)}</g>`
    + `</g>`
    /* vpravo od textu: fľaštička a uteráky na pulte */
    + `<g class="lenSirok">`
    + `<g transform="translate(1164 640) scale(1.06)">${flasticka(p, 1)}</g>`
    + `<g transform="translate(1300 636) scale(1.04)">`
    + podTienom(p + "t", 16, 22, 94, 17)
    + `<rect x="-68" y="-30" width="136" height="36" rx="16" fill="url(#${p}uter)"/>`
    + `<rect x="-68" y="-17" width="136" height="8" fill="${AKC2}" opacity=".5"/>`
    + `<rect x="-60" y="-25" width="98" height="9" rx="4" fill="#fff" opacity=".32"/>`
    + `<rect x="-58" y="-62" width="118" height="34" rx="15" fill="url(#${p}uter)"/>`
    + `<rect x="-58" y="-50" width="118" height="8" fill="${AKC2}" opacity=".5"/>`
    + `<rect x="-50" y="-57" width="84" height="9" rx="4" fill="#fff" opacity=".36"/>`
    + `</g>`
    /* popredie pod textom: hrebeň leží na doske */
    + podTienom(p + "t", 580, 724, 150, 14)
    + `<g transform="translate(566 710) rotate(-4)">${hreben(p, 0.56)}</g>`
    + `</g>`
    /* mobil: drobnosti pri hlavnom predmete */
    + `<g class="uzke">`
    + podTienom(p + "t", 612, 748, 128, 16)
    + `<g transform="translate(596 736) rotate(-4)">${hreben(p, 0.44)}</g>`
    + podTienom(p + "t", 888, 726, 56, 11)
    + `<g transform="translate(876 706) rotate(28) scale(.24)">${noznice(p, 1)}</g>`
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
  /* 1 — nožnice */
  (s) => { const p = `s${s}g1`; return ram(p, PLO, ``
    + podTienom(p + "t", 228, 436, 124, 26)
    + `<g transform="translate(192 236) rotate(-8) scale(1.08)">${noznice(p, 1)}</g>`); },

  /* 2 — otvorená britva */
  (s) => { const p = `s${s}g2`; return ram(p, `var(--ton1)`, ``
    + podTienom(p + "t", 206, 348, 150, 18)
    + podTienom(p + "t", 118, 340, 72, 12)
    + `<g transform="translate(200 274) rotate(-9)">${britvaKus(p, 0.74)}</g>`); },

  /* 3 — štetec a miska s mydlom */
  (s) => { const p = `s${s}g3`; return ram(p, `var(--ton2)`, ``
    + podTienom(p + "t", 180, 420, 156, 28)
    + `<g transform="translate(322 364)">`
    + podTienom(p + "t", 14, 30, 82, 16)
    + `<path d="M-68 -30h136l-14 50q-5 18 -54 18t-54 -18Z" fill="url(#${p}roh)"/>`
    + `<ellipse cx="0" cy="-30" rx="68" ry="18" fill="${svetl(PLO, 50)}"/>`
    + `<ellipse cx="0" cy="-30" rx="50" ry="12" fill="${svetl(PLO, 72)}"/>`
    + `<ellipse cx="-14" cy="-34" rx="26" ry="7" fill="#fff" opacity=".40"/>`
    + `</g>`
    + `<g transform="translate(160 258) scale(1.18)">${stetec(p, 1)}</g>`); },

  /* 4 — kreslo */
  (s) => { const p = `s${s}g4`; return ram(p, PLO, ``
    + podTienom(p + "t", 212, 440, 140, 26)
    /* noha a podstavec */
    + `<path d="M132 404h134l20 26H112Z" fill="url(#${p}ocel2)"/>`
    + `<rect x="108" y="424" width="184" height="16" rx="8" fill="url(#${p}zlato2)"/>`
    + `<path d="M176 316h46l14 90h-74Z" fill="url(#${p}ocel)"/>`
    + `<rect x="166" y="328" width="66" height="14" rx="7" fill="url(#${p}zlato)"/>`
    /* opierka nôh */
    + `<path d="M58 348h66v20H58Z" fill="url(#${p}zlato)"/>`
    + `<path d="M58 348h66v7H58Z" fill="#fff" opacity=".28"/>`
    + `<path d="M120 296l-38 56" fill="none" stroke="url(#${p}ocel2)" stroke-width="13" stroke-linecap="round"/>`
    /* sedák */
    + `<path d="M100 258h198q18 0 18 18v30q0 20 -22 20H104q-22 0 -22 -20v-30q0 -18 18 -18Z" fill="url(#${p}roh)"/>`
    + `<path d="M100 265h190" fill="none" stroke="#fff" stroke-opacity=".26" stroke-width="9" stroke-linecap="round"/>`
    + `<path d="M246 258h52q18 0 18 18v30q0 20 -22 20h-48q22 0 22 -20v-30q0 -18 -22 -18Z" fill="#000" opacity=".22"/>`
    /* operadlo */
    + `<g transform="rotate(7 284 176)">`
    + `<rect x="242" y="80" width="74" height="184" rx="26" fill="url(#${p}roh)"/>`
    + `<rect x="284" y="80" width="32" height="184" rx="16" fill="#000" opacity=".22"/>`
    + Array.from({ length: 3 }, (_, i) => `<rect x="250" y="${116 + i * 44}" width="58" height="8" rx="4" fill="#000" opacity=".24"/>`).join("")
    + `<rect x="250" y="92" width="15" height="158" rx="7" fill="#fff" opacity=".24"/>`
    + `<rect x="244" y="32" width="66" height="44" rx="19" fill="url(#${p}roh)"/>`
    + `<rect x="250" y="38" width="32" height="11" rx="5" fill="#fff" opacity=".26"/>`
    + `</g>`
    /* opierka rúk */
    + `<rect x="96" y="220" width="168" height="22" rx="11" fill="url(#${p}zlato)"/>`
    + `<rect x="102" y="224" width="126" height="8" rx="4" fill="#fff" opacity=".34"/>`
    + `<rect x="104" y="240" width="18" height="24" rx="7" fill="url(#${p}zlato2)"/>`); },

  /* 5 — hrebeň a strojček */
  (s) => { const p = `s${s}g5`; return ram(p, `var(--ton1)`, ``
    + podTienom(p + "t", 224, 372, 78, 13)
    + `<g transform="translate(202 266) rotate(-4) scale(.9)">${strojcek(p, 1)}</g>`
    + podTienom(p + "t", 214, 416, 122, 13)
    + `<g transform="translate(198 402) rotate(-3)">${hreben(p, 0.62)}</g>`); },

  /* 6 — fľaštička s olejom */
  (s) => { const p = `s${s}g6`; return ram(p, `var(--ton2)`, ``
    + podTienom(p + "t", 212, 420, 118, 26)
    + `<g transform="translate(192 312) scale(1.22)">${flasticka(p, 1)}</g>`); },
];

/* ── O NÁS: barberský stĺp pri stene ─────────────────────────────────── */
export function onas(seed: number): string {
  const p = `s${seed}o`;
  return ram(p, PLO, ``
    + `<rect x="86" y="0" width="6" height="480" fill="#000" opacity=".07"/>`
    + `<rect x="310" y="0" width="6" height="480" fill="#000" opacity=".07"/>`
    + podTienom(p + "t", 214, 436, 122, 24)
    + `<g transform="translate(192 86) scale(1.08)">${stlp(p, 286, 1)}</g>`
    + podTienom(p + "t", 326, 434, 56, 13)
    + `<g transform="translate(320 424) scale(.62)">${flasticka(p, 1)}</g>`);
}
