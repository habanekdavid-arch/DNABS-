import type { Styl } from "./typy";

/* ── PÍSMA ───────────────────────────────────────────────────────────
   Všetky majú slovenské znaky. Načítavajú sa z fonts.bunny.net, ktorý
   neukladá IP adresy návštevníkov — kvôli GDPR nie z Google Fonts.
   ─────────────────────────────────────────────────────────────────── */
export type Pismo = { id: string; nazov: string; rodina: string; rezy: string; vaha: number; preklad: number; druh: "nadpis" | "text" | "oboje" };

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
];
export const pismo = (id: string) => PISMA.find((x) => x.id === id) ?? PISMA[8];

/* ── TÉMY ────────────────────────────────────────────────────────────
   Téma je len východzie nastavenie štýlu. Čokoľvek z nej sa dá v editore
   prebiť jednotlivo.
   ─────────────────────────────────────────────────────────────────── */
export type Tema = { id: string; nazov: string; popis: string; styl: Styl };

const t = (id: string, nazov: string, popis: string, s: Omit<Styl, "tema" | "animacie">): Tema => ({
  id, nazov, popis, styl: { ...s, tema: id, animacie: true },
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
export const tema = (id: string) => TEMY.find((x) => x.id === id) ?? TEMY[0];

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
