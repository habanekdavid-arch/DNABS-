import type { Polozka, Sekcia, Stav, Styl } from "./typy";
import { zostav } from "./koncepty";
import { citatelne, naPodklad, type Farby } from "./farby";
import { IKONY } from "./ikony";
import { ODBORY, odbor, type Ciel } from "./odbory";
import { novaSekcia } from "./schema";
import { TEMY, TEMY_KONCEPTOV, tema } from "./temy";

/* ── WEB Z JEDNÉHO TEXTU ─────────────────────────────────────────────
   Človek napíše pár viet o firme a z nich vznikne celý web.

   precitajPrompt()  z textu vyberie názov, mesto, kontakt, odbor,
                     služby, ceny, štýl a farby. Bez AI, funguje vždy.
   claude.ts         to isté spraví lepšie, keď je nastavený
                     ANTHROPIC_API_KEY. Vráti rovnaký tvar (Obsah).
   poskladaj()       z Obsahu spraví Stav, teda bežný web staviteľa.

   PRAVIDLO: na web ide len to, čo človek napísal, alebo všeobecná veta
   z odboru. Žiadne vymyslené recenzie, roky, čísla ani ceny.
   ─────────────────────────────────────────────────────────────────── */

export const MAX_PROMPT = 3000;
export type SluzbaZPromptu = { nazov: string; text: string; cena: string; ikona: string };
export type Obsah = {
  odbor: string; tema: string; ciel: Ciel;
  nazov: string; mesto: string; adresa: string; telefon: string; email: string; instagram: string;
  farby: Farby | null;
  /** Prázdne = použije sa text odboru. */
  nadpis: string; podnadpis: string; onas: string; popis: string;
  sluzby: SluzbaZPromptu[];
  postup: { nazov: string; text: string }[];
  faq: { otazka: string; odpoved: string }[];
};

export const TEMY_VSETKY = [...TEMY, ...TEMY_KONCEPTOV].map((t) => t.id);

/** Malé písmená bez diakritiky. Dĺžka ostáva rovnaká ako pôvodný text,
 *  takže pozície z hľadania sedia aj v origináli. */
export const bezDia = (t: string) => [...t].map((z) => { const n = z.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); return n.length === z.length ? n : z; }).join("");
const velke = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/* Začiatky slov, podľa ktorých spoznáme odbor. */
const SLOVA: Record<string, string[]> = {
  upratovanie: ["uprat", "cisteni", "cistim", "cistiac", "tepovan", "umyvan", "umyvam", "hygien"],
  remeselnik: ["remesel", "stavb", "staveb", "stavia", "murar", "rekonstruk", "obklad", "maliar", "malovan", "elektrik", "instalat", "kurenar", "vodar", "strech", "sadrokart", "tesar", "stolar", "podlah", "okna", "montaz", "omietk", "zateplen", "zamocnik", "kupelne", "kupeln"],
  autoservis: ["auto", "pneu", "detailing", "karos", "vozidl", "motork", "prezuv", "mechanik", "autolak"],
  kadernictvo: ["kader", "barber", "holic", "vlas", "strih", "melir", "balayage", "brad"],
  salon: ["kozmeti", "masaz", "masaz", "nechty", "necht", "manikur", "pedikur", "mihaln", "obocie", "wellness", "salon krasy", "depilac", "sauna", "permanentny make"],
  gastro: ["kaviar", "restaur", "pizz", "bistro", "burger", "pekar", "cukrar", "jedl", "kuchyn", "menu", "kava", "vinar", "pivar", "catering", "hostin", "obedy", "gastro", "zmrzlin", "torty"],
  fitness: ["fitn", "fitk", "trener", "trening", "cvicen", "posiln", "joga", "jogu", "jogy", "pilates", "crossfit", "box"],
  poradenstvo: ["uctov", "danov", "dane", "poraden", "pravnik", "advokat", "pravn", "financn", "poist", "hypot", "realit", "audit", "mzdy", "konzult", "kouc"],
  fotograf: ["fotograf", "foteni", "fotenie", "fotim", "kameraman", "video", "svadobne fotk"],
  zahrada: ["zahrad", "travnik", "kosen", "strom", "zavlah", "exterier", "krovin"],
  deti: ["detsk", "skolk", "kruzk", "tabor", "jasle", "oslav"],
  zvierata: ["psov", "psy", "psik", "zvier", "mack", "veterin", "groom", "psi salon", "vencen"],
  kvety: ["kvet", "kytic", "floris", "vence"],
  obchod: ["eshop", "e-shop", "obchod", "predaj", "predav", "butik", "oblecen", "tricka", "sperk", "keramik", "sviec", "darcek"],
  interier: ["interier", "bytov", "nabytok", "nabytk", "architekt"],
  aplikacia: ["aplikaci", "softver", "software", "programov", "startup", "it firm", "saas"],
};
/* Slová, ktoré odbor určia takmer s istotou a prebijú všeobecnejšie. */
const ISTE: Record<string, string[]> = {
  kadernictvo: ["kadern", "barber", "holic"], autoservis: ["autoserv", "pneuserv", "detailing"], zvierata: ["psi salon", "psieho", "psov", "veterin", "groom"],
  kvety: ["kvetin", "floris"], gastro: ["kaviar", "restaur", "pizz", "bistro", "cukrar", "pekar"], fotograf: ["fotograf", "kameraman"], interier: ["interier"],
  poradenstvo: ["uctov", "advokat", "danov"], upratovanie: ["upratov"], fitness: ["fitn", "trener", "posiln", "fitk"], obchod: ["eshop", "e-shop", "butik"], zahrada: ["zahradn"], salon: ["kozmeti", "masaz", "nechtov"],
  aplikacia: ["aplikaci", "softver"], remeselnik: ["rekonstruk", "elektrik", "instalat", "murar", "stolar", "strech"],
};
const zacina = (t: string, kmen: string) => (t.match(new RegExp(`(?<![a-z])${kmen}`, "g")) ?? []).length;

function najdiOdbor(t: string): string {
  let naj = "ine", body = 0;
  for (const [id, kmene] of Object.entries(SLOVA)) {
    const b = kmene.reduce((n, k) => n + Math.min(2, zacina(t, k)), 0) + (ISTE[id] ?? []).reduce((n, k) => n + (zacina(t, k) ? 4 : 0), 0);
    if (b > body) { naj = id; body = b; }
  }
  return naj;
}

/** Vzhľad: najprv čo si človek želá, potom čo sedí k odboru. */
function najdiTemu(t: string, o: string): string {
  const ma = (...k: string[]) => k.some((x) => zacina(t, x) > 0);
  const tmavy = ma("tmav", "ciern", "nocn"), luxus = ma("luxus", "elegant", "zlat", "premium", "prestiz");
  switch (o) {
    case "kadernictvo": return ma("barber", "holic", "pansk", "brad") && !ma("damsk") ? "britva" : tmavy && luxus ? "ticho" : tmavy ? "nocny" : luxus || ma("moder", "minimal") ? "redakcny" : "jemny";
    case "salon": return tmavy || luxus ? "ticho" : "jemny";
    case "gastro": return ma("pizz", "talian", "trattor") ? "trattoria" : ma("kaviar", "kava") ? (ma("svetl", "biel", "zelen") ? "salvia" : "nocna-kava") : ma("pekar", "cukrar", "torty", "zakusk") ? "croissant" : ma("burger", "rychl", "street") ? "miska" : tmavy ? "nocna-kava" : "trattoria";
    case "fitness": return ma("joga", "jogu", "jogy", "pilates") ? "jemny" : ma("svetl", "biel") ? "smely" : "zelezo";
    case "remeselnik": return ma("minimal") ? "cisty" : "remeslo";
    case "poradenstvo": return ma("moder") ? "cisty" : "ucty";
    case "kvety": return "zahon";
    case "obchod": return tmavy ? "zbierka" : "vzor";
    case "interier": return "atelier";
    case "aplikacia": return ma("svetl", "biel") ? "technicky" : "signal";
  }
  if (tmavy) return "nocny";
  if (ma("hrav", "vesel", "farebn")) return "hravy";
  if (luxus) return "redakcny";
  if (ma("jemn", "romant", "nezn")) return "jemny";
  return odbor(o).tema;
}

const FARBY: [string[], string][] = [
  [["tmavomodr", "tmavo modr", "namornick"], "#1b3a6b"], [["tmavozelen", "tmavo zelen", "smaragd"], "#17553d"], [["svetlomodr", "svetlo modr", "nebov"], "#2b8fd6"],
  [["bordov", "vinov"], "#7d1f36"], [["tyrkys"], "#0c8f95"], [["ruzov", "pink"], "#c2477f"], [["cerven"], "#c8281e"], [["oranzov"], "#e0590c"], [["zlt"], "#e9b200"], [["zlat"], "#b8893a"],
  [["fialov", "levandul"], "#6d3bd1"], [["olivov"], "#6f7a3a"], [["zelen"], "#1f7a4d"], [["modr"], "#1d5fd1"], [["hned", "cokolad"], "#7a4a2b"], [["lososov", "koralov"], "#e2694f"],
];

/** Farby spomenuté v texte. Bez zmienky ostane paleta vzhľadu. */
function najdiFarby(t: string, zaklad: Styl): Farby | null {
  let zvysok = t;
  const najdene: { kde: number; hex: string }[] = [];
  for (const [kmene, hex] of FARBY) for (const k of kmene) {
    const r = new RegExp(`(?<![a-z])${k}[a-z]*`), m = r.exec(zvysok);
    if (!m) continue;
    najdene.push({ kde: m.index, hex });
    zvysok = zvysok.replace(r, (x) => " ".repeat(x.length));
  }
  for (const m of t.matchAll(/#[0-9a-f]{6}\b/g)) najdene.push({ kde: m.index - 1000, hex: m[0] });
  najdene.sort((a, b) => a.kde - b.kde);
  const tmavy = /(?<![a-z])(ciern|tmav(?!omod|ozel|o mod|o zel))/.test(t), biely = /(?<![a-z])(biel|svetl(?!omod|o mod))/.test(t), bezovy = /(?<![a-z])(bezov|kremov|smotan|pieskov)/.test(t);
  if (!najdene.length && !tmavy && !biely && !bezovy) return null;
  const jeTmave = naPodklad(zaklad.pozadie) === "#ffffff";
  const pozadie = tmavy && !biely ? (jeTmave ? zaklad.pozadie : "#111113") : bezovy ? "#f6efe3" : biely ? "#ffffff" : zaklad.pozadie;
  const akcent = najdene[0]?.hex ?? (tmavy && biely ? "#111113" : zaklad.akcent);
  return citatelne({ pozadie, text: zaklad.text, akcent, akcent2: najdene[1]?.hex ?? akcent });
}

/* [začiatky slova v rôznych pádoch, názov]. Kratšie a dvojzmyselné
   (Martin, Senec) platia len po predložke. */
const MESTA: [string, string, boolean?][] = [
  ["bratislav", "Bratislava"], ["kosic", "Košice"], ["presov", "Prešov"], ["zilin", "Žilina"], ["bansk[a-z]+ bystric", "Banská Bystrica"], ["bansk[a-z]+ stiavnic", "Banská Štiavnica"], ["nitr[aeyu]", "Nitra"], ["trnav", "Trnava"], ["trencin", "Trenčín"],
  ["martin[ea]?(?![a-z])", "Martin", true], ["poprad", "Poprad"], ["prievidz", "Prievidza"], ["zvolen", "Zvolen"], ["povazsk[a-z]+ bystric", "Považská Bystrica"], ["michalov", "Michalovce"], ["spissk[a-z]+ nov[a-z]+ v", "Spišská Nová Ves"], ["komarn[aeo]", "Komárno"],
  ["levic[iae]", "Levice"], ["humenn", "Humenné"], ["bardejov", "Bardejov"], ["liptovsk[a-z]+ mikulas", "Liptovský Mikuláš"], ["ruzomber", "Ružomberok"], ["piest", "Piešťany"], ["topolcan", "Topoľčany"], ["cadc", "Čadca"], ["dubnic", "Dubnica nad Váhom"],
  ["banov[a-z]+ nad", "Bánovce nad Bebravou"], ["partizansk", "Partizánske"], ["hlohov", "Hlohovec"], ["senic[ae]", "Senica"], ["pezin", "Pezinok"], ["malack", "Malacky"], ["nov[a-z]+ zamk", "Nové Zámky"], ["nov[a-z]+ mest[a-z]+ nad vah", "Nové Mesto nad Váhom"],
  ["galant", "Galanta"], ["dunajsk[a-z]+ stred", "Dunajská Streda"], ["puchov", "Púchov"], ["handlov", "Handlová"], ["lucen", "Lučenec"], ["rimavsk[a-z]+ sobot", "Rimavská Sobota"], ["brezn[oae]", "Brezno"], ["ziar[a-z]* nad hron", "Žiar nad Hronom"],
  ["kezmar", "Kežmarok"], ["star[a-z]+ lubov", "Stará Ľubovňa"], ["vranov", "Vranov nad Topľou"], ["trebisov", "Trebišov"], ["roznav", "Rožňava"], ["skalic", "Skalica"], ["sen(ec|ci|ca)(?![a-z])", "Senec", true], ["samorin", "Šamorín"], ["bojnic", "Bojnice"], ["myjav", "Myjava"], ["ilav", "Ilava"], ["detv", "Detva"],
  ["pra[hz][aeyu]", "Praha", true], ["brn[oae](?![a-z])", "Brno"], ["ostrav", "Ostrava"], ["olomouc", "Olomouc"],
];
function najdiMesto(t: string): string {
  let naj = "", kde = Infinity;
  for (const [k, n, lenPoPredlozke] of MESTA) {
    const m = new RegExp(`${lenPoPredlozke ? "(?<![a-z])(?:z|zo|v|vo|pri|mesto:?) " : "(?<![a-z])"}${k}`).exec(t);
    if (m && m.index < kde) { naj = n; kde = m.index; }
  }
  return naj;
}

const KONIEC = /[.,;:!?\n()]| (?:z|zo|v|vo|a|na|pri|ktor\S*|pon[uú]k\S*|sme|som|rob\S*) /i;
function najdiNazov(p: string): string {
  const uprac = (x: string) => x.replace(/^[\s"„“”':–-]+|[\s"„“”'–-]+$/g, "").slice(0, 60);
  const po = /(?:vol[aá](?:m|me)? sa|sa vol[aá](?:me?)?|n[aá]zov(?: firmy| podniku| sal[oó]nu)?(?: je|:)?|zna[cč]ka|menom|firma|firmu|s n[aá]zvom)\s*[:–-]?\s+/gi;
  for (const m of p.matchAll(po)) {
    let z = p.slice(m.index + m[0].length, m.index + m[0].length + 80).replace(/^(?:firma|moja firma|je)\s+/i, "");
    const uv = /^["„“]([^"“”„\n]{2,60})["“”]/.exec(z);
    if (uv) return uprac(uv[1]);
    z = z.split(KONIEC)[0];
    if (/^["„“]?[\p{Lu}\d]/u.test(z) && uprac(z).length > 1) return uprac(z);
  }
  const vUvodz = /["„“]([^"“”„\n]{2,50})["“”]/.exec(p);
  if (vUvodz) return uprac(vUvodz[1]);
  /* „Kaderníctvo Zuzka“, „pizzeria Bella Napoli“ */
  for (const m of p.matchAll(/(?<!\p{L})(?:kadern\p{L}+|barber\p{L}*|kaviar\p{L}+|re[sš]taur\p{L}+|pizz\p{L}+|bistro|pek[aá]r\p{L}+|cukr[aá]r\p{L}+|kvetin\p{L}+|autoservis|pneuservis|sal[oó]n|[sš]t[uú]dio|fitn\p{L}+|fitko|mas[aá][zž]\p{L}*|fotograf\p{L}*|kancel[aá]ri\p{L}+|ateli[eé]r|stol[aá]r\p{L}+|z[aá]hrad\p{L}+|obchod|butik|[sš]k[oô]l\p{L}+)/giu)) {
    const za = /^(?: (?:u |pod |na )?(?:(?:JUDr|MUDr|MVDr|Mgr|Ing)\.|[\p{Lu}][\p{L}\d&'-]*)){1,3}/u.exec(p.slice(m.index + m[0].length));
    if (za) return uprac(velke(m[0] + za[0]));
  }
  return "";
}

const SLUZBY_UVOD = /(?:pon[uú]k(?:am|ame|a)|rob[ií]m(?:e)?|slu[zž]by(?: s[uú])?|pred[aá]vam(?:e)?|[sš]pecializujem(?:e)? sa na|zameriavam(?:e)? sa na|cenn[ií]k)\s*[:–-]?\s+/gi;
const CENA = /\s*(?:[-–:(]|za)?\s*((?:od\s+)?\d{1,5}(?:[.,]\d{1,2})?)\s*(?:€|eur(?:a|o|ov)?(?!\p{L}))\)?\s*/iu;
/* Tu sa zoznam služieb končí a začína sa iná téma. */
const INE = /^(?:firma|firmu|zna[cč]k|n[aá]zov|vol[aá]m|(?:\p{L}+ )?farb(?:a|y|u|ou|ami|e)(?!\p{L})|z[aá]kazn|klient|chce|chci|chc|web|str[aá]nk|tel|kontakt|e-?mail|instagram|m[aá]me?(?!\p{L})|sme(?!\p{L})|som(?!\p{L})|nech|aby|okol|rezerv[aá]ci|moder|tmav|svetl|[cč]iern)/iu;
/** „Ponúkam úpravu pazúrikov“ → „Úprava pazúrikov“. */
function prvyPad(x: string): string {
  const w = x.split(" ");
  if (/^(menu|tiramisu|ragu|ragú)$/i.test(w[0])) return x;
  if (/ú$/.test(w[0])) { w[0] = w[0].replace(/ú$/, "á"); if (w[1]) w[1] = w[1].replace(/u$/, "a"); }
  else w[0] = w[0].replace(/u$/, "a");
  return w.join(" ");
}
function naPolozky(veta: string): { nazov: string; cena: string }[] {
  const casti: string[] = [];
  for (const x of veta.split(/,(?!\d)|;|\n|\s+(?:a|aj|i|alebo|tiež)\s+/i).map((y) => y.trim()).filter(Boolean)) {
    if (INE.test(x)) { if (casti.length) break; continue; }
    /* „rekonštrukcie kúpeľní a bytových jadier“ je jedna služba */
    if (casti.length && /^\p{L}+[ýí]ch(?!\p{L})/u.test(x)) casti[casti.length - 1] += ` a ${x}`; else casti.push(x);
  }
  return casti.map((x) => {
    const c = CENA.exec(x);
    const nazov = x.replace(CENA, " ").replace(/^[\s•*–+-]+/g, "").replace(/^(?:aj|najm[aä]|hlavne|napr[ií]klad|ako)\s+/i, "").replace(/\s+(?:z|zo|v|vo)\s+\p{Lu}.*$/u, "").replace(/[\s–:(-]+$/, "").replace(/\s+/g, " ").trim();
    return { nazov: velke(prvyPad(nazov)), cena: c ? `${c[1].replace(/\s+/g, " ").toLowerCase()} €` : "" };
  }).filter((x) => x.nazov.length > 2 && x.nazov.length <= 60 && x.nazov.split(" ").length <= 7).slice(0, 8);
}
function najdiSluzby(p: string): { nazov: string; cena: string }[] {
  for (const m of p.matchAll(SLUZBY_UVOD)) {
    /* Zoznam býva v jednej vete alebo v riadkoch pod sebou. */
    const od = p.slice(m.index + m[0].length);
    const von = naPolozky(/\n\s*$/.test(m[0]) || /^\s*[-•*]/.test(od) ? od.split(/\n\s*\n/)[0] : od.split(/\n|[.!?](?:\s|$)/)[0]);
    if (von.length) return von;
  }
  /* Bez slova „ponúkam“: „Strih 18 €, brada 12 €“ */
  const sCenou = p.split(/[.!?](?:\s|$)|\n/).flatMap((v) => v.split(/,(?!\d)/).filter((x) => CENA.test(x))).flatMap((x) => naPolozky(x.replace(/\s+a\s+/g, " & "))).map((x) => ({ ...x, nazov: x.nazov.replace(/ & /g, " a ") }));
  return sCenou.length > 1 ? sCenou.slice(0, 8) : [];
}

/* Vety, ktoré platia pri každej službe a nič nesľubujú. */
const VETY = ["Povedzte nám, čo potrebujete, a dohodneme sa na podrobnostiach.", "Radi vám poradíme, čo je pre vás najlepšie.", "Napíšte nám a povieme vám viac.", "Cenu aj termín budete vedieť vopred."];

/** Ikona a popis služby podľa vzorov odboru, aby neboli všetky rovnaké. */
function dopln(x: { nazov: string; cena: string }, i: number, o: string): SluzbaZPromptu {
  const n = bezDia(x.nazov), vzory = odbor(o).sluzby;
  const v = vzory.find(([, m]) => bezDia(m).split(/\s+/).some((w) => w.length > 3 && n.includes(w.slice(0, 5))));
  return { ...x, ikona: v?.[0] ?? vzory[i % vzory.length]?.[0] ?? "hviezda", text: v?.[2] ?? VETY[i % VETY.length] };
}

const SERVIS: SluzbaZPromptu[] = [["Servis a údržba", "Výmena oleja, filtrov a pravidelné prehliadky.", "kluc"], ["Diagnostika", "Zistíme, čo autu je, a povieme vám cenu opravy.", "graf"], ["Pneumatiky", "Prezutie a vyváženie kolies.", "auto"], ["Brzdy a podvozok", "Kontrola a výmena opotrebovaných dielov.", "stit"]].map(([nazov, text, ikona]) => ({ nazov, text, ikona, cena: "" }));
const PRAVO: SluzbaZPromptu[] = [["Právne poradenstvo", "Povieme vám, na čom ste a aké máte možnosti.", "bublina"], ["Zmluvy", "Pripravíme ich alebo skontrolujeme pred podpisom.", "kniha"], ["Zastupovanie", "Pri rokovaní, na úradoch aj na súde.", "stit"]].map(([nazov, text, ikona]) => ({ nazov, text, ikona, cena: "" }));

/** Z textu vyberie všetko, čo sa dá spoľahlivo nájsť. Bez AI. */
export function precitajPrompt(text: string): Obsah {
  /* [hranaté zátvorky] sú nevyplnené miesta zo vzoru */
  const p = text.slice(0, MAX_PROMPT).replace(/\[[^\]\n]{0,80}\]/g, ""), t = bezDia(p);
  const ma = (...k: string[]) => k.some((x) => zacina(t, x) > 0);
  const najdeny = najdiOdbor(t), te = najdiTemu(t, najdeny);
  /* Texty poradenstva sú o účtovníctve. Právnik, realitka či poistenie
     dostanú jeho vzhľad, ale všeobecné texty. */
  const o = najdeny === "poradenstvo" && !ma("uctov", "dan", "mzd", "audit") ? "ine" : najdeny;
  const ciel: Ciel = ma("kalkulac", "vypocitat cen", "vypocita cen", "cenovu ponuk", "spocit") ? "cena" : ma("rezerv", "objednat termin", "objedna termin", "objedna na termin", "termin") ? "termin" : ma("dopyt", "napisat", "napise", "kontaktn") ? "dopyt" : odbor(o).ciel;
  const email = /[^\s@<>,;()]+@[^\s@<>,;()]+\.[a-z]{2,}/i.exec(p)?.[0] ?? "";
  const telefon = (/(?<![\d])(?:\+|00)?(?:42[01][\s/-]?)?0?\d{3}[\s/-]?\d{3}[\s/-]?\d{3}(?!\d)/.exec(p)?.[0] ?? "").trim();
  const ig = /instagram\.com\/([\w.]{2,30})/i.exec(p)?.[1] ?? /(?<![\w.])@([\w.]{2,30})/.exec(email ? p.replace(email, "") : p)?.[1] ?? "";
  const sluzby = najdiSluzby(p).map((x, i) => dopln(x, i, o));
  /* Vzor autoservisu je o umývaní áut a vzor „iné“ nepozná právnikov. */
  const servis = o === "autoservis" && !ma("umyv", "umyt", "tepov", "lest", "detail", "keramick", "lak");
  if (!sluzby.length && servis) sluzby.push(...SERVIS);
  if (!sluzby.length && ma("prav", "advok")) sluzby.push(...PRAVO);
  const mesto = najdiMesto(t);
  /* „Strihanie, farbenie a balayage. Prievidza a okolie.“ */
  const mena = sluzby.slice(0, 3).map((x, i) => (i ? x.nazov.charAt(0).toLowerCase() + x.nazov.slice(1) : x.nazov)), zlozene = mena.some((x) => x.includes(" a ") || x.includes("+"));
  const podnadpis = mena.length ? `${zlozene || mena.length < 2 ? mena.join(", ") : `${mena.slice(0, -1).join(", ")} a ${mena[mena.length - 1]}`}.${mesto ? ` ${mesto} a okolie.` : ""}` : "";
  /* Jedna karta vyzerá prázdno, pridajú sa k nej bežné služby odboru. */
  if (sluzby.length === 1 && !["obchod", "ine", "aplikacia"].includes(o) && !servis) {
    const mam = bezDia(sluzby[0].nazov);
    for (const [ikona, nazov, tx] of odbor(o).sluzby) if (sluzby.length < 4 && !bezDia(nazov).split(/\s+/).some((w) => w.length > 4 && mam.includes(w.slice(0, 5)))) sluzby.push({ ikona, nazov, text: tx, cena: "" });
  }
  /* „Kvetinárstvo Ruža Košice“: mesto do názvu nepatrí. */
  const nazov = najdiNazov(p), bezMesta = mesto && nazov.endsWith(` ${mesto}`) ? nazov.slice(0, -mesto.length - 1) : nazov;
  return { odbor: o, tema: te, ciel: servis && ciel === "cena" ? "dopyt" : ciel, nazov: bezMesta, mesto, adresa: "", telefon, email, instagram: ig ? `https://www.instagram.com/${ig.replace(/\.$/, "")}/` : "", farby: najdiFarby(t, tema(te).styl), nadpis: servis ? "Auto necháte u nás, *my ho opravíme*" : "", podnadpis, onas: "", popis: "", sluzby, postup: [], faq: [] };
}

/* Tieto koncepty majú v úvode tvrdenie o konkrétnom podniku („cesto
   kysne dva dni“, „v centre mesta“). Do cudzieho webu patrí všeobecná veta. */
const UVODY: Record<string, [string, string]> = {
  trattoria: ["Sadnite si, *dobré jedlo* je na ceste", "Rezervujte si stôl alebo sa len tak zastavte."],
  "nocna-kava": ["Káva, kvôli ktorej *zídete z cesty*", "Dobrá káva, niečo sladké a miesto, kde sa dá posedieť."],
};

/** Z obsahu poskladá celý web. Časti, ktoré by bez fotiek alebo bez
 *  skutočných údajov pôsobili prázdno, doň nejdú vôbec. */
export function poskladaj(x: Obsah): Stav {
  const z = zostav({ odbor: x.odbor, nazov: x.nazov, mesto: x.mesto, telefon: x.telefon, email: x.email, ciel: x.ciel, tema: x.tema });
  /* Aj vzor aplikácie má len miesta na doplnenie, texty preto berie z „iné“. */
  const nazov = z.firma.nazov, ine = z.odbor === "ine" || z.odbor === "aplikacia" || (z.odbor === "autoservis" && x.ciel !== "cena"), o = odbor(z.odbor);
  const styl = { ...z.styl, ...(x.farby ? citatelne(x.farby) : {}) };
  const polozkySluzieb = (p: Polozka): Polozka[] => x.sluzby.map((s) => ({ ...p, ikona: IKONY[s.ikona] ? s.ikona : "hviezda", nazov: s.nazov, text: s.text, cena: s.cena, obrazok: "", alt: "" }));

  /* Cenník plný „podľa dohody“ len opakuje služby. */
  const bezCien = !x.sluzby.some((s) => s.cena);
  const sekcie: Sekcia[] = z.sekcie
    .filter((s) => !["galeria", "premena", "tim", "vernost", "cisla", "recenzie"].includes(s.typ))
    /* Kalkulačka autoservisu počíta umývanie, k oprave nepatrí. */
    .filter((s) => !(s.typ === "kalkulacka" && z.odbor === "autoservis" && x.ciel !== "cena"))
    /* V gastre je ponuka v menu, karty s tvrdeniami o kuchyni sú navyše. */
    .filter((s) => !(s.typ === "sluzby" && z.odbor === "gastro" && !x.sluzby.length && z.sekcie.some((q) => q.typ === "cennik")))
    .filter((s) => !(s.typ === "cennik" && x.sluzby.length > 0 && bezCien && z.sekcie.some((q) => q.typ === "sluzby")))
    .filter((s) => !(s.typ === "pas" && x.sluzby.length < 2 && ["vzor", "zbierka"].includes(x.tema)))
    .map((s): Sekcia => {
      const d = { ...s.data };
      const s2 = { ...s, data: d, zoznamy: { ...s.zoznamy } };
      if (s.typ === "hero") {
        const u = UVODY[x.tema] ?? (["vzor", "zbierka"].includes(x.tema) ? [o.nadpis, o.podnadpis] : null);
        if (u) [d.nadpis, d.podnadpis] = u;
        if (x.nadpis) d.nadpis = x.nadpis; else if (z.odbor === "ine") d.nadpis = nazov;
        if (x.podnadpis) d.podnadpis = x.podnadpis; else if (ine) d.podnadpis = "Povedzte nám, čo potrebujete. Zvyšok je na nás.";
        if (d.ciel2 === "galeria" || (d.ciel2 === "cennik" && x.sluzby.length > 0 && bezCien)) Object.assign(d, { tlacidlo2: "Čo robíme", ciel2: "sluzby" });
        /* Tmavý barbershop sa k svetlému salónu nehodí. */
        if (z.odbor === "kadernictvo" && z.styl.tema !== "britva" && String(d.obrazok).includes("foto-britva"))
          Object.assign(d, { obrazok: odbor("salon").foto, alt: odbor("salon").fotoAlt });
        if (s.variant === "trojica" || !d.obrazok) s2.variant = d.obrazok ? "rozdelene" : "typo";
      }
      if (s.typ === "sluzby") {
        if (x.sluzby.length) s2.zoznamy.polozky = polozkySluzieb(s.zoznamy.polozky[0] ?? {});
        else if (ine) s2.zoznamy.polozky = [["bublina", "Poradenstvo", "Povieme vám, čo sa dá a čo bude stáť."], ["hviezda", "Realizácia", "Urobíme to tak, ako sme sa dohodli."], ["stit", "Starostlivosť", "Ostávame k dispozícii aj potom."]].map(([ikona, n, text]) => ({ ikona, nazov: n, text, cena: "", obrazok: "", alt: "" }));
        /* Kresby namiesto fotiek vyzerajú lacno, radšej karty s ikonou. */
        if (["fotky", "produkty"].includes(s.variant) && !s2.zoznamy.polozky.some((p) => p.obrazok)) s2.variant = "karty";
      }
      if (s.typ === "rezervacia" && z.odbor === "gastro") {
        d.nadpis = "Rezervujte si stôl";
        s2.zoznamy.polozky = ["Stôl pre 2", "Stôl pre 4", "Väčšia spoločnosť"].map((n) => ({ nazov: n }));
      } else if (s.typ === "rezervacia" && x.sluzby.length) s2.zoznamy.polozky = x.sluzby.map((q) => ({ nazov: q.nazov }));
      if (s.typ === "cennik" && x.sluzby.length) s2.zoznamy.polozky = x.sluzby.map((q) => ({ nazov: q.nazov, cena: q.cena || (z.odbor === "gastro" ? "" : "podľa dohody"), text: "", skupina: "", zvyraznit: false }));
      if (s.typ === "pas" && x.sluzby.length > 1) s2.zoznamy.polozky = x.sluzby.map((q) => ({ nazov: q.nazov }));
      if (s.typ === "onas") {
        s2.variant = d.obrazok ? s.variant : "bez";
        if (z.odbor === "obchod") Object.assign(d, { nadpis: "Kto sme", text: `${nazov}${x.mesto ? `, ${x.mesto}` : ""}.\n\nNeviete si vybrať? Napíšte nám a poradíme vám.` });
        if (x.onas) d.text = x.onas;
        else if (ine) d.text = `${nazov}${x.mesto ? `, ${x.mesto} a okolie` : ""}.\n\nNa prvom mieste je pre nás dohoda, ktorá platí.`;
      }
      if (s.typ === "postup" && ine) s2.zoznamy.polozky = odbor("ine").postup.map(([nazov, text]) => ({ nazov, text }));
      if (s.typ === "postup" && x.postup.length) s2.zoznamy.polozky = x.postup.map((q) => ({ ...q }));
      if (s.typ === "faq") {
        if (x.faq.length) s2.zoznamy.polozky = x.faq.map((q) => ({ ...q }));
        else if (z.odbor === "obchod") s2.zoznamy.polozky = [{ otazka: "Ako si objednám?", odpoved: "Napíšte nám, čo sa vám páči. Ozveme sa a dohodneme sa na platbe aj doručení." }, { otazka: "Dá sa niečo vyrobiť alebo zohnať na želanie?", odpoved: "Napíšte nám, čo hľadáte, a povieme vám, čo sa dá." }];
        else if (ine) s2.zoznamy.polozky = [{ otazka: "Ako sa s vami spojím?", odpoved: "Napíšte nám cez formulár alebo zavolajte." }, { otazka: "Koľko to bude stáť?", odpoved: "Cenu vám povieme vopred, keď budeme vedieť, čo potrebujete." }];
      }
      return s2;
    });
  /* Web musí mať aspoň jednu časť s ponukou, aj keď ju koncept nemá. */
  if (x.sluzby.length && !sekcie.some((s) => s.typ === "sluzby" || s.typ === "cennik")) sekcie.splice(1, 0, novaSekcia("sluzby", { zoznamy: { polozky: polozkySluzieb({}) } }));

  return {
    ...z, sekcie, styl,
    firma: { ...z.firma, adresa: x.adresa, instagram: x.instagram },
    seo: { ...z.seo, titulok: [nazov, ine ? "" : odbor(z.odbor).nazov, x.mesto].filter(Boolean).join(" | "), popis: (x.popis || x.podnadpis || z.seo.popis).slice(0, 160) },
  };
}

/** Fotky od človeka vloží na miesta, kde ich vidno: úvod, o nás, galéria. */
export function vlozFotky(stav: Stav, fotky: string[], logo = ""): Stav {
  const alt = (n: number) => `${stav.firma.nazov}${stav.odbor === "ine" ? "" : `, ${odbor(stav.odbor).nazov.toLowerCase()}`}, fotka ${n}`;
  let sekcie = stav.sekcie;
  if (fotky[0]) sekcie = sekcie.map((s) => (s.typ === "hero" ? { ...s, variant: s.variant === "typo" ? "rozdelene" : s.variant, data: { ...s.data, obrazok: fotky[0], alt: alt(1) } } : s));
  if (fotky[1]) sekcie = sekcie.map((s) => (s.typ === "onas" ? { ...s, variant: s.variant === "bez" ? "vlavo" : s.variant, data: { ...s.data, obrazok: fotky[1], alt: alt(2) } } : s));
  const dalsie = fotky.length > 3 ? fotky.slice(2) : fotky.length === 3 ? fotky : [];
  if (dalsie.length) {
    const g = novaSekcia("galeria", { variant: "mriezka", zoznamy: { polozky: dalsie.map((obrazok, i) => ({ obrazok, alt: alt(i + 3), popis: "" })) } });
    const i = sekcie.findIndex((s) => s.typ === "onas" || s.typ === "faq" || s.typ === "kontakt");
    sekcie = [...sekcie.slice(0, i < 0 ? sekcie.length : i), g, ...sekcie.slice(i < 0 ? sekcie.length : i)];
  }
  return { ...stav, firma: { ...stav.firma, logo: logo || stav.firma.logo }, sekcie };
}

/** Odbory a ich opis pre AI, na jednom mieste s číselníkom. */
export const ODBORY_PRE_AI = ODBORY.map((x) => `${x.id} (${x.nazov})`).join(", ");
export const TEMY_PRE_AI = [...TEMY, ...TEMY_KONCEPTOV].map((x) => `${x.id}: ${x.popis}`).join("\n");
