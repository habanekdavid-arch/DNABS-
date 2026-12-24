/* ══════════════════════════════════════════════════════════════════════
   OBSAH VRCHNEJ ČASTI WEBU — navigácia, hero a koláž realizácií.

   Toto je jediný súbor, ktorý treba upravovať. Mení sa tu text, farby,
   odkazy aj rozloženie kariet v koláži.

   Obrázky sa nahrávajú do  public/realizacie/  ako PNG a odkazuje sa
   na ne cestou "/realizacie/nazov-suboru.png". Sú tam už zástupné PNG
   so správnymi rozmermi — stačí ich prepísať vlastnými pod rovnakým
   názvom a v tomto súbore netreba meniť nič.
   ══════════════════════════════════════════════════════════════════════ */

import type { Lang, Preklad } from "@/lib/jazyky";

/* ── NAVIGÁCIA ──────────────────────────────────────────────────────────
   Odkazy musia sedieť so sekciami, ktoré na stránke naozaj sú.
   Aktuálne existujú: #sluzby #ako-to-funguje #realizacia #spolupraca
   #navrh #referencie #faq #kontakt
   Plus samostatné stránky /o-nas a /stavitel.

   Každý nápis je vo všetkých jazykoch webu (sk, cs, en, hu, de) — keď
   niektorý chýba, TypeScript zahlási chybu.
   ─────────────────────────────────────────────────────────────────────── */

export const NAV_LINKS: { label: Preklad; href: string }[] = [
  { label: { sk: "Služby", cs: "Služby", en: "Services", hu: "Szolgáltatások", de: "Leistungen" }, href: "#sluzby" },
  { label: { sk: "Ako to funguje", cs: "Jak to funguje", en: "How it works", hu: "Hogyan működik", de: "So funktioniert's" }, href: "#ako-to-funguje" },
  { label: { sk: "Realizácie", cs: "Realizace", en: "Our work", hu: "Munkáink", de: "Projekte" }, href: "#realizacia" },
  { label: { sk: "Postav si web", cs: "Postav si web", en: "Build your site", hu: "Építs weboldalt", de: "Website bauen" }, href: "/stavitel" },
  { label: { sk: "O nás", cs: "O nás", en: "About", hu: "Rólunk", de: "Über uns" }, href: "/o-nas" },
  /* POZOR: vlastný blog zatiaľ neexistuje, odkaz vedie na /o-nas — rovnako
     ako v pätičke a v navigácii podstránok. Keď blog vznikne, stačí tu
     prepísať adresu na /blog. */
  { label: { sk: "Blog", cs: "Blog", en: "Blog", hu: "Blog", de: "Blog" }, href: "/o-nas" },
];

export const NAV_CTA: { label: Preklad; href: string } = {
  label: { sk: "Začať projekt", cs: "Začít projekt", en: "Start a project", hu: "Projekt indítása", de: "Projekt starten" },
  href: "#kontakt",
};

/** Logo v navigácii. Nahrajte SVG do public/ a cestu zadajte sem.
 *  Kým je prázdne, zobrazí sa nápis DNABS. */
export const NAV_LOGO = "/logo.svg";

/* ── HERO ───────────────────────────────────────────────────────────── */

export const HERO: { nadpis: Record<Lang, string[]>; podnadpis: Preklad; tlacidlo: { label: Preklad; href: string } } = {
  /** Každý riadok zvlášť — tu sa rozhoduje, kde sa nadpis zalomí.
   *  Vypisuje sa veľkými písmenami vo fialovej z loga, aj keď sú tu malé.
   *  Riadok držte do ~19 znakov, inak sa na notebooku zalomí na tri. */
  nadpis: {
    sk: ["Spolu tvoríme veci,", "ktoré majú hodnotu."],
    cs: ["Spolu tvoříme věci,", "které mají hodnotu."],
    en: ["We build things", "that have value."],
    hu: ["Együtt alkotunk", "értékes dolgokat."],
    de: ["Wir schaffen Dinge,", "die Wert haben."],
  },
  /** Jedna veta pod nadpisom — čo DNABS robí. */
  podnadpis: {
    sk: "Weby, aplikácie a AI automatizácie, ktoré vám každý deň ušetria prácu.",
    cs: "Weby, aplikace a AI automatizace, které vám každý den ušetří práci.",
    en: "Websites, apps and AI automation that save you work every single day.",
    hu: "Weboldalak, alkalmazások és AI automatizáció, amelyek minden nap munkát spórolnak Önnek.",
    de: "Websites, Apps und KI-Automatisierung, die Ihnen jeden Tag Arbeit sparen.",
  },
  /** Jediné tlačidlo pod nadpisom — vedie na kontaktný formulár.
   *  Vypisuje sa veľkými písmenami, aj keď sú tu malé. */
  tlacidlo: {
    label: { sk: "Začať projekt", cs: "Začít projekt", en: "Start a project", hu: "Projekt indítása", de: "Projekt starten" },
    href: "#kontakt",
  },
};

/* ── KOLÁŽ REALIZÁCIÍ ───────────────────────────────────────────────────

   Každý projekt je jedna „vrstva" koláže. Prepína sa šípkami alebo sa
   po 6,5 sekundy prepne sám. Kliknutie na notebook otvorí stránku
   s prezentáciou projektu na /realizacie/<slug>.

   Súradnice kariet (x, y, w, h) sú v pixeloch na návrhovej ploche
   1000 × 640 px. Tá sa celá zmenší podľa veľkosti okna, takže
   rozloženie ostane rovnaké na každej obrazovke.

   Typy kariet:
     { typ: "obrazok",  src, alt }          — fotka alebo grafika
     { typ: "video",    src, poster, alt }  — video s play tlačidlom
     { typ: "logo",     src, alt }          — logo klienta, bez rámu
     { typ: "stitok",   text }              — sklenený štítok, text vo všetkých jazykoch
     { typ: "notebook", screenshot, alt }   — 3D notebook so screenshotom

   Notebook má byť v každom projekte najviac jeden.
   ─────────────────────────────────────────────────────────────────────── */

export type KartaKolaze =
  | { typ: "obrazok"; x: number; y: number; w: number; h: number; z?: number; rot?: number; src: string; alt: string }
  | { typ: "video"; x: number; y: number; w: number; h: number; z?: number; rot?: number; src: string; poster?: string; alt: string }
  | { typ: "logo"; x: number; y: number; w: number; h: number; z?: number; rot?: number; src: string; alt: string }
  | { typ: "stitok"; x: number; y: number; z?: number; rot?: number; text: Preklad }
  | { typ: "notebook"; x: number; y: number; z?: number; rot?: number; screenshot: string; alt: string };

/** Jedna ukážka na stránke projektu — obrázok s popisom. */
export type UkazkaProjektu = { src: string; alt: string; popis?: string };

export type Projekt = {
  /** Časť adresy: /realizacie/<slug>. Iba malé písmená a pomlčky. */
  slug: string;
  nazov: string;
  /** Farba panela značky. Pokojne firemná farba klienta. */
  farba: string;
  /** Adresa živého webu — otvorí sa zo stránky projektu. */
  href: string;
  /** Kam vedie kliknutie na notebook. Prázdne = stránka projektu
   *  /realizacie/<slug>. Dá sa sem dať aj plná adresa (https://…). */
  klikNa?: string;
  /** Logo klienta — priehľadné SVG alebo PNG. Nepovinné. */
  logo?: string;
  /** Krátky riadok pod logom, napr. "2026 — Web a branding". */
  popis: string;
  /** Veta do koláže vedľa realizácie. */
  tagline: string;
  /** Odstavce na stránke projektu. */
  text: string[];
  /** Čo sme pre klienta spravili — odrážky. */
  sluzby: string[];
  /** Ukážky na stránke projektu. Sem pribúdajú nahraté obrázky. */
  ukazky: UkazkaProjektu[];
  karty: KartaKolaze[];
  /** Kým projekt nie je doplnený, nastavte true — nezobrazí sa v koláži,
   *  jeho stránka /realizacie/<slug> neexistuje a nie je ani v sitemape.
   *  Keď sú obrázky a texty hotové, riadok stačí zmazať. */
  skryty?: boolean;
};

const VSETKY_PROJEKTY: Projekt[] = [
  /* Prvá karta v koláži nie je realizácia pre klienta, ale náš vlastný
     staviteľ webov — chceme ho mať hneď na očiach. Kliknutie preto nevedie
     na stránku projektu, ale rovno do staviteľa (klikNa).
     Notebook aj mobil sú naša vyrobená grafika (nie screenshot klientovho
     webu): 1600 × 1000 do notebooku a 540 × 1080 na mobil, teda presne 1 : 2,
     aby sa na kartičke 165 × 330 nič neorezalo. Zdroj SVG nie je v repe —
     obrázky sa prekresľujú ručne, keď sa zmení nápis. */
  {
    slug: "postav-si-web",
    nazov: "Postav si web",
    /* Firemná oranžová DNABS — je to naša vlastná vec, nie klientova. */
    farba: "#FF5A01",
    href: "/stavitel",
    klikNa: "/stavitel",
    popis: "Staviteľ webov DNABS",
    tagline: "Vytvor si svoj vlastný web — vyber koncept, prepíš texty, zmeň farby. Bez registrácie, priamo v prehliadači.",
    text: [
      "Staviteľ webov je naša vlastná vec. Na stránke /stavitel si návštevník poskladá web pre svoju firmu: vyberie si koncept, doplní údaje a texty, prepíše nadpisy, vloží fotky a zmení farby aj písmo.",
      "Hotový návrh vie ukázať komukoľvek odkazom a poslať nám ho ako dopyt. Nepotrebuje na to registráciu ani nič inštalovať — všetko beží v prehliadači.",
    ],
    sluzby: [
      "Editor webu priamo v prehliadači",
      "Hotové koncepty a vzorové texty pre viacero odborov",
      "Zdieľanie návrhu odkazom",
      "Náhľad na počítači, tablete aj mobile",
    ],
    ukazky: [],
    karty: [
      // Notebook s nápisom „Vytvor si svoj vlastný web“.
      { typ: "notebook", x: 20, y: 165, z: 90, rot: -3, screenshot: "/realizacie/stavitel-web.webp", alt: "Staviteľ webov DNABS — vytvor si svoj vlastný web" },

      /* Mobil vpravo, v pomere 1 : 2 ako samotný obrázok. */
      { typ: "obrazok", x: 735, y: 300, w: 165, h: 330, z: 120, rot: -2, src: "/realizacie/stavitel-mobil.webp", alt: "Staviteľ webov DNABS na mobile" },

      { typ: "stitok", x: 430, y: 118, z: 150, rot: -2, text: { sk: "Postav si web sám", cs: "Postav si web sám", en: "Build it yourself", hu: "Építsd meg magad", de: "Selbst bauen" } },
      { typ: "stitok", x: 455, y: 385, z: 150, rot: 3, text: { sk: "Bez registrácie", cs: "Bez registrace", en: "No sign-up", hu: "Regisztráció nélkül", de: "Ohne Anmeldung" } },
    ],
  },
  {
    slug: "4from-media",
    nazov: "4FROM MEDIA",
    /* Čierna, nie firemná oranžová: 4from robia svetelnú reklamu a tá
       je vidieť na tmavom. Navyše #FFAE00 už majú ROZSVIEŤTO aj
       VYTLAČTO 3D a tri rovnaké panely v koláži splývajú. */
    farba: "#0A0A0A",
    href: "https://www.4from.media",
    klikNa: "https://www.4from.media",
    logo: "/realizacie/4from-media-logo.svg",
    popis: "2026 — Web a video",
    tagline: "Výroba svetelnej reklamy — web s realizáciami, cenníkovou kalkulačkou aj dopytovým formulárom.",
    text: [],                       // TODO: odstavce na stránku projektu
    sluzby: [],                     // TODO: čo sme pre klienta spravili
    ukazky: [],                     // TODO: obrázky do galérie
    karty: [
      /* Pozor pri posúvaní: čierny panel zaberá len x 356 – 663 z plochy
         1000 × 640, nie celú pravú polovicu. */

      // Notebook so živým webom, ako pri ostatných realizáciách.
      { typ: "notebook", x: 16, y: 196, z: 90, rot: -3, screenshot: "/realizacie/4from-web.jpg", alt: "Web 4FROM MEDIA — reklamná agentúra a výroba reklamy" },

      /* Logo levituje nad notebookom, vľavo mimo čiernej plochy —
         preto čierna verzia, nie biela. */
      { typ: "logo", x: 42, y: 78, w: 230, h: 81, z: 160, rot: -2, src: "/realizacie/4from-media-logo.svg", alt: "Logo 4FROM MEDIA" },

      /* Video je naše — robili sme ho ku klientovej realizácii. Je na
         výšku 9 : 16, tak je aj kartička v tomto pomere, nech sa nič
         neoreže. Originál mal 22 MB a 1080 × 1920; na kartičku širokú
         asi 170 px to je zbytočné, preto je prepočítané na 540 px bez
         zvuku — v koláži je video aj tak stlmené. */
      { typ: "video", x: 622, y: 126, w: 180, h: 320, z: 150, rot: 3, src: "/realizacie/4from-1.mp4", poster: "/realizacie/4from-1.webp", alt: "4FROM MEDIA — svetelné logo Mestskej polície" },

      { typ: "obrazok", x: 596, y: 468, w: 304, h: 181, z: 120, rot: -2, src: "/realizacie/4from-2.jpg", alt: "4FROM MEDIA — sekcia realizácií vo videu" },
      { typ: "obrazok", x: 236, y: 486, w: 206, h: 155, z: 130, rot: 2, src: "/realizacie/4from-3.jpg", alt: "4FROM MEDIA — prehľad služieb" },

      { typ: "stitok", x: 470, y: 96, z: 160, rot: -2, text: { sk: "Nový web", cs: "Nový web", en: "New website", hu: "Új weboldal", de: "Neue Website" } },
      { typ: "stitok", x: 404, y: 392, z: 160, rot: 3, text: { sk: "Web aj videá", cs: "Web i videa", en: "Website and video", hu: "Weboldal és videó", de: "Website und Video" } },
    ],
  },
  {
    slug: "clever",
    nazov: "CLEVER",
    farba: "#E4191F",
    href: "https://clever.sk",
    // Prezentačná stránka projektu — klik na notebook ide rovno sem,
    // cez /realizacie/clever sa už neprechádza.
    klikNa: "https://claude.ai/artifact/UZeSfxNY5a2JzXvKvFm4Dn",
    logo: "/realizacie/clever-logo.svg",
    popis: "2026 — Branding a web",
    tagline: "AI asistentka, ktorá pomáha seniorom zvládnuť moderný telefón.",
    text: [
      "Lekár, banka aj vnúčatá sú dnes v aplikácii. Menu, skratky a cudzie slová ale vytvárajú strach — a rodina nemôže byť pri telefóne vždy.",
      "CLEVER je trpezlivá asistentka vo vrecku. Počúva, ukáže na obrazovke, kam ťuknúť, a počká. Toľkokrát, koľkokrát treba — pokojne a po slovensky.",
      "Logo sme postavili na pevných verzálkach pre istotu a čitateľnosť. Mozog namiesto písmena nesie inteligenciu — jednoducho, bez technického chladu. Písmo Outfit má veľké otvory, takže zostáva čitateľné aj pri slabšom zraku.",
      "Web vedie návštevníka 3D scrollom a sticky príbehom až k živému demu, kde si znak priamo ukáže, kam na mobile ťuknúť. Samostatná podstránka potom prevedie inštaláciou — aj na diaľku, do telefónu rodičov.",
    ],
    sluzby: [
      "Vizuálna identita",
      "Logo a znak",
      "Farby a typografia",
      "Dizajn a vývoj webu",
      "Interaktívne demo produktu",
    ],
    ukazky: [
      { src: "/realizacie/clever-galeria-1.png", alt: "Logo CLEVER — wordmark a znak", popis: "Logo — wordmark a znak" },
      { src: "/realizacie/clever-galeria-2.png", alt: "Živé demo na webe CLEVER", popis: "Živé demo priamo na webe" },
      { src: "/realizacie/clever-galeria-3.png", alt: "Podstránka na stiahnutie aplikácie", popis: "Podstránka na stiahnutie" },
    ],
    karty: [
      { typ: "logo", x: 42, y: 84, w: 230, h: 36, z: 140, rot: -2, src: "/realizacie/clever-logo-cervene.svg", alt: "Logo CLEVER" },
      { typ: "notebook", x: 20, y: 165, z: 90, rot: -3, screenshot: "/realizacie/clever-web.png", alt: "Web CLEVER" },
      // miesto 1 — siroke (320×205), lezi na farebnom paneli
      { typ: "obrazok", x: 600, y: 55, w: 320, h: 205, z: 150, rot: 3, src: "/realizacie/clever-1.png", alt: "CLEVER — podstránka na stiahnutie aplikácie" },
      // miesto 2 — vysoke (250×330)
      { typ: "obrazok", x: 735, y: 300, w: 250, h: 330, z: 120, rot: -2, src: "/realizacie/clever-2.png", alt: "CLEVER — web na mobile" },
      // miesto 3 — male (215×150)
      { typ: "obrazok", x: 410, y: 470, w: 215, h: 150, z: 100, rot: 2, src: "/realizacie/clever-3.png", alt: "CLEVER — sekcia Postráži pred podvodom" },
      { typ: "stitok", x: 430, y: 118, z: 150, rot: -2, text: { sk: "Nový web", cs: "Nový web", en: "New website", hu: "Új weboldal", de: "Neue Website" } },
      { typ: "stitok", x: 455, y: 385, z: 150, rot: 3, text: { sk: "Identita značky", cs: "Identita značky", en: "Brand identity", hu: "Arculat", de: "Markenidentität" } },
    ],
  },
  {
    slug: "rozsvietto",
    nazov: "ROZSVIEŤTO",
    farba: "#FFAE00",               // žltá z loga
    href: "https://www.rozsvietto.sk",
    // Klik na notebook vedie rovno na živý web klienta.
    klikNa: "https://www.rozsvietto.sk",
    logo: "/realizacie/rozsvietto-logo.svg",
    popis: "2026 — Web",
    tagline: "Konfigurátor svetelných nápisov — v 3D náhľade hneď vidíte, ako bude text vyzerať na stene.",
    text: [],                       // TODO: odstavce na stránku projektu
    sluzby: [],                     // TODO: čo sme pre klienta spravili
    ukazky: [],                     // TODO: obrázky do galérie
    karty: [
      // Logo levituje mimo žltej plochy — panel začína až na x = 320.
      { typ: "logo", x: 42, y: 84, w: 220, h: 59, z: 140, rot: -2, src: "/realizacie/rozsvietto-logo.svg", alt: "Logo ROZSVIEŤTO" },
      { typ: "notebook", x: 20, y: 165, z: 90, rot: -3, screenshot: "/realizacie/rozsvietto-web.png", alt: "Web ROZSVIEŤTO — 3D konfigurátor svetelných nápisov" },
      // miesto 1 — v pomere 4:3, lezi na zltom paneli
      { typ: "obrazok", x: 600, y: 55, w: 320, h: 240, z: 150, rot: 3, src: "/realizacie/rozsvietto-1.png", alt: "ROZSVIEŤTO — ako to funguje" },
      // miesto 2 — vysoke (250x300)
      { typ: "obrazok", x: 735, y: 330, w: 250, h: 300, z: 120, rot: -2, src: "/realizacie/rozsvietto-2.png", alt: "ROZSVIEŤTO — konfigurátor na mobile" },
      // miesto 3 — male (215x150)
      { typ: "obrazok", x: 410, y: 470, w: 215, h: 150, z: 100, rot: 2, src: "/realizacie/rozsvietto-3.png", alt: "ROZSVIEŤTO — blog" },
      { typ: "stitok", x: 430, y: 118, z: 150, rot: -2, text: { sk: "Nový web", cs: "Nový web", en: "New website", hu: "Új weboldal", de: "Neue Website" } },
      { typ: "stitok", x: 455, y: 385, z: 150, rot: 3, text: { sk: "3D konfigurátor", cs: "3D konfigurátor", en: "3D configurator", hu: "3D konfigurátor", de: "3D-Konfigurator" } },
    ],
  },
  {
    slug: "mnam",
    skryty: true,                   // nedoplnený — zatiaľ skrytý
    nazov: "MŇAM",
    farba: "#404EE6",              // TODO: firemná farba klienta
    href: "",                       // TODO: adresa živého webu
    klikNa: "",                     // TODO: kam vedie klik na notebook (prázdne = stránka projektu)
    logo: "",                       // TODO: /realizacie/mnam-logo.svg
    popis: "2026 — Web",            // TODO
    tagline: "",                    // TODO: jedna veta o projekte
    text: [],                       // TODO: odstavce na stránku projektu
    sluzby: [],                     // TODO: čo ste pre klienta spravili
    ukazky: [],                     // TODO: obrázky do galérie
    karty: [
      { typ: "notebook", x: 20, y: 165, z: 90, rot: -3, screenshot: "/realizacie/mnam-web.png", alt: "Web MŇAM" },
      // miesto 1 — siroke (320×205), lezi na farebnom paneli
      { typ: "obrazok", x: 600, y: 55, w: 320, h: 205, z: 150, rot: 3, src: "/realizacie/mnam-1.png", alt: "MŇAM — ukážka 1" },
      // miesto 2 — vysoke (250×330)
      { typ: "obrazok", x: 735, y: 300, w: 250, h: 330, z: 120, rot: -2, src: "/realizacie/mnam-2.png", alt: "MŇAM — ukážka 2" },
      // miesto 3 — male (215×150)
      { typ: "obrazok", x: 410, y: 470, w: 215, h: 150, z: 100, rot: 2, src: "/realizacie/mnam-3.png", alt: "MŇAM — ukážka 3" },
      { typ: "stitok", x: 430, y: 118, z: 150, rot: -2, text: { sk: "Nový web", cs: "Nový web", en: "New website", hu: "Új weboldal", de: "Neue Website" } },
      { typ: "stitok", x: 455, y: 385, z: 150, rot: 3, text: { sk: "Foto produktov", cs: "Foto produktů", en: "Product photos", hu: "Termékfotók", de: "Produktfotos" } },
    ],
  },
  {
    slug: "happyhour",
    skryty: true,                   // nedoplnený — zatiaľ skrytý
    nazov: "HAPPYHOUR",
    farba: "#FF5A1F",              // TODO: firemná farba klienta
    href: "",                       // TODO: adresa živého webu
    klikNa: "",                     // TODO: kam vedie klik na notebook (prázdne = stránka projektu)
    logo: "",                       // TODO: /realizacie/happyhour-logo.svg
    popis: "2026 — Web",            // TODO
    tagline: "",                    // TODO: jedna veta o projekte
    text: [],                       // TODO: odstavce na stránku projektu
    sluzby: [],                     // TODO: čo ste pre klienta spravili
    ukazky: [],                     // TODO: obrázky do galérie
    karty: [
      { typ: "notebook", x: 20, y: 165, z: 90, rot: -3, screenshot: "/realizacie/happyhour-web.png", alt: "Web HAPPYHOUR" },
      // miesto 1 — siroke (320×205), lezi na farebnom paneli
      { typ: "obrazok", x: 600, y: 55, w: 320, h: 205, z: 150, rot: 3, src: "/realizacie/happyhour-1.png", alt: "HAPPYHOUR — ukážka 1" },
      // miesto 2 — vysoke (250×330)
      { typ: "obrazok", x: 735, y: 300, w: 250, h: 330, z: 120, rot: -2, src: "/realizacie/happyhour-2.png", alt: "HAPPYHOUR — ukážka 2" },
      // miesto 3 — male (215×150)
      { typ: "obrazok", x: 410, y: 470, w: 215, h: 150, z: 100, rot: 2, src: "/realizacie/happyhour-3.png", alt: "HAPPYHOUR — ukážka 3" },
      { typ: "stitok", x: 430, y: 118, z: 150, rot: -2, text: { sk: "Nový web", cs: "Nový web", en: "New website", hu: "Új weboldal", de: "Neue Website" } },
      { typ: "stitok", x: 455, y: 385, z: 150, rot: 3, text: { sk: "Foto produktov", cs: "Foto produktů", en: "Product photos", hu: "Termékfotók", de: "Produktfotos" } },
    ],
  },
  {
    slug: "omrvinka",
    skryty: true,                   // nedoplnený — zatiaľ skrytý
    nazov: "OMRVINKA",
    farba: "#C2410C",              // TODO: firemná farba klienta
    href: "",                       // TODO: adresa živého webu
    klikNa: "",                     // TODO: kam vedie klik na notebook (prázdne = stránka projektu)
    logo: "",                       // TODO: /realizacie/omrvinka-logo.svg
    popis: "2026 — Web",            // TODO
    tagline: "",                    // TODO: jedna veta o projekte
    text: [],                       // TODO: odstavce na stránku projektu
    sluzby: [],                     // TODO: čo ste pre klienta spravili
    ukazky: [],                     // TODO: obrázky do galérie
    karty: [
      { typ: "notebook", x: 20, y: 165, z: 90, rot: -3, screenshot: "/realizacie/omrvinka-web.png", alt: "Web OMRVINKA" },
      // miesto 1 — siroke (320×205), lezi na farebnom paneli
      { typ: "obrazok", x: 600, y: 55, w: 320, h: 205, z: 150, rot: 3, src: "/realizacie/omrvinka-1.png", alt: "OMRVINKA — ukážka 1" },
      // miesto 2 — vysoke (250×330)
      { typ: "obrazok", x: 735, y: 300, w: 250, h: 330, z: 120, rot: -2, src: "/realizacie/omrvinka-2.png", alt: "OMRVINKA — ukážka 2" },
      // miesto 3 — male (215×150)
      { typ: "obrazok", x: 410, y: 470, w: 215, h: 150, z: 100, rot: 2, src: "/realizacie/omrvinka-3.png", alt: "OMRVINKA — ukážka 3" },
      { typ: "stitok", x: 430, y: 118, z: 150, rot: -2, text: { sk: "Nový web", cs: "Nový web", en: "New website", hu: "Új weboldal", de: "Neue Website" } },
      { typ: "stitok", x: 455, y: 385, z: 150, rot: 3, text: { sk: "Foto produktov", cs: "Foto produktů", en: "Product photos", hu: "Termékfotók", de: "Produktfotos" } },
    ],
  },
  {
    slug: "nicepoke",
    nazov: "NICEPOKE",
    farba: "#FFB921",               // žltá z loga
    href: "https://claude.ai/artifact/N82DWdTDuJ1YJu3q9ajdLc",
    // Prezentačná stránka projektu — klik na notebook ide rovno sem.
    klikNa: "https://claude.ai/artifact/N82DWdTDuJ1YJu3q9ajdLc",
    logo: "/realizacie/nicepoke-logo.svg",
    popis: "2026 — Branding a web",
    tagline: "Poke bowly na mieru — značka, prevádzka aj web s objednávaním.",
    text: [],                       // TODO: odstavce na stránku projektu
    sluzby: [],                     // TODO: čo sme pre klienta spravili
    ukazky: [],                     // TODO: obrázky do galérie
    karty: [
      // Logo levituje mimo žltej plochy — panel začína až na x = 320.
      { typ: "logo", x: 42, y: 84, w: 215, h: 67, z: 140, rot: -2, src: "/realizacie/nicepoke-logo.svg", alt: "Logo NICEPOKE" },
      { typ: "notebook", x: 20, y: 165, z: 90, rot: -3, screenshot: "/realizacie/nicepoke-web.jpg", alt: "Web NICEPOKE — objednávanie poke bowlov" },
      // miesto 1 — v pomere 4:3, lezi na zltom paneli
      { typ: "obrazok", x: 600, y: 55, w: 320, h: 240, z: 150, rot: 3, src: "/realizacie/nicepoke-1.jpg", alt: "NICEPOKE — interiér prevádzky" },
      // miesto 2 — vysoke (250x300)
      { typ: "obrazok", x: 735, y: 330, w: 250, h: 300, z: 120, rot: -2, src: "/realizacie/nicepoke-2.jpg", alt: "NICEPOKE — miska so značkou" },
      // miesto 3 — male (215x150)
      { typ: "obrazok", x: 410, y: 470, w: 215, h: 150, z: 100, rot: 2, src: "/realizacie/nicepoke-3.jpg", alt: "NICEPOKE — nočný pútač" },
      { typ: "stitok", x: 430, y: 118, z: 150, rot: -2, text: { sk: "Nový web", cs: "Nový web", en: "New website", hu: "Új weboldal", de: "Neue Website" } },
      { typ: "stitok", x: 455, y: 385, z: 150, rot: 3, text: { sk: "Identita a prevádzka", cs: "Identita a provozovna", en: "Identity and venue", hu: "Arculat és üzlet", de: "Identität und Laden" } },
    ],
  },
  {
    slug: "risebloom",
    nazov: "RISEBLOOM",
    farba: "#87011A",               // bordovo-červená z loga
    href: "https://claude.ai/artifact/EJLpwqr9QotWrMNeHLEjj8",
    // Prezentačná stránka projektu — klik na notebook ide rovno sem.
    klikNa: "https://claude.ai/artifact/EJLpwqr9QotWrMNeHLEjj8",
    logo: "/realizacie/risebloom-logo.svg",
    popis: "2026 — Web",
    tagline: "Butikové kvetinárstvo — ručne viazané kytice, ateliér a donáška v jednom webe.",
    text: [],                       // TODO: odstavce na stránku projektu
    sluzby: [],                     // TODO: čo sme pre klienta spravili
    ukazky: [],                     // TODO: obrázky do galérie
    karty: [
      // Logo levituje mimo červenej plochy — panel začína až na x = 320.
      { typ: "logo", x: 42, y: 84, w: 220, h: 45, z: 140, rot: -2, src: "/realizacie/risebloom-logo.svg", alt: "Logo RISEBLOOM" },
      { typ: "notebook", x: 20, y: 165, z: 90, rot: -3, screenshot: "/realizacie/risebloom-web.jpg", alt: "Web RISEBLOOM — kvetinárstvo, ateliér a donáška" },
      // Levitujúca kytica — bez rámu, pláva nad červeným panelom.
      { typ: "logo", x: 445, y: 162, w: 140, h: 209, z: 130, rot: 4, src: "/realizacie/risebloom-kytica.webp", alt: "RISEBLOOM — kytica bielych pivoniek" },
      // miesto 1 — siroke (320×205), lezi na farebnom paneli
      { typ: "obrazok", x: 600, y: 55, w: 320, h: 205, z: 150, rot: 3, src: "/realizacie/risebloom-1.jpg", alt: "RISEBLOOM — anturie vo vázach" },
      // miesto 2 — vysoke (250×330)
      { typ: "obrazok", x: 735, y: 300, w: 250, h: 330, z: 120, rot: -2, src: "/realizacie/risebloom-2.jpg", alt: "RISEBLOOM — svadobná kytica" },
      // miesto 3 — male (215×150)
      { typ: "obrazok", x: 410, y: 470, w: 215, h: 150, z: 100, rot: 2, src: "/realizacie/risebloom-3.jpg", alt: "RISEBLOOM — darčeková krabica s kvetmi" },
      { typ: "stitok", x: 430, y: 118, z: 150, rot: -2, text: { sk: "Nový web", cs: "Nový web", en: "New website", hu: "Új weboldal", de: "Neue Website" } },
      { typ: "stitok", x: 455, y: 385, z: 150, rot: 3, text: { sk: "Foto produktov", cs: "Foto produktů", en: "Product photos", hu: "Termékfotók", de: "Produktfotos" } },
    ],
  },
  {
    slug: "kafi",
    nazov: "KAFÍ",
    farba: "#E31E24",               // červená z loga
    href: "https://claude.ai/artifact/F2Tn3kAzrG96m79Kno9ADA",
    // Prezentačná stránka projektu — klik na notebook ide rovno sem.
    klikNa: "https://claude.ai/artifact/F2Tn3kAzrG96m79Kno9ADA",
    logo: "/realizacie/kafi-logo.svg",
    popis: "2026 — Web",
    tagline: "Pet friendly kaviareň — výberová káva pre ľudí, miska vody a pelech pre psov aj mačky.",
    text: [],                       // TODO: odstavce na stránku projektu
    sluzby: [],                     // TODO: čo sme pre klienta spravili
    ukazky: [],                     // TODO: obrázky do galérie
    karty: [
      // Logo levituje mimo červenej plochy — panel začína až na x = 320.
      { typ: "logo", x: 42, y: 72, w: 170, h: 85, z: 140, rot: -2, src: "/realizacie/kafi-logo.svg", alt: "Logo KAFÍ" },
      { typ: "notebook", x: 20, y: 165, z: 90, rot: -3, screenshot: "/realizacie/kafi-web.jpg", alt: "Web KAFÍ — pet friendly kaviareň" },
      // miesto 1 — siroke (320×205), lezi na farebnom paneli
      { typ: "obrazok", x: 600, y: 55, w: 320, h: 205, z: 150, rot: 3, src: "/realizacie/kafi-1.jpg", alt: "KAFÍ — mačka na pohovke a šálka s logom" },
      // miesto 2 — vysoke (250×330)
      { typ: "obrazok", x: 735, y: 300, w: 250, h: 330, z: 120, rot: -2, src: "/realizacie/kafi-2.jpg", alt: "KAFÍ — zlatý retriever v kaviarni" },
      // miesto 3 — male (215×150)
      { typ: "obrazok", x: 410, y: 470, w: 215, h: 150, z: 100, rot: 2, src: "/realizacie/kafi-3.jpg", alt: "KAFÍ — kapučíno a mandľový croissant" },
      { typ: "stitok", x: 430, y: 118, z: 150, rot: -2, text: { sk: "Nový web", cs: "Nový web", en: "New website", hu: "Új weboldal", de: "Neue Website" } },
      { typ: "stitok", x: 455, y: 385, z: 150, rot: 3, text: { sk: "Menu a rezervácie", cs: "Menu a rezervace", en: "Menu and bookings", hu: "Étlap és foglalás", de: "Menü und Reservierung" } },
    ],
  },
  {
    slug: "vytlacto-3d",
    nazov: "VYTLAČTO 3D",
    farba: "#FFAE00",               // žltá z loga
    href: "https://www.vytlacto3d.sk",
    // Klik na notebook vedie rovno na živý web klienta.
    klikNa: "https://www.vytlacto3d.sk",
    logo: "/realizacie/vytlacto-3d-logo.svg",
    popis: "2026 — Web",
    tagline: "Online konfigurátor 3D tlače — nahráte model, systém spočíta cenu a výtlačok príde poštou.",
    text: [],                       // TODO: odstavce na stránku projektu
    sluzby: [],                     // TODO: čo sme pre klienta spravili
    ukazky: [],                     // TODO: obrázky do galérie
    karty: [
      // Logo levituje mimo žltej plochy — panel začína až na x = 320.
      { typ: "logo", x: 42, y: 84, w: 220, h: 53, z: 140, rot: -2, src: "/realizacie/vytlacto-3d-logo.svg", alt: "Logo VYTLAČTO 3D" },
      { typ: "notebook", x: 20, y: 165, z: 90, rot: -3, screenshot: "/realizacie/vytlacto-3d-web.png", alt: "Web VYTLAČTO 3D — online konfigurátor 3D tlače" },
      // miesto 1 — v pomere 4:3, lezi na zltom paneli
      { typ: "obrazok", x: 600, y: 55, w: 320, h: 240, z: 150, rot: 3, src: "/realizacie/vytlacto-3d-1.png", alt: "VYTLAČTO 3D — blog o 3D tlači" },
      // miesto 2 — vysoke (250×300)
      { typ: "obrazok", x: 735, y: 330, w: 250, h: 300, z: 120, rot: -2, src: "/realizacie/vytlacto-3d-2.png", alt: "VYTLAČTO 3D — tlačený držiak na mieru" },
      // miesto 3 — male (215×150)
      { typ: "obrazok", x: 410, y: 470, w: 215, h: 150, z: 100, rot: 2, src: "/realizacie/vytlacto-3d-3.png", alt: "VYTLAČTO 3D — prehľad realizácií" },
      { typ: "stitok", x: 430, y: 118, z: 150, rot: -2, text: { sk: "Nový web", cs: "Nový web", en: "New website", hu: "Új weboldal", de: "Neue Website" } },
      { typ: "stitok", x: 455, y: 385, z: 150, rot: 3, text: { sk: "Konfigurátor, blog aj e-shop", cs: "Konfigurátor, blog i e-shop", en: "Configurator, blog and shop", hu: "Konfigurátor, blog és webáruház", de: "Konfigurator, Blog und Shop" } },
    ],
  },
];

/** Projekty, ktoré sa naozaj zobrazujú — bez skrytých. */
export const PROJEKTY: Projekt[] = VSETKY_PROJEKTY.filter((p) => !p.skryty);

/** Po koľkých milisekundách sa koláž prepne sama. 0 = neprepínať. */
export const AUTO_PREPNUTIE_MS = 6500;
