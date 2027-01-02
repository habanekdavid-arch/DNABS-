import type { Hodnota, Polozka, Pozadie, Sekcia, Stav, TypSekcie } from "./typy";
import { novaSekcia } from "./schema";
import { odbor, sekciaPreOdbor, zostavWeb, type Ciel, type Zadanie } from "./odbory";

/* ── KONCEPTY ────────────────────────────────────────────────────────
   Hotové weby podľa vizuálnych návrhov DNABS. Štýl každého je v temy.ts
   pod rovnakým id, tu je poradie sekcií a texty.

   PRAVIDLO: z pôvodného návrhu sa preberá len vizuálny smer. Logo,
   názov, slogan, texty, adresa, recenzie, ceny ani fotky firmy sem
   nepatria. Texty sú napísané nanovo a ceny aj čísla sú ukážkové,
   kontrola pred zverejnením na ne upozorní.

   Nový koncept = záznam tu + štýl v TEMY_KONCEPTOV + obrázok
   public/stavitel/koncepty/<id>.webp.
   ─────────────────────────────────────────────────────────────────── */
type Uprava = { v?: string; p?: Pozadie; d?: Record<string, Hodnota>; z?: Polozka[] };
type Krok = [TypSekcie, Uprava?];
export type Koncept = { id: string; nazov: string; odbor: string; ciel: Ciel; tlacidlo?: string; sekcie: Krok[];
  /** Hlavná šablóna — ponúka sa vo výbere. Ostatné ostávajú v kóde, aby
   *  sa už uložené a zdieľané návrhy otvorili, ale neponúkajú sa, kým
   *  nebudú v rovnakej výtvarnej kvalite. */
  hlavny?: boolean };

const pas = (slova: string, v = "rovny", p: Pozadie = "akcent"): Krok => ["pas", { v, p, z: slova.split("|").map((nazov) => ({ nazov })) }];
const cisla = (...c: [string, string][]): Krok => ["cisla", { z: c.map(([hodnota, nazov]) => ({ hodnota, nazov })) }];
const menu = (...m: [string, string, string, string?][]): Polozka[] => m.map(([skupina, nazov, cena, text]) => ({ skupina, nazov, cena, text: text ?? "" }));
const karty = (...m: [string, string, string, string?][]): Polozka[] => m.map(([ikona, nazov, text, cena]) => ({ ikona, nazov, text, cena: cena ?? "" }));
const tovar = (...m: [string, string, string, string?][]): Polozka[] => m.map(([nazov, text, cena, obrazok]) => ({ nazov, text, cena, obrazok: obrazok ?? "", alt: obrazok ? nazov : "" }));
const popisky = (...m: string[]): Polozka[] => m.map((popis) => ({ popis }));
const miska = (n: number) => `/stavitel/koncepty/miska-${n}.webp`;

export const KONCEPTY: Koncept[] = [
  { id: "remeslo", hlavny: true, nazov: "Remeslá", odbor: "remeselnik", ciel: "cena", tlacidlo: "Vypočítať cenu", sekcie: [
    ["hero", { v: "rozdelene", p: "zaklad", d: { obrazok: "/stavitel/koncepty/foto-remeslo.webp", alt: "Rozrobená kúpeľňa počas rekonštrukcie", nadpis: "Rozpočet dostanete *skôr, než začneme búrať*", podnadpis: "Kúpeľne, byty a fasády. Cenu si odhadnete sami za pár sekúnd, presnú dostanete po obhliadke.", tlacidlo2: "Čo robíme", ciel2: "sluzby" } }],
    ["kalkulacka", { p: "plocha", d: { nadpis: "Koľko to bude stáť", uvod: "Orientačný odhad. Po obhliadke dostanete pevnú cenu na papieri." } }],
    pas("Kúpeľne|Byty na kľúč|Elektrina|Voda|Fasády|Odvoz odpadu"),
    ["sluzby", { p: "zaklad", d: { nadpis: "Čo pre vás spravíme" } }],
    ["postup", { p: "plocha", d: { nadpis: "Ako to prebieha" } }],
    ["galeria", { p: "zaklad", d: { nadpis: "Hotové práce" } }],
    ["faq", { p: "plocha" }],
    ["kontakt"],
  ] },
    { id: "ucty", hlavny: true, nazov: "Účtovníctvo", odbor: "poradenstvo", ciel: "dopyt", tlacidlo: "Nezáväzná konzultácia", sekcie: [
    ["hero", { v: "rozdelene", p: "zaklad", d: { obrazok: "/stavitel/koncepty/foto-ucty.webp", alt: "Pokojná kancelária s dokladmi na stole", nadpis: "Papiere necháte *na nás*", podnadpis: "Účtovníctvo, mzdy a daňové priznania pre živnostníkov a malé firmy. Termíny strážime my.", tlacidlo2: "Cenník", ciel2: "cennik" } }],
    ["sluzby", { p: "plocha", d: { nadpis: "S čím vám pomôžeme" } }],
    ["cennik", { p: "zaklad", d: { nadpis: "Koľko to stojí", uvod: "Mesačný paušál podľa počtu dokladov. Jednorazové úkony sa platia zvlášť." } }],
    ["postup", { p: "plocha", d: { nadpis: "Ako začneme" } }],
    ["onas", { v: "vpravo", p: "zaklad", d: { nadpis: "Malá kancelária, *stály človek*" } }],
    ["faq", { p: "plocha" }],
    ["vyzva", { p: "akcent", d: { nadpis: "Prejdeme si vaše papiere", text: "Napíšte nám, čo riešite. Prvá konzultácia je nezáväzná." } }],
    ["kontakt"],
  ] },
  { id: "britva", hlavny: true, nazov: "Barbershop", odbor: "kadernictvo", ciel: "termin", tlacidlo: "Rezervovať", sekcie: [
    ["hero", { v: "stred", p: "tmave", d: { obrazok: "/stavitel/koncepty/foto-britva.webp", alt: "Interiér barbershopu s kresľom a zrkadlom", nadpis: "Ostrý strih, *žiadne čakanie*", podnadpis: "Vyberte si službu a čas. V kresle budete presne vtedy, keď ste si povedali.", tlacidlo2: "Cenník", ciel2: "cennik" } }],
    ["rezervacia", { p: "zaklad", d: { nadpis: "Vyberte si čas", uvod: "Tri kroky, bez telefonovania.", trvanie: 45 }, z: [{ nazov: "Klasický strih" }, { nazov: "Strih a brada" }, { nazov: "Úprava brady" }, { nazov: "Detský strih" }] }],
    pas("Strih|Brada|Britva|Horúci uterák|Styling"),
    ["cennik", { p: "tmave", z: menu(["", "Klasický strih", "25 €", "Nožnice alebo strojček, umytie a styling."], ["", "Strih a brada", "35 €", "Všetko naraz, v jednom sedení."], ["", "Úprava brady", "15 €", "Kontúry britvou a olej."], ["", "Holenie britvou", "20 €", "S horúcim uterákom."], ["", "Detský strih", "18 €", "V pokoji a bez náhlenia."]) }],
    ["tim", { p: "zaklad", d: { nadpis: "Kto vás ostrihá" }, z: [{ nazov: "Meno", text: "Prechody a textúra" }, { nazov: "Meno", text: "Klasika a britva" }, { nazov: "Meno", text: "Brada a styling" }] }],
    ["galeria", { p: "tmave", d: { nadpis: "Z kresla" } }], ["faq", { p: "zaklad" }], ["kontakt"],
  ] },
  { id: "zahon", hlavny: true, nazov: "Kvetinárstvo", odbor: "kvety", ciel: "dopyt", tlacidlo: "Objednať kyticu", sekcie: [
    ["hero", { v: "stred", p: "tmave", d: { obrazok: "/stavitel/koncepty/foto-zahon.webp", alt: "Kvetinárstvo s čerstvými kvetmi vo vedrách", tlacidlo2: "Čo viažeme", ciel2: "galeria" } }],
    ["onas", { v: "vpravo", p: "zaklad", d: { nadpis: "Nekupujeme zo skladu. *Vyberáme podľa sezóny.*" } }],
    cisla(["Jar", "tulipány, narcisy, pivonky"], ["Leto", "georgíny, cínie, levanduľa"], ["Jeseň", "chryzantémy, trávy, šípky"]),
    ["galeria", { p: "plocha", d: { nadpis: "Čo sme uviazali" }, z: popisky("Na stôl", "Svadobná", "Veniec", "Pre mamu", "Z lúky", "Len tak") }],
    ["sluzby", { v: "zoznam", p: "zaklad", d: { nadpis: "Čo pre vás uviažeme" } }], ["postup", { p: "plocha" }], ["faq", { p: "zaklad" }],
    ["kontakt", { p: "akcent", d: { nadpis: "Napíšte nám, kvety vyberieme spolu" } }],
  ] },
  { id: "zelezo", hlavny: true, nazov: "Fitko", odbor: "fitness", ciel: "termin", tlacidlo: "Prvý tréning", sekcie: [
    ["hero", { v: "stred", p: "zaklad", d: { obrazok: "/stavitel/koncepty/foto-zelezo.webp", alt: "Posilňovňa s činkami a kotúčmi", nadpis: "Prídeš.\n*Zaberieš.*\nOdídeš silnejší.", podnadpis: "Posilňovňa, skupinové hodiny a tréneri, ktorí pozerajú na techniku.", tlacidlo2: "Permanentky", ciel2: "cennik" } }],
    pas("Sila|Kondícia|Skupinové hodiny|Sauna|Osobný tréner", "rovny", "tmave"),
    cisla(["6:00", "otvárame v pracovné dni"], ["7 dní", "v týždni"], ["1. vstup", "s trénerom, ktorý ťa prevedie"]),
    ["onas", { v: "vpravo", p: "zaklad", d: { nadpis: "Tréning bez *divadla*" } }],
    ["cennik", { v: "baliky", p: "plocha", d: { nadpis: "Vyber si *permanentku*" }, z: [{ nazov: "Vstup", cena: "8 €", text: "Jeden vstup\nPosilňovňa" }, { nazov: "Mesiac", cena: "39 €", text: "Neobmedzený vstup\nPosilňovňa\nSkupinové hodiny", zvyraznit: true }, { nazov: "Mesiac so saunou", cena: "59 €", text: "Všetko z mesačnej\nSauna\nUterák" }] }],
    ["galeria", { v: "mriezka", p: "zaklad", d: { nadpis: "Pozri sa dnu" } }], ["rezervacia", { p: "plocha", d: { nadpis: "Prvý tréning" } }], ["kontakt", { p: "zaklad" }],
  ] },
  { id: "ticho", hlavny: true, nazov: "Wellness", odbor: "salon", ciel: "termin", tlacidlo: "Rezervovať", sekcie: [
    ["hero", { v: "stred", p: "zaklad", d: { obrazok: "/stavitel/koncepty/foto-ticho.webp", alt: "Wellness miestnosť s uterákmi a sviečkou", nadpis: "Dve hodiny, keď *nič nemusíte*", podnadpis: "Sauny, vírivka a masáže. Telefón nechajte v šatni.", tlacidlo2: "Procedúry", ciel2: "sluzby" } }],
    ["rezervacia", { p: "plocha", d: { nadpis: "Vyberte si svoj čas", trvanie: 120, uvod: "Vstup potvrdíme telefonicky." }, z: [{ nazov: "Vstup do wellness" }, { nazov: "Masáž" }, { nazov: "Wellness pre dvoch" }] }],
    ["sluzby", { v: "karty", p: "zaklad", d: { nadpis: "Teplo, voda, *ticho*" }, z: karty(["blesk", "Fínska sauna", "Suché teplo a po nej studená sprcha."], ["list", "Bylinková sauna", "Miernejšie teplo a vôňa bylín."], ["kvapka", "Vírivka", "Teplá voda, keď si chcete len sadnúť."]) }],
    ["cennik", { p: "plocha", d: { nadpis: "Masáže" }, z: menu(["", "Klasická masáž", "35 €", "Chrbát a šija, 30 minút."], ["", "Celotelová masáž", "60 €", "60 minút."], ["", "Masáž chodidiel", "30 €", "30 minút."]) }],
    ["galeria", { v: "pas", p: "zaklad", d: { nadpis: "Nahliadnite dnu" } }],
    ["vyzva", { v: "karta", p: "akcent", d: { nadpis: "Darujte niekomu pokoj", text: "Poukaz na vstup, masáž alebo ľubovoľnú sumu.", tlacidlo: "Chcem poukaz" } }], ["faq", { p: "zaklad" }], ["kontakt", { p: "plocha" }],
  ] },
  { id: "trattoria", hlavny: true, nazov: "Pizzeria", odbor: "gastro", ciel: "termin", tlacidlo: "Rezervovať stôl", sekcie: [
    ["hero", { v: "stred", p: "tmave", d: { obrazok: "/stavitel/koncepty/foto-trattoria.webp", alt: "Pec na drevo a cesto na pizzu", nadpis: "Cesto kysne *dva dni*, vy čakáte chvíľu", podnadpis: "Pizza z pece, domáce cestoviny a víno, ktoré k nim sedí.", tlacidlo1: "Rezervovať stôl", tlacidlo2: "Pozrieť menu", ciel2: "cennik" } }],
    pas("Pizza|Pasta|Antipasti|Vino|Dolce"),
    ["onas", { v: "vlavo", p: "zaklad", d: { nadpis: "Málo surovín, *poriadnych*", text: "Múka, paradajky, olivový olej a čas. Viac na dobrú pizzu netreba.\n\nZvyšok robí pec a ľudia, ktorí pri nej stoja každý večer." } }],
    ["sluzby", { v: "karty", p: "plocha", d: { nadpis: "Na čom si zakladáme" }, z: karty(["hodiny", "Pomalé cesto", "Kysne dlho, preto je ľahké."], ["blesk", "Horúca pec", "Okraj chrumkavý, stred mäkký."], ["list", "Sezóna na tanieri", "Menu meníme podľa trhu."], ["salka", "Káva na záver", "Krátka a silná."]) }],
    ["cennik", { v: "menu", p: "zaklad", d: { nadpis: "Čo si dáte?" }, z: menu(["Pizza", "Margherita", "8,90 €", "Paradajky, mozzarella, bazalka"], ["Pizza", "Diavola", "10,50 €", "Pikantná saláma, čili olej"], ["Pizza", "Funghi", "10,20 €", "Šampiňóny, tymián, mozzarella"], ["Pizza", "Štyri syry", "11,50 €", "Podľa dennej ponuky syrov"], ["Cestoviny", "Aglio e olio", "8,50 €", "Cesnak, olivový olej, petržlen"], ["Cestoviny", "Ragù", "11,90 €", "Pomaly dusené hovädzie"], ["Dezerty", "Tiramisu", "5,50 €", "Domáce"], ["Dezerty", "Panna cotta", "4,90 €", "S ovocím"]) }],
    ["galeria", { p: "plocha", d: { nadpis: "Z našej kuchyne" } }], ["rezervacia", { p: "zaklad", d: { nadpis: "Rezervujte si stôl", trvanie: 60 }, z: [{ nazov: "Stôl pre 2" }, { nazov: "Stôl pre 4" }, { nazov: "Väčšia spoločnosť" }] }], ["kontakt"],
  ] },
  { id: "nocna-kava", hlavny: true, nazov: "Kaviareň, tmavá", odbor: "gastro", ciel: "dopyt", tlacidlo: "Kde sme", sekcie: [
    ["hero", { v: "stred", p: "zaklad", d: { obrazok: "/stavitel/koncepty/foto-nocna-kava.webp", alt: "Tmavý kávový bar s kávovarom", nadpis: "Káva, kvôli ktorej *zídete z cesty*", podnadpis: "Espresso, filter a domáce limonády v centre mesta.", tlacidlo1: "Pozrieť menu", ciel1: "cennik", tlacidlo2: "Kde sme", ciel2: "kontakt" } }],
    pas("Výberová káva|Domáce limonády|Terasa|Čerstvé dezerty", "jemny", "zaklad"),
    ["onas", { v: "vpravo", p: "zaklad", d: { nadpis: "Malý podnik, veľká trpezlivosť", text: "Zrná meníme podľa pražiarne a mlynček nastavujeme každé ráno.\n\nKeď si nie ste istí, čo si dať, spýtajte sa. Radi sa rozprávame o káve." } }],
    ["cennik", { v: "menu", p: "plocha", d: { nadpis: "Čo u nás nájdete" }, z: menu(["Káva", "Espresso", "1,90 €"], ["Káva", "Cappuccino", "2,70 €"], ["Káva", "Flat white", "2,90 €"], ["Káva", "Filter", "3,20 €"], ["Káva", "Espresso tonic", "3,60 €"], ["Limonády", "Malinová", "4,20 €"], ["Limonády", "Citrónová s mätou", "3,90 €"], ["Dezerty", "Cheesecake", "4,50 €"], ["Dezerty", "Croissant", "2,20 €"]) }],
    ["galeria", { p: "zaklad", d: { nadpis: "Ako to u nás vyzerá" } }], ["vernost", { p: "plocha", d: { nadpis: "Deväť káv. *Desiata je naša.*", uvod: "Kartičku dostanete pri prvej káve.", karta: "Kávová karta" } }], ["kontakt", { v: "udaje", p: "zaklad", d: { nadpis: "Zastavte sa" } }],
  ] },
  { id: "salvia", nazov: "Kaviareň, zelená", odbor: "gastro", ciel: "dopyt", tlacidlo: "Kde sme", sekcie: [
    ["hero", { v: "stred", p: "akcent", d: { nadpis: "Miesto, kde nikto *nikam neponáhľa*", podnadpis: "Káva, koláče od miestnych pekárov a stôl pri okne.", tlacidlo1: "Pozrieť menu", ciel1: "cennik", tlacidlo2: "Kde sme", ciel2: "kontakt" } }],
    pas("Výberová káva|Lokálne koláče|Vína|Terasa|Detský kútik", "jemny", "zaklad"),
    ["onas", { v: "vpravo", p: "zaklad", d: { nadpis: "*Pokojné miesto na rohu*", text: "Rastliny, mäkké svetlo a ticho, v ktorom sa dá čítať aj pracovať.\n\nVpredu terasa, vzadu kútik pre deti." } }],
    ["cennik", { v: "menu", p: "akcent", d: { nadpis: "*Čo si dáte*" }, z: menu(["Káva", "Espresso", "1,90 €"], ["Káva", "Cappuccino", "2,60 €"], ["Káva", "Matcha latte", "3,80 €"], ["Káva", "Horúca čokoláda", "3,50 €"], ["Koláče", "Cheesecake", "4,20 €"], ["Koláče", "Koláč dňa", "3,60 €"], ["Víno", "Biele, 0,1 l", "2,60 €"], ["Víno", "Červené, 0,1 l", "2,60 €"]) }],
    ["galeria", { p: "zaklad", d: { nadpis: "*Ako to u nás vyzerá*" } }], ["vernost", { v: "vlavo", p: "plocha", d: { nadpis: "*Desiata káva je od nás*" } }],
    ["sluzby", { v: "karty", p: "zaklad", d: { nadpis: "*Aj na oslavu či stretnutie*" }, z: karty(["srdce", "Oslavy", "Priestor vyhradíme len pre vás."], ["graf", "Porady", "Pokojný stôl, wifi a zásuvky."], ["kniha", "Workshopy", "Miesto pre menšiu skupinu."]) }], ["kontakt", { p: "akcent", d: { nadpis: "*Zastavte sa*" } }],
  ] },
  { id: "croissant", nazov: "Pekáreň", odbor: "gastro", ciel: "dopyt", tlacidlo: "Kde sme", sekcie: [
    ["hero", { v: "ramik", p: "zaklad", d: { nadpis: "Maslo, múka a *veľa trpezlivosti*", podnadpis: "Croissanty pečieme každé ráno. Keď sa minú, sú až zajtra.", tlacidlo1: "Pozrieť ponuku", ciel1: "cennik", tlacidlo2: "Kde sme", ciel2: "kontakt" } }],
    pas("Maslové croissanty|Slané plnené|Káva|So sebou", "rovny", "tmave"),
    ["cennik", { v: "menu", p: "zaklad", d: { nadpis: "Vyberte si *podľa chuti*" }, z: menu(["Sladké", "Maslový croissant", "1,80 €"], ["Sladké", "S malinovým krémom", "3,90 €"], ["Sladké", "S čokoládou", "2,60 €"], ["Sladké", "S vanilkovým krémom", "3,20 €"], ["Slané", "Šunka a syr", "3,90 €"], ["Slané", "Mozzarella a pesto", "4,20 €"], ["Nápoje", "Cappuccino", "2,20 €"], ["Nápoje", "Domáca limonáda", "3,20 €"]) }],
    ["onas", { v: "vlavo", p: "plocha", d: { nadpis: "Vstávame, keď *ostatní spia*", text: "Cesto prekladáme večer a pečieme nadránom.\n\nPreto to u nás ráno vonia tak, ako to vonia." } }],
    ["galeria", { p: "zaklad", d: { nadpis: "Z dnešného rána" } }], ["vernost", { p: "plocha", d: { nadpis: "Desiaty croissant *je náš*", karta: "Ranná karta" } }], ["kontakt", { v: "udaje", d: { nadpis: "Príďte *skoro*" } }],
  ] },
  { id: "brunch", nazov: "Bistro", odbor: "gastro", ciel: "termin", tlacidlo: "Rezervovať", sekcie: [
    ["hero", { v: "trojica", p: "zaklad", d: { nadpis: "Raňajky, čo vydržia *do večera*", podnadpis: "Vajcia, misky a koláče. Podávame ich dovtedy, kým máte chuť.", tlacidlo1: "Rezervovať stôl", tlacidlo2: "Čo varíme", ciel2: "cennik" } }],
    pas("Brunch celý deň|Domáce limonády|Dvor|Matcha|Koláče"),
    ["cennik", { v: "menu", p: "zaklad", d: { nadpis: "Čo si dáš?" }, z: menu(["Brunch", "Vajcia na kvásku", "8,90 €", "Avokádo, bylinky, semienka"], ["Brunch", "Cícerová miska", "9,50 €", "Hummus, zelenina, chlieb"], ["Brunch", "Zapečený toast", "7,90 €", "Šunka, syr, horčica"], ["Brunch", "Jogurt s granolou", "5,90 €", "Ovocie podľa sezóny"], ["Sladké", "Tartaletka", "4,50 €"], ["Sladké", "Banánový chlieb", "3,90 €"], ["Nápoje", "Matcha latte", "4,20 €"], ["Nápoje", "Limonáda dňa", "3,90 €"]) }],
    ["premena", { p: "plocha", d: { nadpis: "Toto bola *ruina*", uvod: "Potiahnite a uvidíte, čo sme s priestorom spravili.", pred: "Predtým", po: "Dnes" } }],
    ["galeria", { v: "pas", p: "zaklad", d: { nadpis: "U nás na dvore" } }], ["rezervacia", { p: "plocha", d: { nadpis: "Drž mi stôl", trvanie: 60 }, z: [{ nazov: "Vnútri" }, { nazov: "Na dvore" }] }], ["kontakt", { p: "akcent", d: { nadpis: "Kde nás nájdeš" } }],
  ] },
  { id: "miska", nazov: "Rýchle občerstvenie", odbor: "gastro", ciel: "dopyt", tlacidlo: "Objednať", sekcie: [
    ["hero", { v: "rozdelene", p: "zaklad", d: { nadpis: "Miska *plná farieb*", podnadpis: "Ryža, čerstvá zelenina a omáčka, ktorú miešame sami. Hotová, kým si nájdete stôl.", tlacidlo1: "Vybrať misku", ciel1: "sluzby", tlacidlo2: "Kde sme", ciel2: "kontakt", obrazok: miska(1), alt: "Miska s lososom, avokádom a zeleninou" } }],
    pas("Losos|Tuniak|Tofu|Krevety|Mango|Avokádo", "rovny", "tmave"),
    ["cisla", { v: "karty", z: [{ hodnota: "Základ", nazov: "ryža alebo šalát" }, { hodnota: "Naložiť", nazov: "proteín a zelenina" }, { hodnota: "Hotovo", nazov: "omáčka a posyp" }] }],
    ["sluzby", { v: "produkty", p: "zaklad", d: { nadpis: "Misky" }, z: tovar(["Lososová", "Losos, avokádo, uhorka, edamame", "10,40 €", miska(1)], ["Tuniak a mango", "Tuniak, mango, avokádo, sezam", "10,90 €", miska(2)], ["Chrumkavé kura", "Kura, mrkva, kapusta, cibuľka", "8,90 €", miska(3)], ["Tofu", "Tofu, avokádo, edamame, mrkva", "8,90 €", miska(4)], ["Krevety a ananás", "Krevety, ananás, mango, granátové jablko", "10,40 €", miska(5)], ["Zeleninová", "Avokádo, mango, reďkovka, kapusta", "7,90 €", miska(6)]) }],
    ["faq", { p: "plocha", z: [{ otazka: "Dá sa miska upraviť?", odpoved: "Áno, napíšte nám, čo vymeniť alebo vynechať." }, { otazka: "Mám alergiu. Čo teraz?", odpoved: "Povedzte nám to pri objednávke. Zoznam alergénov má obsluha." }, { otazka: "Je to aj so sebou?", odpoved: "Áno, zabalíme vám ju." }] }], ["kontakt", { p: "akcent", d: { nadpis: "Hlad? *Napíš.*" } }],
  ] },
  { id: "zbierka", nazov: "Obchod pre zberateľov", odbor: "obchod", ciel: "dopyt", tlacidlo: "Navštíviť predajňu", sekcie: [
    ["hero", { v: "stred", p: "zaklad", d: { nadpis: "Kus, ktorý ti *chýba v zbierke*", podnadpis: "Zberateľské karty, figúrky a stolové hry. Poradíme, vykúpime aj oceníme.", tlacidlo1: "Pozrieť ponuku", ciel1: "sluzby", tlacidlo2: "Predať zbierku", ciel2: "kontakt" } }],
    pas("Karty|Figúrky|Stolové hry|Obaly a albumy|Výkup", "jemny", "zaklad"),
    ["sluzby", { v: "produkty", p: "zaklad", d: { nadpis: "Čo u nás nájdeš" }, z: tovar(["Zberateľské karty", "Balíčky aj jednotlivé kusy", "od 4 €"], ["Vzácne kusy", "S overenou pravosťou", "na opýtanie"], ["Boxy a sety", "Aj ako darček", "od 25 €"], ["Obaly a albumy", "Nech zbierka vydrží", "od 3 €"]) }],
    ["onas", { v: "vlavo", p: "plocha", d: { nadpis: "Miesto, kde sa *hrá naživo*", text: "Každý týždeň sa u nás stretávajú hráči a zberatelia.\n\nPríď sám, požičiame ti štartovací balíček a vysvetlíme pravidlá." } }],
    ["cennik", { p: "zaklad", d: { nadpis: "Kedy hráme" }, z: menu(["", "Utorok, 17:00", "vstup voľný", "Voľné hranie pre všetkých"], ["", "Štvrtok, 17:00", "o ceny", "Turnaj"], ["", "Sobota, 10:00", "registrácia", "Hranie pre začiatočníkov"]) }],
    ["postup", { p: "plocha", d: { nadpis: "Ako vykupujeme" }, z: [{ nazov: "Pošli fotky", text: "Stačí mobil a dobré svetlo." }, { nazov: "Dostaneš odhad", text: "Povieme ti rozpätie ceny." }, { nazov: "Príď s nimi", text: "Skontrolujeme stav a dohodneme sa." }] }], ["kontakt", { p: "akcent", d: { nadpis: "Ukáž, čo máš" } }],
  ] },
  { id: "atelier", nazov: "Interiérový dizajn", odbor: "interier", ciel: "dopyt", tlacidlo: "Dohodnúť konzultáciu", sekcie: [
    ["hero", { v: "stred", p: "zaklad", d: { tlacidlo1: "Dohodnúť konzultáciu", tlacidlo2: "Premeny", ciel2: "premena" } }],
    ["premena", { p: "zaklad", d: { nadpis: "Ten istý priestor. *Iný pocit.*", uvod: "Potiahnite posuvník." } }],
    ["sluzby", { v: "karty", p: "plocha" }],
    ["galeria", { v: "mriezka", p: "zaklad", d: { nadpis: "Naše *realizácie*" }, z: popisky("Obývačka", "Kuchyňa", "Spálňa", "Kúpeľňa", "Pracovňa", "Detská izba") }],
    ["onas", { v: "vlavo", p: "plocha", d: { nadpis: "Najprv sa *pýtame*" } }], ["postup", { p: "zaklad" }], ["faq", { p: "plocha" }], ["kontakt", { d: { nadpis: "Poďme navrhnúť *váš priestor*" } }],
  ] },
  { id: "vzor", nazov: "Obchod s oblečením", odbor: "obchod", ciel: "dopyt", tlacidlo: "Do obchodu", sekcie: [
    ["hero", { v: "rozdelene", p: "zaklad", d: { nadpis: "Tradícia, čo sa dá *nosiť do mesta*", podnadpis: "Hrubá bavlna, voľný strih a potlač kreslená rukou.", tlacidlo1: "Pozrieť kolekciu", ciel1: "sluzby", tlacidlo2: "Náš príbeh", ciel2: "onas" } }],
    pas("Hrubá bavlna|Voľný strih|Kreslené rukou|Malé série", "rovny", "tmave"),
    ["sluzby", { v: "produkty", p: "zaklad", d: { nadpis: "Kúsky, čo *niečo hovoria*" }, z: tovar(["Tričko Šíp", "Čierne, voľný strih", "42 €"], ["Taška Kosoštvorec", "Pevné plátno", "24 €"], ["Tričko Kvet", "Červené, potlač na hrudi", "42 €"]) }],
    cisla(["Bavlna", "hrubá a príjemná na dotyk"], ["Malé série", "keď sa minú, kreslíme ďalej"], ["Ručná kresba", "každý motív vzniká na papieri"]),
    ["onas", { v: "vpravo", p: "tmave", d: { nadpis: "Od ceruzky *po tričko*", text: "Motív najprv kreslíme na papier. Až keď funguje čiernobielo, dostane farby.\n\nPotom ho skúšame na látke, kým nesedí veľkosť aj miesto." } }],
    ["galeria", { v: "pas", p: "zaklad", d: { nadpis: "Ako sa to nosí" } }], ["faq", { p: "plocha" }], ["kontakt", { p: "akcent", d: { nadpis: "Objednávky a otázky" } }],
  ] },
  { id: "signal", nazov: "Aplikácia", odbor: "aplikacia", ciel: "dopyt", tlacidlo: "Vyskúšať", sekcie: [
    ["hero", { v: "rozdelene", p: "zaklad", d: { tlacidlo1: "Vyskúšať", tlacidlo2: "Ako to funguje", ciel2: "sluzby" } }],
    pas("Jednoduché|Rýchle|Bezpečné|Bez zmlúv", "sikmy"),
    ["postup", { p: "zaklad", d: { nadpis: "Tri kroky a *beží to*" } }],
    ["sluzby", { v: "karty", p: "plocha", d: { nadpis: "Čo zvládne" }, z: karty(["blesk", "Šetrí čas", "Napíšte, čo človek už nemusí robiť ručne."], ["stit", "Stráži", "Napíšte, na čo upozorní skôr, než je neskoro."], ["bublina", "Vysvetľuje", "Bez cudzích slov a bez návodu."], ["graf", "Ukazuje výsledky", "Jedna obrazovka, na ktorej je všetko dôležité."]) }],
    ["cennik", { v: "baliky", p: "zaklad", d: { nadpis: "Vyberte si balík" }, z: [{ nazov: "Skúška", cena: "0 €", text: "Základné funkcie\n1 používateľ" }, { nazov: "Tím", cena: "19 €", text: "Všetky funkcie\nDo 5 ľudí\nPodpora e-mailom", zvyraznit: true }, { nazov: "Firma", cena: "49 €", text: "Všetko z Tímu\nBez obmedzenia ľudí\nZaškolenie" }] }],
    ["faq", { p: "plocha" }], ["kontakt", { p: "akcent", d: { nadpis: "Chcem to vidieť naživo" } }],
  ] },
];
/** Šablóny ponúkané vo výbere. Osem, ktoré sú v jednej výtvarnej kvalite. */
export const KONCEPTY_HLAVNE: Koncept[] = KONCEPTY.filter((k) => k.hlavny);

export const koncept = (id: string) => KONCEPTY.find((x) => x.id === id);

/** Zo zadania poskladá web. Keď koncept sedí s odborom, použije celý jeho
 *  obsah. Keď si človek ku konceptu vyberie iný odbor, dostane jeho vzhľad
 *  s textami svojho odboru. */
export function zostav(z: Zadanie): Stav {
  const zaklad = zostavWeb(z);
  const k = koncept(z.tema ?? "");
  if (!k) return zaklad;
  const hero = k.sekcie[0][1];
  if (k.odbor !== z.odbor) {
    const s = zaklad.sekcie[0];
    return { ...zaklad, sekcie: [{ ...s, variant: hero?.v ?? s.variant, pozadie: hero?.p ?? s.pozadie }, ...zaklad.sekcie.slice(1)] };
  }
  const o = odbor(k.odbor);
  const sekcie: Sekcia[] = k.sekcie.map(([typ, u = {}]) => {
    const zo = u.z ? novaSekcia(typ, { zoznamy: { polozky: u.z } }) : sekciaPreOdbor(typ, o);
    return { ...zo, variant: u.v ?? zo.variant, pozadie: u.p ?? zo.pozadie, data: { ...zo.data, ...(typ === "hero" ? zaklad.sekcie[0].data : {}), ...u.d } };
  });
  /* Iný cieľ, než na aký je koncept: pridá sa kalkulačka alebo rezervácia. */
  const treba: TypSekcie = z.ciel === "cena" ? "kalkulacka" : z.ciel === "termin" ? "rezervacia" : "kontakt";
  if (z.ciel !== k.ciel) {
    if (!sekcie.some((s) => s.typ === treba)) sekcie.splice(sekcie[1].typ === "pas" ? 2 : 1, 0, { ...sekciaPreOdbor(treba, o), pozadie: "plocha" });
    Object.assign(sekcie[0].data, { tlacidlo1: zaklad.sekcie[0].data.tlacidlo1, ciel1: treba });
  }
  return { ...zaklad, sekcie, hlavicka: { ...zaklad.hlavicka, tlacidlo: z.ciel === k.ciel ? k.tlacidlo ?? zaklad.hlavicka.tlacidlo : zaklad.hlavicka.tlacidlo } };
}

/** Vzorové fotky z tohto webu vloží priamo do projektu, aby fungovali aj
 *  v stiahnutom webe na inej adrese. Čo sa nenačíta, nahradí kresba. */
export async function vlozVzoroveFotky(stav: Stav): Promise<Stav> {
  const text = JSON.stringify(stav);
  const cesty = [...new Set(text.match(/\/stavitel\/koncepty\/[a-z0-9-]+\.webp/g) ?? [])];
  let von = text;
  for (const c of cesty) {
    let data = "";
    try {
      const o = await fetch(c);
      if (o.ok) { const b = await o.blob(); data = await new Promise<string>((ok, zle) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = zle; r.readAsDataURL(b); }); }
    } catch { /* ostane kresba */ }
    von = von.replaceAll(`"${c}"`, JSON.stringify(data));
  }
  return JSON.parse(von) as Stav;
}
