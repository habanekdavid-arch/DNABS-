import type { Hodnota, Polozka, Pozadie, Sekcia, TypSekcie } from "./typy";

/* ── SCHÉMA SEKCIÍ ───────────────────────────────────────────────────
   Jediné miesto, kde je napísané, čo sekcia obsahuje. Z nej vzniká:
   1. formulár v editore,  2. kontrola uložených dát (normalizuj.ts).

   Nová sekcia = nový záznam tu + jej vykreslenie vo vykresli.ts
   + typ v typy.ts. Editor sa o ňu postará sám.
   ─────────────────────────────────────────────────────────────────── */

export type Pole = {
  k: string;
  nazov: string;
  typ: "text" | "dlhy" | "cislo" | "prepinac" | "obrazok" | "volba" | "ikona";
  pomoc?: string;
  min?: number;
  max?: number;
  volby?: [string, string][];
};
export type Zoznam = { k: string; nazov: string; jedna: string; max: number; polia: Pole[]; nova: Polozka };
export type SchemaSekcie = {
  nazov: string;
  popis: string;
  /** Kotva v adrese hotového webu a text v menu. */
  kotva: string;
  menu: Record<"sk" | "cs" | "en" | "de", string>;
  varianty: [string, string][];
  pozadie: Pozadie;
  polia: Pole[];
  zoznamy: Zoznam[];
  data: Record<string, Hodnota>;
};

const nadpis: Pole = { k: "nadpis", nazov: "Nadpis", typ: "text", pomoc: "Slovo medzi *hviezdičkami* sa zvýrazní." };
const uvod: Pole = { k: "uvod", nazov: "Krátky úvod", typ: "dlhy" };
const obrazok: Pole = { k: "obrazok", nazov: "Fotka", typ: "obrazok" };
const alt: Pole = { k: "alt", nazov: "Čo je na fotke", typ: "text", pomoc: "Prečíta ho Google aj čítačka pre nevidiacich." };

const CIELE: [string, string][] = [
  ["kalkulacka", "Kalkulačka"], ["rezervacia", "Rezervácia"], ["kontakt", "Kontakt"], ["sluzby", "Služby"], ["cennik", "Cenník"], ["galeria", "Galéria"], ["onas", "O nás"], ["postup", "Ako to prebieha"], ["premena", "Pred a po"], ["telefon", "Zavolať"],
];

export const SCHEMA: Record<TypSekcie, SchemaSekcie> = {
  hero: {
    nazov: "Úvod", popis: "Prvé, čo návštevník uvidí", kotva: "uvod", menu: { sk: "Úvod", cs: "Úvod", en: "Home", de: "Start" },
    varianty: [["rozdelene", "Text a fotka vedľa seba"], ["plne", "Fotka cez celú šírku"], ["typo", "Len veľký nadpis"], ["ramik", "Fotka pod nadpisom"], ["stred", "Text v strede fotky"], ["trojica", "Tri tvarované fotky"]],
    pozadie: "zaklad",
    polia: [
      { ...nadpis, typ: "dlhy" }, { k: "podnadpis", nazov: "Podnadpis", typ: "dlhy" },
      { k: "tlacidlo1", nazov: "Hlavné tlačidlo", typ: "text" }, { k: "ciel1", nazov: "Kam vedie", typ: "volba", volby: CIELE },
      { k: "tlacidlo2", nazov: "Druhé tlačidlo", typ: "text", pomoc: "Nechaj prázdne a nezobrazí sa." }, { k: "ciel2", nazov: "Kam vedie", typ: "volba", volby: CIELE },
      { k: "poznamka", nazov: "Drobný text pod tlačidlami", typ: "text" }, obrazok, alt,
      { k: "obrazok2", nazov: "Druhá fotka", typ: "obrazok", pomoc: "Len pri rozložení s tromi fotkami." }, { k: "obrazok3", nazov: "Tretia fotka", typ: "obrazok" },
    ],
    zoznamy: [],
    data: { nadpis: "Nadpis, ktorý povie, čo robíš", podnadpis: "", tlacidlo1: "Napíšte nám", ciel1: "kontakt", tlacidlo2: "", ciel2: "sluzby", poznamka: "", obrazok: "", alt: "", obrazok2: "", obrazok3: "" },
  },
  pas: {
    nazov: "Bežiaci pás", popis: "Slová, ktoré plynú cez web", kotva: "pas", menu: { sk: "", cs: "", en: "", de: "" },
    varianty: [["rovny", "Rovný"], ["sikmy", "Naklonený"], ["jemny", "Tenký"]], pozadie: "akcent", polia: [],
    zoznamy: [{ k: "polozky", nazov: "Slová", jedna: "slovo", max: 12, polia: [{ k: "nazov", nazov: "Text", typ: "text" }], nova: { nazov: "Nové slovo" } }],
    data: {},
  },
  cisla: {
    nazov: "Čísla", popis: "Tri až štyri fakty v rade", kotva: "cisla", menu: { sk: "", cs: "", en: "", de: "" },
    varianty: [["rad", "V rade"], ["karty", "Vo farebných kartách"]], pozadie: "zaklad", polia: [],
    zoznamy: [{ k: "polozky", nazov: "Čísla", jedna: "číslo", max: 6, polia: [{ k: "hodnota", nazov: "Číslo alebo slovo", typ: "text", pomoc: "Len to, čo vieš doložiť." }, { k: "nazov", nazov: "Čo znamená", typ: "text" }], nova: { hodnota: "0", nazov: "čo to znamená" } }],
    data: {},
  },
  sluzby: {
    nazov: "Služby", popis: "Čo ponúkaš", kotva: "sluzby", menu: { sk: "Služby", cs: "Služby", en: "Services", de: "Leistungen" },
    varianty: [["karty", "Karty"], ["zoznam", "Riadky"], ["fotky", "Karty s fotkou"], ["produkty", "Produkty s objednaním"]], pozadie: "plocha",
    polia: [nadpis, uvod],
    zoznamy: [{ k: "polozky", nazov: "Služby", jedna: "službu", max: 12, polia: [{ k: "ikona", nazov: "Ikona", typ: "ikona" }, { k: "nazov", nazov: "Názov", typ: "text" }, { k: "text", nazov: "Popis", typ: "dlhy" }, { k: "cena", nazov: "Cena", typ: "text", pomoc: "Napr. od 30 €. Nepovinné." }, obrazok, alt], nova: { ikona: "hviezda", nazov: "Nová služba", text: "Čo za to zákazník dostane.", cena: "", obrazok: "", alt: "" } }],
    data: { nadpis: "Čo pre vás urobíme", uvod: "" },
  },
  kalkulacka: {
    nazov: "Cenová kalkulačka", popis: "Zákazník si sám vypočíta cenu", kotva: "cena", menu: { sk: "Cena", cs: "Cena", en: "Price", de: "Preis" },
    varianty: [["vedla", "Výsledok vedľa"], ["pod", "Výsledok pod voľbami"]], pozadie: "zaklad",
    polia: [
      nadpis, uvod,
      { k: "otazkaTyp", nazov: "Otázka k typu", typ: "text" },
      { k: "otazkaMnozstvo", nazov: "Otázka k množstvu", typ: "text" },
      { k: "jednotka", nazov: "Jednotka", typ: "text", pomoc: "m², hod, ks, osôb…" },
      { k: "min", nazov: "Najmenej", typ: "cislo", min: 0, max: 100000 }, { k: "max", nazov: "Najviac", typ: "cislo", min: 1, max: 100000 },
      { k: "krok", nazov: "Krok", typ: "cislo", min: 1, max: 10000 }, { k: "predvolene", nazov: "Predvolené množstvo", typ: "cislo", min: 0, max: 100000 },
      { k: "zaklad", nazov: "Základ (výjazd, príprava)", typ: "cislo", min: 0, max: 1000000 },
      { k: "minCena", nazov: "Najnižšia cena zákazky", typ: "cislo", min: 0, max: 1000000 },
      { k: "mena", nazov: "Mena", typ: "volba", volby: [["€", "€"], ["Kč", "Kč"], ["$", "$"], ["£", "£"]] },
      { k: "rozptyl", nazov: "Rozpätie ceny v %", typ: "cislo", min: 0, max: 50, pomoc: "10 ukáže cenu ako „90 – 110 €“. 0 ukáže jedno číslo." },
      { k: "tlacidlo", nazov: "Tlačidlo", typ: "text" }, { k: "poznamka", nazov: "Poznámka pod cenou", typ: "text" },
    ],
    zoznamy: [
      { k: "typy", nazov: "Typy (cena za jednotku)", jedna: "typ", max: 8, polia: [{ k: "nazov", nazov: "Názov", typ: "text" }, { k: "cena", nazov: "Cena za jednotku", typ: "cislo", min: 0, max: 1000000 }], nova: { nazov: "Nový typ", cena: 1 } },
      { k: "doplnky", nazov: "Doplnky", jedna: "doplnok", max: 12, polia: [{ k: "nazov", nazov: "Názov", typ: "text" }, { k: "cena", nazov: "Cena", typ: "cislo", min: 0, max: 1000000 }, { k: "zaJednotku", nazov: "Cena je za jednotku", typ: "prepinac" }], nova: { nazov: "Nový doplnok", cena: 10, zaJednotku: false } },
    ],
    data: { nadpis: "Koľko to bude stáť?", uvod: "", otazkaTyp: "Čo potrebujete?", otazkaMnozstvo: "Aký rozsah?", jednotka: "m²", min: 10, max: 300, krok: 5, predvolene: 60, zaklad: 0, minCena: 0, mena: "€", rozptyl: 10, tlacidlo: "Poslať dopyt s touto cenou", poznamka: "Orientačná cena. Presnú vám potvrdíme po obhliadke." },
  },
  rezervacia: {
    nazov: "Rezervácia termínu", popis: "Výber dňa a hodiny", kotva: "rezervacia", menu: { sk: "Rezervácia", cs: "Rezervace", en: "Booking", de: "Termin" },
    varianty: [["vedla", "Text vedľa kalendára"], ["pod", "Kalendár pod textom"]], pozadie: "plocha",
    polia: [nadpis, uvod, { k: "trvanie", nazov: "Dĺžka termínu v minútach", typ: "cislo", min: 10, max: 480 }, { k: "dni", nazov: "Koľko dní dopredu", typ: "cislo", min: 3, max: 42 }, { k: "tlacidlo", nazov: "Tlačidlo", typ: "text" }, { k: "poznamka", nazov: "Poznámka", typ: "text" }],
    zoznamy: [{ k: "polozky", nazov: "Na čo sa dá objednať", jedna: "možnosť", max: 12, polia: [{ k: "nazov", nazov: "Názov", typ: "text" }], nova: { nazov: "Nová možnosť" } }],
    data: { nadpis: "Vyberte si termín", uvod: "", trvanie: 60, dni: 14, tlacidlo: "Požiadať o termín", poznamka: "Termín platí, keď vám ho potvrdíme." },
  },
  galeria: {
    nazov: "Galéria", popis: "Fotky tvojej práce", kotva: "galeria", menu: { sk: "Galéria", cs: "Galerie", en: "Gallery", de: "Galerie" },
    varianty: [["mozaika", "Mozaika"], ["mriezka", "Rovnaké štvorce"], ["pas", "Posuvný pás"]], pozadie: "zaklad",
    polia: [nadpis, uvod],
    zoznamy: [{ k: "polozky", nazov: "Fotky", jedna: "fotku", max: 24, polia: [obrazok, alt, { k: "popis", nazov: "Popisok", typ: "text" }], nova: { obrazok: "", alt: "", popis: "" } }],
    data: { nadpis: "Z našej práce", uvod: "" },
  },
  onas: {
    nazov: "O nás", popis: "Kto za firmou stojí", kotva: "o-nas", menu: { sk: "O nás", cs: "O nás", en: "About", de: "Über uns" },
    varianty: [["vlavo", "Fotka vľavo"], ["vpravo", "Fotka vpravo"], ["bez", "Bez fotky"]], pozadie: "zaklad",
    polia: [nadpis, { k: "text", nazov: "Text", typ: "dlhy", pomoc: "Prázdny riadok začne nový odsek." }, { k: "podpis", nazov: "Podpis", typ: "text" }, obrazok, alt], zoznamy: [],
    data: { nadpis: "Kto sme", text: "", podpis: "", obrazok: "", alt: "" },
  },
  postup: {
    nazov: "Ako to prebieha", popis: "Kroky spolupráce", kotva: "postup", menu: { sk: "Ako to funguje", cs: "Jak to funguje", en: "How it works", de: "Ablauf" },
    varianty: [["rad", "Vedľa seba"], ["pod", "Pod sebou"]], pozadie: "plocha", polia: [nadpis, uvod],
    zoznamy: [{ k: "polozky", nazov: "Kroky", jedna: "krok", max: 8, polia: [{ k: "nazov", nazov: "Názov", typ: "text" }, { k: "text", nazov: "Popis", typ: "dlhy" }], nova: { nazov: "Ďalší krok", text: "Čo sa v ňom stane." } }],
    data: { nadpis: "Ako to prebieha", uvod: "" },
  },
  cennik: {
    nazov: "Cenník", popis: "Balíky alebo zoznam cien", kotva: "cennik", menu: { sk: "Cenník", cs: "Ceník", en: "Pricing", de: "Preise" },
    varianty: [["zoznam", "Zoznam cien"], ["baliky", "Balíky vedľa seba"], ["menu", "Menu s kategóriami"]], pozadie: "zaklad", polia: [nadpis, uvod, { k: "poznamka", nazov: "Poznámka", typ: "text" }],
    zoznamy: [{ k: "polozky", nazov: "Položky", jedna: "položku", max: 40, polia: [{ k: "nazov", nazov: "Názov", typ: "text" }, { k: "cena", nazov: "Cena", typ: "text" }, { k: "text", nazov: "Čo obsahuje", typ: "dlhy", pomoc: "Pri balíkoch každý riadok = jeden bod." }, { k: "skupina", nazov: "Kategória", typ: "text", pomoc: "Pri menu, napr. Pizza alebo Nápoje." }, { k: "zvyraznit", nazov: "Zvýrazniť", typ: "prepinac" }], nova: { nazov: "Nová položka", cena: "0 €", text: "", skupina: "", zvyraznit: false } }],
    data: { nadpis: "Cenník", uvod: "", poznamka: "" },
  },
  premena: {
    nazov: "Pred a po", popis: "Posuvník medzi dvoma fotkami", kotva: "premena", menu: { sk: "Premeny", cs: "Proměny", en: "Before & after", de: "Vorher & nachher" },
    varianty: [["siroka", "Široká"], ["uzka", "Užšia"]], pozadie: "zaklad",
    polia: [nadpis, uvod, { k: "obrazok", nazov: "Fotka pred", typ: "obrazok" }, { k: "obrazok2", nazov: "Fotka po", typ: "obrazok", pomoc: "Najlepšie z rovnakého miesta." }, alt, { k: "pred", nazov: "Popis vľavo", typ: "text" }, { k: "po", nazov: "Popis vpravo", typ: "text" }], zoznamy: [],
    data: { nadpis: "Ten istý priestor", uvod: "", obrazok: "", obrazok2: "", alt: "", pred: "Pred", po: "Po" },
  },
  tim: {
    nazov: "Tím", popis: "Ľudia, ktorých zákazník stretne", kotva: "tim", menu: { sk: "Tím", cs: "Tým", en: "Team", de: "Team" },
    varianty: [["karty", "Veľké fotky"], ["male", "Malé fotky"]], pozadie: "zaklad", polia: [nadpis, uvod],
    zoznamy: [{ k: "polozky", nazov: "Ľudia", jedna: "človeka", max: 12, polia: [{ k: "nazov", nazov: "Meno", typ: "text" }, { k: "text", nazov: "Čo robí", typ: "text" }, obrazok, alt], nova: { nazov: "Meno", text: "Čo robí", obrazok: "", alt: "" } }],
    data: { nadpis: "Kto sa o vás postará", uvod: "" },
  },
  vernost: {
    nazov: "Vernostná karta", popis: "Pečiatky a odmena", kotva: "vernost", menu: { sk: "Karta", cs: "Karta", en: "Loyalty", de: "Karte" },
    varianty: [["vpravo", "Karta vpravo"], ["vlavo", "Karta vľavo"]], pozadie: "plocha",
    polia: [nadpis, uvod, { k: "pocet", nazov: "Počet pečiatok", typ: "cislo", min: 4, max: 12 }, { k: "karta", nazov: "Nápis na karte", typ: "text" }, { k: "odmena", nazov: "Odmena", typ: "text" }], zoznamy: [],
    data: { nadpis: "Deväť káv. Desiata je od nás.", uvod: "Kartičku dostanete pri prvom nákupe.", pocet: 10, karta: "Vernostná karta", odmena: "Zadarmo" },
  },
  recenzie: {
    nazov: "Recenzie", popis: "Len skutočné slová zákazníkov", kotva: "recenzie", menu: { sk: "Recenzie", cs: "Recenze", en: "Reviews", de: "Bewertungen" },
    varianty: [["karty", "Karty"], ["velka", "Jedna veľká"]], pozadie: "plocha", polia: [nadpis, { k: "odkaz", nazov: "Odkaz na Google recenzie", typ: "text" }],
    zoznamy: [{ k: "polozky", nazov: "Recenzie", jedna: "recenziu", max: 12, polia: [{ k: "text", nazov: "Čo zákazník napísal", typ: "dlhy", pomoc: "Vlož skutočnú recenziu. Vymyslené sú klamlivá reklama." }, { k: "meno", nazov: "Meno", typ: "text" }, { k: "zdroj", nazov: "Odkiaľ je", typ: "text", pomoc: "Napr. Google, máj 2026" }], nova: { text: "", meno: "", zdroj: "" } }],
    data: { nadpis: "Čo hovoria zákazníci", odkaz: "" },
  },
  faq: {
    nazov: "Časté otázky", popis: "Odpovede vopred", kotva: "otazky", menu: { sk: "Otázky", cs: "Otázky", en: "FAQ", de: "Fragen" },
    varianty: [["rozbalovacie", "Rozbaľovacie"], ["otvorene", "Všetky otvorené"]], pozadie: "zaklad", polia: [nadpis, uvod],
    zoznamy: [{ k: "polozky", nazov: "Otázky", jedna: "otázku", max: 20, polia: [{ k: "otazka", nazov: "Otázka", typ: "text" }, { k: "odpoved", nazov: "Odpoveď", typ: "dlhy" }], nova: { otazka: "Nová otázka?", odpoved: "Odpoveď." } }],
    data: { nadpis: "Na čo sa nás pýtate", uvod: "" },
  },
  vyzva: {
    nazov: "Výzva", popis: "Veľký pás s tlačidlom", kotva: "vyzva", menu: { sk: "", cs: "", en: "", de: "" },
    varianty: [["pas", "Cez celú šírku"], ["karta", "V rámiku"]], pozadie: "akcent",
    polia: [nadpis, { k: "text", nazov: "Text", typ: "dlhy" }, { k: "tlacidlo", nazov: "Tlačidlo", typ: "text" }, { k: "ciel", nazov: "Kam vedie", typ: "volba", volby: CIELE }], zoznamy: [],
    data: { nadpis: "Ozvite sa nám", text: "", tlacidlo: "Napísať", ciel: "kontakt" },
  },
  text: {
    nazov: "Voľný text", popis: "Čokoľvek ďalšie", kotva: "text", menu: { sk: "", cs: "", en: "", de: "" },
    varianty: [["uzky", "Úzky stĺpec"], ["dva", "Dva stĺpce"]], pozadie: "zaklad", polia: [nadpis, { k: "text", nazov: "Text", typ: "dlhy", pomoc: "Prázdny riadok začne nový odsek." }], zoznamy: [],
    data: { nadpis: "Nadpis", text: "Tu napíš, čo potrebuješ." },
  },
  kontakt: {
    nazov: "Kontakt", popis: "Formulár, adresa a hodiny", kotva: "kontakt", menu: { sk: "Kontakt", cs: "Kontakt", en: "Contact", de: "Kontakt" },
    varianty: [["formular", "S formulárom"], ["udaje", "Len údaje"]], pozadie: "tmave",
    polia: [nadpis, uvod, { k: "tlacidlo", nazov: "Tlačidlo formulára", typ: "text" }, { k: "mapa", nazov: "Odkaz na mapu", typ: "prepinac" }, { k: "ukazHodiny", nazov: "Otváracie hodiny", typ: "prepinac" }], zoznamy: [],
    data: { nadpis: "Ozvite sa", uvod: "", tlacidlo: "Odoslať správu", mapa: true, ukazHodiny: true },
  },
};

let poradie = 0;
/** Krátke jedinečné id. Nie je tajné, slúži len na rozlíšenie sekcií. */
export const noveId = () => `s${Date.now().toString(36)}${(poradie++).toString(36)}`;

export function novaSekcia(typ: TypSekcie, uprav: Partial<Omit<Sekcia, "typ" | "id">> = {}): Sekcia {
  const s = SCHEMA[typ];
  return {
    id: noveId(), typ,
    variant: uprav.variant ?? s.varianty[0][0],
    pozadie: uprav.pozadie ?? s.pozadie,
    skryta: uprav.skryta ?? false,
    data: { ...s.data, ...uprav.data },
    zoznamy: Object.fromEntries(s.zoznamy.map((z) => [z.k, (uprav.zoznamy?.[z.k] ?? [{ ...z.nova }]).map((x) => ({ ...z.nova, ...x }))])),
  };
}
