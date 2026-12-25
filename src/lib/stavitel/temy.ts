import type { Styl } from "./typy";

/* ── PÍSMA ───────────────────────────────────────────────────────────
   Všetky majú slovenské znaky. Načítavajú sa z fonts.bunny.net, ktorý
   neukladá IP adresy návštevníkov — kvôli GDPR nie z Google Fonts.
   ─────────────────────────────────────────────────────────────────── */
export type Pismo = { id: string; nazov: string; rodina: string; rezy: string; vaha: number; preklad: number; druh: "nadpis" | "text" | "oboje"; /** Má skutočnú kurzívu. */ kurziva?: boolean };

const p = (id: string, nazov: string, rezy: string, vaha: number, preklad: number, druh: Pismo["druh"], zaloha = "sans-serif"): Pismo => ({
  id, nazov, rodina: `'${nazov}',${zaloha}`, rezy, vaha, preklad, druh,
});

export const PISMA: Pismo[] = [
  p("bricolage-grotesque", "Bricolage Grotesque", "400,600,800", 800, -0.03, "nadpis"),
  p("fraunces", "Fraunces", "400,500,600", 500, -0.02, "nadpis", "serif"),
  p("marcellus", "Marcellus", "400", 400, 0, "nadpis", "serif"),
  p("zilla-slab", "Zilla Slab", "400,600,700", 700, -0.015, "nadpis", "serif"),
  p("sora", "Sora", "300,400,600,700", 600, -0.035, "nadpis"),
  p("baloo-2", "Baloo 2", "500,700,800", 700, -0.01, "nadpis"),
  p("archivo", "Archivo", "400,500,600,800", 800, -0.03, "oboje"),
  p("space-grotesk", "Space Grotesk", "400,500,700", 700, -0.03, "oboje"),
  p("manrope", "Manrope", "400,500,700,800", 800, -0.03, "oboje"),
  p("work-sans", "Work Sans", "400,500,600", 600, -0.02, "oboje"),
  p("mulish", "Mulish", "400,600,700", 700, -0.01, "oboje"),
  p("nunito", "Nunito", "400,600,700", 700, -0.01, "oboje"),
  p("source-serif-4", "Source Serif 4", "400,600", 600, -0.015, "oboje", "serif"),
  p("public-sans", "Public Sans", "400,500,700", 700, -0.02, "oboje"),
  p("oswald", "Oswald", "400,500,600", 600, -0.005, "nadpis"),
  p("anton", "Anton", "400", 400, 0, "nadpis"),
  p("titan-one", "Titan One", "400", 400, 0, "nadpis"),
  p("caveat-brush", "Caveat Brush", "400", 400, 0, "nadpis", "cursive"),
  { ...p("cormorant-garamond", "Cormorant Garamond", "500,600", 500, -0.01, "nadpis", "serif"), kurziva: true },
  { ...p("eb-garamond", "EB Garamond", "400,500", 400, -0.015, "nadpis", "serif"), kurziva: true },
  { ...p("playfair-display", "Playfair Display", "400,500", 400, -0.01, "nadpis", "serif"), kurziva: true },
  { ...p("bodoni-moda", "Bodoni Moda", "500,600", 600, -0.01, "nadpis", "serif"), kurziva: true },
  p("outfit", "Outfit", "300,400,600,700", 700, -0.03, "oboje"),
  p("barlow", "Barlow", "400,500,600", 600, 0, "text"),
  p("jost", "Jost", "300,400,500,600", 500, 0, "text"),
  p("karla", "Karla", "400,500,700", 700, 0, "text"),
  p("dm-sans", "DM Sans", "400,500,700", 700, -0.02, "oboje"),
];
export const pismo = (id: string) => PISMA.find((x) => x.id === id) ?? PISMA[8];

/* ── TÉMY ────────────────────────────────────────────────────────────
   Téma je len východzie nastavenie štýlu. Čokoľvek z nej sa dá v editore
   prebiť jednotlivo.
   ─────────────────────────────────────────────────────────────────── */
export type Tema = { id: string; nazov: string; popis: string; styl: Styl };

type Nove = "vlastneNadpis" | "vlastneText" | "akcent2" | "znacka" | "zvyraznenie" | "verzalky";
const t = (id: string, nazov: string, popis: string, s: Omit<Styl, "tema" | "animacie" | Nove> & Partial<Pick<Styl, Nove>>): Tema => ({
  id, nazov, popis, styl: { akcent2: s.akcent, vlastneNadpis: null, vlastneText: null, znacka: "ziadna", zvyraznenie: "farba", verzalky: false, ...s, tema: id, animacie: true },
});

export const TEMY: Tema[] = [
  t("cisty", "Čistý", "Vecný a prehľadný. Sedí skoro každej firme.", { pozadie: "#ffffff", text: "#14202b", akcent: "#0b6bcb", pismoNadpis: "manrope", pismoText: "public-sans", hlava: "nad", karty: "plocha", obraz: "obly", tlacidlo: "oble", zaoblenie: 14, hustota: "bezna", nadpisy: 1, motiv: "vlny" }),
  t("smely", "Smelý", "Veľké nadpisy a plné farby. Na remeslá a autá.", { pozadie: "#f4f3ee", text: "#15150f", akcent: "#f2c200", pismoNadpis: "archivo", pismoText: "archivo", hlava: "nad", karty: "linky", obraz: "rovny", tlacidlo: "hranate", zaoblenie: 0, hustota: "bezna", nadpisy: 1.25, motiv: "pasy" }),
  t("redakcny", "Redakčný", "Pokojný ako dobrý časopis. Na poradenstvo a dizajn.", { pozadie: "#fbfaf7", text: "#1d2320", akcent: "#1f5a45", pismoNadpis: "fraunces", pismoText: "source-serif-4", hlava: "vedla", karty: "linky", obraz: "rovny", tlacidlo: "hranate", zaoblenie: 2, hustota: "vzdusna", nadpisy: 1.05, motiv: "obluky" }),
  t("jemny", "Jemný", "Mäkké tvary a vzduch. Na salóny a wellness.", { pozadie: "#fdf9f8", text: "#3a2a33", akcent: "#a8496b", pismoNadpis: "marcellus", pismoText: "mulish", hlava: "stred", karty: "plocha", obraz: "obluk", tlacidlo: "pilulka", zaoblenie: 26, hustota: "vzdusna", nadpisy: 1.05, motiv: "obluky" }),
  t("remeselny", "Remeselný", "Poctivý a teplý. Na výrobu, gastro a dielne.", { pozadie: "#f7f1e6", text: "#2c2118", akcent: "#b23a1e", pismoNadpis: "zilla-slab", pismoText: "work-sans", hlava: "nad", karty: "ram", obraz: "rovny", tlacidlo: "oble", zaoblenie: 4, hustota: "bezna", nadpisy: 1.1, motiv: "kruhy" }),
  t("nocny", "Nočný", "Tmavý a sústredený. Na štúdiá, fitness a bary.", { pozadie: "#0f1216", text: "#eef1f4", akcent: "#7cf0c5", pismoNadpis: "sora", pismoText: "manrope", hlava: "vedla", karty: "ram", obraz: "obly", tlacidlo: "pilulka", zaoblenie: 18, hustota: "bezna", nadpisy: 1.1, motiv: "pasy" }),
  t("technicky", "Technický", "Presný a mriežkový. Na IT, stavby a priemysel.", { pozadie: "#eef1f2", text: "#101c22", akcent: "#e2501f", pismoNadpis: "space-grotesk", pismoText: "public-sans", hlava: "vedla", karty: "ram", obraz: "rovny", tlacidlo: "hranate", zaoblenie: 0, hustota: "tesna", nadpisy: 1, motiv: "pasy" }),
  t("hravy", "Hravý", "Oblý a farebný. Na deti, škôlky a zvieratá.", { pozadie: "#fffdf4", text: "#25304a", akcent: "#e4572e", pismoNadpis: "baloo-2", pismoText: "nunito", hlava: "stred", karty: "plocha", obraz: "obly", tlacidlo: "pilulka", zaoblenie: 30, hustota: "bezna", nadpisy: 1.15, motiv: "kruhy" }),
];

/* ── KONCEPTY ────────────────────────────────────────────────────────
   Vizuálne smery z návrhov DNABS. Tu je len štýl; poradie sekcií a texty
   sú v koncepty.ts. Žiadne logo, názov ani fotka pôvodnej firmy tu byť
   nesmie.
   ─────────────────────────────────────────────────────────────────── */
export const TEMY_KONCEPTOV: Tema[] = [
  t("remeslo", "Remeslo", "Remeslá a stavba. Pracovná modrá a žltá.", { pozadie: "#f4f2ee", text: "#16181c", akcent: "#1d4ed8", akcent2: "#f5a524", pismoNadpis: "archivo", pismoText: "work-sans", hlava: "nad", karty: "ram", obraz: "rovny", tlacidlo: "hranate", zaoblenie: 3, hustota: "bezna", nadpisy: 1.2, motiv: "naradie", znacka: "cislo", verzalky: true }),
  t("ucty", "Účty", "Účtovníctvo a poradenstvo. Pokojná zelená a papier.", { pozadie: "#fbfaf7", text: "#1b2420", akcent: "#1f6f52", akcent2: "#b08a3e", pismoNadpis: "fraunces", pismoText: "source-serif-4", hlava: "vedla", karty: "linky", obraz: "rovny", tlacidlo: "oble", zaoblenie: 6, hustota: "vzdusna", nadpisy: 1.05, motiv: "listiny", znacka: "text", zvyraznenie: "kurziva" }),
  t("britva", "Britva", "Barbershop. Úzke verzálky, zlatá a tma.", { pozadie: "#f2eae0", text: "#131211", akcent: "#c79a55", pismoNadpis: "oswald", pismoText: "barlow", hlava: "nad", karty: "ram", obraz: "rovny", tlacidlo: "hranate", zaoblenie: 2, hustota: "bezna", nadpisy: 1.15, motiv: "strih", znacka: "cislo", verzalky: true }),
  t("zahon", "Záhon", "Kvetinárstvo. Knižné písmo, oranžová a listová zelená.", { pozadie: "#fdfaf5", text: "#2a221d", akcent: "#fb811a", akcent2: "#4a7c3f", pismoNadpis: "eb-garamond", pismoText: "karla", hlava: "nad", karty: "linky", obraz: "obly", tlacidlo: "pilulka", zaoblenie: 8, hustota: "vzdusna", nadpisy: 1.15, motiv: "kvety", znacka: "text", zvyraznenie: "kurziva" }),
  t("zelezo", "Železo", "Fitko. Čierna, biela a obrovské písmená.", { pozadie: "#0a0a0a", text: "#ffffff", akcent: "#ffffff", pismoNadpis: "anton", pismoText: "barlow", hlava: "nad", karty: "linky", obraz: "rovny", tlacidlo: "hranate", zaoblenie: 0, hustota: "bezna", nadpisy: 1.25, motiv: "cinka", znacka: "cislo", zvyraznenie: "obrys", verzalky: true }),
  t("ticho", "Ticho", "Wellness. Čierno-zlatý pokoj.", { pozadie: "#0c0b09", text: "#f6f1e7", akcent: "#c9a558", pismoNadpis: "cormorant-garamond", pismoText: "jost", hlava: "nad", karty: "ram", obraz: "rovny", tlacidlo: "hranate", zaoblenie: 0, hustota: "vzdusna", nadpisy: 1.2, motiv: "kamene", znacka: "cislo", zvyraznenie: "kurziva" }),
  t("trattoria", "Trattoria", "Talianska kuchyňa. Kontrastné pätkové písmo.", { pozadie: "#f6efe3", text: "#151210", akcent: "#a8452c", akcent2: "#b98d43", pismoNadpis: "bodoni-moda", pismoText: "manrope", hlava: "stred", karty: "plocha", obraz: "rovny", tlacidlo: "pilulka", zaoblenie: 6, hustota: "vzdusna", nadpisy: 1.1, motiv: "tanier", znacka: "text", zvyraznenie: "kurziva" }),
  t("nocna-kava", "Nočná káva", "Kaviareň. Tmavá s teplým svetlom.", { pozadie: "#0f0b09", text: "#f3eae0", akcent: "#e9a94a", pismoNadpis: "archivo", pismoText: "manrope", hlava: "nad", karty: "ram", obraz: "obly", tlacidlo: "pilulka", zaoblenie: 16, hustota: "bezna", nadpisy: 1.1, motiv: "salka", znacka: "text" }),
  t("salvia", "Šalvia", "Kaviareň. Zelená, vzduch a kurzíva.", { pozadie: "#ffffff", text: "#3a4238", akcent: "#62715c", pismoNadpis: "playfair-display", pismoText: "jost", hlava: "nad", karty: "ram", obraz: "obly", tlacidlo: "hranate", zaoblenie: 4, hustota: "vzdusna", nadpisy: 1.05, motiv: "salka", znacka: "cislo", zvyraznenie: "kurziva" }),
  t("croissant", "Maslo", "Pekáreň a kaviareň. Smotana a jemné pätky.", { pozadie: "#f6f3ec", text: "#221c16", akcent: "#66754f", akcent2: "#a9702a", pismoNadpis: "cormorant-garamond", pismoText: "jost", hlava: "stred", karty: "linky", obraz: "obluk", tlacidlo: "pilulka", zaoblenie: 20, hustota: "vzdusna", nadpisy: 1.2, motiv: "obluky", znacka: "text", zvyraznenie: "kurziva" }),
  t("brunch", "Brunch", "Bistro. Písané rukou, terakota a oblúky.", { pozadie: "#f3ece4", text: "#2a211c", akcent: "#c94c20", pismoNadpis: "caveat-brush", pismoText: "dm-sans", hlava: "nad", karty: "plocha", obraz: "obluk", tlacidlo: "pilulka", zaoblenie: 26, hustota: "bezna", nadpisy: 1.3, motiv: "tanier", znacka: "text", zvyraznenie: "ciara", verzalky: true }),
  t("miska", "Miska", "Rýchle občerstvenie. Tučné písmo a tri farby.", { pozadie: "#fffbf3", text: "#1e1e1e", akcent: "#fbb91f", akcent2: "#2b9a7e", pismoNadpis: "titan-one", pismoText: "dm-sans", hlava: "nad", karty: "plocha", obraz: "obly", tlacidlo: "pilulka", zaoblenie: 26, hustota: "bezna", nadpisy: 1.05, motiv: "tanier", znacka: "text", verzalky: true }),
  t("zbierka", "Zbierka", "Obchod pre zberateľov. Tmavomodrá a žltá.", { pozadie: "#0a0e17", text: "#ffffff", akcent: "#ffcc00", akcent2: "#ff5f6d", pismoNadpis: "space-grotesk", pismoText: "manrope", hlava: "nad", karty: "ram", obraz: "obly", tlacidlo: "oble", zaoblenie: 16, hustota: "bezna", nadpisy: 1.1, motiv: "karty", znacka: "text" }),
  t("atelier", "Ateliér", "Interiérový dizajn. Pieskové tóny a tehla.", { pozadie: "#f3efe7", text: "#3a332c", akcent: "#b9482a", pismoNadpis: "cormorant-garamond", pismoText: "jost", hlava: "stred", karty: "plocha", obraz: "obly", tlacidlo: "pilulka", zaoblenie: 18, hustota: "vzdusna", nadpisy: 1.15, motiv: "izba", znacka: "text", zvyraznenie: "kurziva" }),
  t("vzor", "Vzor", "Obchod s oblečením. Tesné nadpisy, farebné dlaždice.", { pozadie: "#f4eee3", text: "#1c1a17", akcent: "#d2282b", akcent2: "#f2aa1f", pismoNadpis: "bricolage-grotesque", pismoText: "dm-sans", hlava: "nad", karty: "plocha", obraz: "obly", tlacidlo: "pilulka", zaoblenie: 8, hustota: "bezna", nadpisy: 1.25, motiv: "tricko", znacka: "cislo" }),
  t("signal", "Signál", "Aplikácia alebo technológia. Čierna a červená.", { pozadie: "#0b0b0c", text: "#f4f1ec", akcent: "#e4191f", pismoNadpis: "outfit", pismoText: "outfit", hlava: "nad", karty: "plocha", obraz: "obly", tlacidlo: "pilulka", zaoblenie: 26, hustota: "bezna", nadpisy: 1.15, motiv: "vrstvy", znacka: "cislo" }),
];
export const tema = (id: string) => TEMY.find((x) => x.id === id) ?? TEMY_KONCEPTOV.find((x) => x.id === id) ?? TEMY[0];

/** Hotové trojice farieb: pozadie, text, akcent. */
export const PALETY: [string, string, string, string][] = [
  ["More", "#ffffff", "#14202b", "#0b6bcb"],
  ["Les", "#fbfaf7", "#1d2320", "#1f5a45"],
  ["Slnko", "#f4f3ee", "#15150f", "#f2c200"],
  ["Tehla", "#f7f1e6", "#2c2118", "#b23a1e"],
  ["Pivónia", "#fdf9f8", "#3a2a33", "#a8496b"],
  ["Oceľ", "#eef1f2", "#101c22", "#e2501f"],
  ["Noc", "#0f1216", "#eef1f4", "#7cf0c5"],
  ["Slivka", "#ffffff", "#211a35", "#6637ed"],
  ["Káva", "#241a15", "#f6ece2", "#e8a15c"],
  ["Mäta", "#f3faf7", "#12302a", "#0c8a6a"],
  ["Limetka", "#10160c", "#f1f6e9", "#b9f227"],
  ["Papier", "#ffffff", "#111111", "#111111"],
];
