/* ── STAVITEĽ WEBU — typy ────────────────────────────────────────────
   Celý web, ktorý si návštevník poskladá, je jeden objekt typu Stav.
   Nič iné sa neukladá: náhľad, zdieľaný odkaz aj stiahnutý súbor
   vznikajú z neho tou istou funkciou (vykresli.ts), takže vyzerajú
   vždy rovnako.
   ─────────────────────────────────────────────────────────────────── */

export const TYPY_SEKCII = [
  "hero", "pas", "cisla", "sluzby", "kalkulacka", "rezervacia", "galeria", "onas", "postup",
  "cennik", "premena", "tim", "vernost", "recenzie", "faq", "vyzva", "text", "kontakt",
] as const;
export type TypSekcie = (typeof TYPY_SEKCII)[number];

export type Hodnota = string | number | boolean;
export type Polozka = Record<string, Hodnota>;

export const POZADIA = ["zaklad", "plocha", "akcent", "tmave"] as const;
export type Pozadie = (typeof POZADIA)[number];

export type Sekcia = {
  id: string;
  typ: TypSekcie;
  variant: string;
  pozadie: Pozadie;
  skryta: boolean;
  data: Record<string, Hodnota>;
  /** Zoznamy položiek, napr. služby alebo otázky. */
  zoznamy: Record<string, Polozka[]>;
};

export const JAZYKY_WEBU = ["sk", "cs", "en", "de"] as const;
export type JazykWebu = (typeof JAZYKY_WEBU)[number];

export const MOTIVY = ["vlny", "obluky", "kruhy", "pasy", "kvety", "strih", "cinka", "salka", "kamene", "tanier", "izba", "karty", "tricko", "vrstvy", "naradie", "listiny"] as const;
export type Motiv = (typeof MOTIVY)[number];

/** Písmo nahraté zo súboru, vložené priamo do webu. */
export type VlastnePismo = { nazov: string; data: string };

export type Styl = {
  tema: string;
  pozadie: string;
  text: string;
  akcent: string;
  /** Druhá farba: farebné dlaždice a drobnosti. */
  akcent2: string;
  pismoNadpis: string;
  pismoText: string;
  vlastneNadpis: VlastnePismo | null;
  vlastneText: VlastnePismo | null;
  /** Kde má sekcia nadpis: nad obsahom, vedľa neho alebo v strede. */
  hlava: "nad" | "vedla" | "stred";
  karty: "plocha" | "ram" | "linky";
  obraz: "rovny" | "obly" | "obluk";
  tlacidlo: "pilulka" | "oble" | "hranate";
  zaoblenie: number;
  hustota: "tesna" | "bezna" | "vzdusna";
  /** Násobok veľkosti nadpisov, 0.8 – 1.4. */
  nadpisy: number;
  motiv: Motiv;
  /** Drobný text nad nadpisom sekcie. */
  znacka: "ziadna" | "text" | "cislo";
  /** Ako vyzerá *slovo* medzi hviezdičkami v nadpise. */
  zvyraznenie: "farba" | "obrys" | "kurziva" | "ciara";
  verzalky: boolean;
  animacie: boolean;
};

export type Firma = {
  nazov: string;
  mesto: string;
  adresa: string;
  telefon: string;
  email: string;
  logo: string;
  instagram: string;
  facebook: string;
  /** Vlastná adresa na príjem dopytov (Formspree a pod.). Prázdne = e-mail. */
  dopytyUrl: string;
  /** Sedem riadkov od pondelka: "8:00-17:00" alebo prázdne = zatvorené. */
  hodiny: string[];
};

export type Seo = { titulok: string; popis: string; adresa: string };

export type Stav = {
  v: 1;
  odbor: string;
  jazyk: JazykWebu;
  firma: Firma;
  styl: Styl;
  seo: Seo;
  /** Text tlačidla v hlavičke a kam vedie (id typu sekcie). */
  hlavicka: { tlacidlo: string; ciel: TypSekcie; menu: boolean };
  sekcie: Sekcia[];
  vlastneCss: string;
};
