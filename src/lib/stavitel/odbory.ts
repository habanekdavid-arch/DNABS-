import type { Polozka, Sekcia, Stav, TypSekcie } from "./typy";
import { novaSekcia } from "./schema";
import { tema } from "./temy";

/* ── ODBORY ──────────────────────────────────────────────────────────
   Východiskové texty pre jednotlivé typy firiem. Nový odbor = nový
   záznam v ODBORY, nič iné netreba meniť.

   Pravidlá textov: žiadne vymyslené čísla, roky ani recenzie. Ceny sú
   ukážkové a kontrola pred zverejnením na ne upozorní.
   ─────────────────────────────────────────────────────────────────── */

export type Ciel = "cena" | "termin" | "dopyt";
type Kalk = { otazka: string; mnozstvo: string; jednotka: string; rozsah: [number, number, number, number]; zaklad?: number; min?: number; typy: [string, number][]; doplnky: [string, number, boolean?][] };
export type Odbor = {
  id: string; nazov: string; tema: string; ciel: Ciel;
  nadpis: string; podnadpis: string; heroVariant: string;
  /** Fotka do úvodu. Bez nej ostane úvod len s textom. */
  foto?: string; fotoAlt?: string;
  /** ikona, názov, popis, cena */
  sluzby: [string, string, string, string?][];
  kalk: Kalk;
  onas: string;
  postup: [string, string][];
  faq: [string, string][];
};

const KROKY: [string, string][] = [["Napíšete alebo zavoláte", "Stačí pár viet o tom, čo potrebujete."], ["Dohodneme sa", "Povieme vám cenu aj termín skôr, než začneme."], ["Urobíme prácu", "V dohodnutý deň a za dohodnutú cenu."]];

export const ODBORY: Odbor[] = [
  { id: "upratovanie", nazov: "Upratovanie", tema: "cisty", ciel: "cena", heroVariant: "rozdelene",
    foto: "/stavitel/koncepty/foto-upratovanie.webp", fotoAlt: "Čisto upratená svetlá obývačka",
    nadpis: "Prídete domov a je upratané", podnadpis: "Upratujeme byty, domy a kancelárie. Cenu si vypočítate sami za pár sekúnd.",
    sluzby: [["dom", "Pravidelné upratovanie", "Každý týždeň alebo raz za dva týždne, vždy v rovnaký deň."], ["sprej", "Hĺbkové upratovanie", "Kúpeľňa, kuchyňa, spotrebiče aj miesta, na ktoré bežne nie je čas."], ["hviezda", "Po rekonštrukcii", "Odstránime prach, zvyšky farby aj lepidla."], ["kvapka", "Umývanie okien", "Sklá, rámy aj parapety z oboch strán."]],
    kalk: { otazka: "Aké upratovanie?", mnozstvo: "Aká veľká je plocha?", jednotka: "m²", rozsah: [20, 250, 5, 65], zaklad: 15, min: 40, typy: [["Pravidelné", 0.9], ["Hĺbkové", 1.8], ["Po rekonštrukcii", 2.6]], doplnky: [["Okná", 25], ["Rúra a chladnička", 20], ["Vlastné prostriedky", 8]] },
    onas: "Upratujeme tak, ako by sme chceli mať upratané doma.\n\nK vám domov chodí vždy ten istý človek, ktorého poznáte menom. Keď niečo nesedí, zavoláte a vrátime sa.",
    postup: [["Vypočítate si cenu", "Zadáte plochu a typ upratovania."], ["Dohodneme deň", "Ozveme sa vám a potvrdíme termín."], ["Upraceme", "Skontrolujete výsledok a až potom platíte."]],
    faq: [["Musím byť pri upratovaní doma?", "Nemusíte. Kľúče preberieme oproti podpisu a po práci vám dáme vedieť."], ["Máte vlastné prostriedky?", "Áno, vieme priniesť všetko potrebné. Ak máte svoje obľúbené, použijeme vaše."], ["Čo ak nebudem spokojný?", "Zavolajte nám do druhého dňa a miesto opravíme."]] },
  { id: "remeselnik", nazov: "Stavba a rekonštrukcie", tema: "smely", ciel: "cena", heroVariant: "rozdelene",
    foto: "/stavitel/koncepty/foto-remeslo.webp", fotoAlt: "Rozrobená kúpeľňa počas rekonštrukcie",
    nadpis: "Rekonštrukcia bez prekvapení na faktúre", podnadpis: "Byty, kúpeľne a rodinné domy. Rozpočet dostanete na papieri skôr, než začneme búrať.",
    sluzby: [["kluc", "Kúpeľne na kľúč", "Búranie, rozvody, obklad aj montáž sanity."], ["dom", "Rekonštrukcie bytov", "Jedna partia od prvého dňa po odovzdanie."], ["blesk", "Elektrina a voda", "Nové rozvody vrátane revízie."], ["stit", "Fasády a zateplenie", "Vrátane lešenia a odvozu odpadu."]],
    kalk: { otazka: "Čo chcete robiť?", mnozstvo: "Aká veľká je plocha?", jednotka: "m²", rozsah: [5, 200, 5, 60], min: 800, typy: [["Maľovanie a podlahy", 45], ["Čiastočná rekonštrukcia", 280], ["Kompletná rekonštrukcia", 620]], doplnky: [["Projekt a návrh", 600], ["Nová elektrina", 40, true], ["Odvoz odpadu", 350]] },
    onas: "Na stavbe nás stretnete osobne. Sami meriame, sami rozpočtujeme a sami zodpovedáme za výsledok.\n\nKeď sa niečo počas prác zmení, dozviete sa cenu vopred a rozhodnete vy.",
    postup: [["Obhliadka", "Prídeme, premeriame a vypočujeme si predstavu."], ["Rozpočet", "Dostanete položky a ceny na papieri."], ["Práca", "Priebežne vidíte, čo je hotové."], ["Odovzdanie", "Prejdeme všetko spolu a opravíme detaily."]],
    faq: [["Koľko trvá rekonštrukcia?", "Kúpeľňa zvyčajne niekoľko týždňov, celý byt podľa rozsahu. Termín dostanete s rozpočtom."], ["Zabezpečíte aj materiál?", "Áno. Môžete si ho vybrať s nami alebo ho kúpiť sami."], ["Dávate záruku?", "Áno, záruku na práce uvádzame priamo v zmluve."]] },
  { id: "autoservis", nazov: "Auto: servis a detailing", tema: "nocny", ciel: "cena", heroVariant: "plne",
    foto: "/stavitel/koncepty/foto-autoservis.webp", fotoAlt: "Autoservis so zdvihákom a náradím",
    nadpis: "Auto, do ktorého sa zase tešíte", podnadpis: "Ručné umytie, tepovanie a ochrana laku. Vyberte veľkosť auta a cenu vidíte hneď.",
    sluzby: [["kvapka", "Ručné umytie", "Dvojvedrová metóda, kolesá aj medzidverné priestory."], ["sprej", "Tepovanie interiéru", "Sedadlá, koberce a čalúnenie dverí."], ["hviezda", "Leštenie laku", "Odstránime škrabance z umývacích liniek."], ["stit", "Keramická ochrana", "Lak odpudzuje vodu a ľahšie sa čistí."]],
    kalk: { otazka: "Aké veľké auto?", mnozstvo: "Koľko áut?", jednotka: "ks", rozsah: [1, 10, 1, 1], typy: [["Malé", 60], ["Kombi", 75], ["SUV alebo dodávka", 95]], doplnky: [["Tepovanie sedadiel", 70, true], ["Leštenie laku", 180, true], ["Keramická ochrana", 320, true], ["Vyzdvihnutie auta", 25]] },
    onas: "Každé auto prejde rukami jedného človeka od začiatku do konca.\n\nPred prácou lak skontrolujeme pri svetle a povieme vám, čo má zmysel a čo sú zbytočne vyhodené peniaze.",
    postup: [["Vyberiete služby", "Cenu vidíte hneď v kalkulačke."], ["Prinesiete auto", "Prezrieme ho spolu a potvrdíme rozsah."], ["Preberiete si ho", "Ukážeme vám, ako ho udržať čisté."]],
    faq: [["Ako dlho budem bez auta?", "Umytie s interiérom stihneme za deň. Leštenie s ochranou trvá dlhšie, termín potvrdíme vopred."], ["Dá sa škrabanec vyleštiť?", "Ak ho necítite nechtom, väčšinou áno. Hlbšie vieme zmierniť."], ["Môžem čakať na mieste?", "Pri kratších službách áno."]] },
  { id: "kadernictvo", nazov: "Kaderníctvo a barber", tema: "redakcny", ciel: "termin", heroVariant: "rozdelene",
    foto: "/stavitel/koncepty/foto-britva.webp", fotoAlt: "Interiér barbershopu s kresľom a zrkadlom",
    nadpis: "Strih, ktorý vydrží aj doma", podnadpis: "Poradíme, čo vašim vlasom sadne a čo zvládnete upraviť sami. Termín si vyberiete online.",
    sluzby: [["noznice", "Dámsky strih", "Umytie, strih a styling.", "od 35 €"], ["noznice", "Pánsky strih", "Nožnicami alebo strojčekom, s umytím.", "od 18 €"], ["kvapka", "Farbenie", "Celé vlasy, odrasty alebo melír.", "od 60 €"], ["hviezda", "Spoločenský účes", "Na svadbu, ples aj fotenie.", "od 40 €"]],
    kalk: { otazka: "Čo si želáte?", mnozstvo: "Koľko ľudí?", jednotka: "os.", rozsah: [1, 8, 1, 1], typy: [["Pánsky strih", 18], ["Dámsky strih", 35], ["Farbenie", 60]], doplnky: [["Umytie a masáž", 5, true], ["Úprava brady", 12, true]] },
    onas: "Sme malé štúdio, kde na vás máme čas.\n\nNajprv sa pýtame, až potom striháme. Povieme vám aj to, keď by zmena vlasom neprospela.",
    postup: KROKY, faq: [["Ako zruším termín?", "Zavolajte alebo napíšte aspoň deň vopred."], ["Striháte aj deti?", "Áno, radi. Prvý strih si necháme na pokojnejšiu časť dňa."], ["Dá sa platiť kartou?", "Áno, kartou aj v hotovosti."]] },
  { id: "salon", nazov: "Kozmetika a masáže", tema: "jemny", ciel: "termin", heroVariant: "rozdelene",
    foto: "/stavitel/koncepty/foto-ticho.webp", fotoAlt: "Wellness miestnosť s uterákmi a sviečkou",
    nadpis: "Hodina, ktorá patrí len vám", podnadpis: "Ošetrenia pleti, masáže a starostlivosť o ruky v pokojnom salóne.",
    sluzby: [["srdce", "Ošetrenie pleti", "Podľa typu pleti, s čistením a maskou.", "od 45 €"], ["list", "Klasická masáž", "Chrbát a šija alebo celé telo.", "od 30 €"], ["hviezda", "Manikúra", "Úprava nechtov, lak alebo gél.", "od 25 €"], ["kvapka", "Obočie a mihalnice", "Tvarovanie, farbenie a laminácia.", "od 15 €"]],
    kalk: { otazka: "Aké ošetrenie?", mnozstvo: "Koľko návštev?", jednotka: "×", rozsah: [1, 10, 1, 1], typy: [["Pleť", 45], ["Masáž", 30], ["Manikúra", 25]], doplnky: [["Darčekové balenie", 5], ["Aromaterapia", 6, true]] },
    onas: "Do salónu prichádzate oddychovať, nie počúvať predajné reči.\n\nPri prvej návšteve si prejdeme, čo vaša pleť potrebuje, a odporučíme len to, čo má zmysel.",
    postup: KROKY, faq: [["Čo si mám priniesť?", "Nič. Všetko potrebné máme v salóne."], ["Predávate darčekové poukazy?", "Áno, na sumu aj na konkrétne ošetrenie."], ["Som tehotná, môžem prísť?", "Povedzte nám to pri objednaní. Niektoré ošetrenia vynecháme alebo upravíme."]] },
  { id: "gastro", nazov: "Kaviareň a reštaurácia", tema: "remeselny", ciel: "termin", heroVariant: "ramik",
    foto: "/stavitel/koncepty/foto-trattoria.webp", fotoAlt: "Pec na drevo a cesto na pizzu",
    nadpis: "Káva, koláče a miesto, kde sa dá posedieť", podnadpis: "Pečieme každé ráno. Stôl si zarezervujete online.",
    sluzby: [["salka", "Raňajky", "Podávame celé dopoludnie."], ["list", "Obedy", "Krátke menu, ktoré sa mení podľa sezóny."], ["srdce", "Koláče a torty", "Z vlastnej kuchyne, aj na objednávku."], ["bublina", "Oslavy", "Priestor vám vieme vyhradiť."]],
    kalk: { otazka: "Akú akciu plánujete?", mnozstvo: "Koľko hostí?", jednotka: "hostí", rozsah: [10, 80, 5, 25], min: 150, typy: [["Káva a koláče", 9], ["Raut", 19], ["Večera s menu", 32]], doplnky: [["Torta", 60], ["Výzdoba", 80], ["Uzavretá spoločnosť", 200]] },
    onas: "Začali sme preto, že nám v okolí chýbalo miesto, kam by sme sami radi chodili.\n\nVaríme z toho, čo je práve dobré, a menu držíme krátke.",
    postup: KROKY, faq: [["Máte bezlepkové možnosti?", "Áno. Pri alergii to povedzte obsluhe, aby sme dali pozor aj pri príprave."], ["Môžem prísť so psom?", "Áno, misku s vodou prinesieme."], ["Dá sa objednať torta?", "Áno, ideálne niekoľko dní vopred."]] },
  { id: "fitness", nazov: "Fitness a tréningy", tema: "nocny", ciel: "termin", heroVariant: "stred",
    foto: "/stavitel/koncepty/foto-zelezo.webp", fotoAlt: "Posilňovňa s činkami a kotúčmi",
    nadpis: "Tréning, na ktorý si nájdete čas", podnadpis: "Osobné aj skupinové tréningy. Prvý raz sa len porozprávame a vyskúšate si to.",
    sluzby: [["cinka", "Osobný tréning", "Plán podľa vášho cieľa a zdravia."], ["srdce", "Skupinové hodiny", "Malé skupiny, aby mal tréner prehľad."], ["graf", "Tréningový plán", "Na samostatné cvičenie, s kontrolou techniky."]],
    kalk: { otazka: "Aký tréning?", mnozstvo: "Koľkokrát za mesiac?", jednotka: "×", rozsah: [1, 20, 1, 4], typy: [["Osobný", 28], ["Vo dvojici", 18], ["Skupinový", 9]], doplnky: [["Úvodná diagnostika", 35], ["Plán na doma", 25]] },
    onas: "Netrénujeme ľudí podľa šablóny.\n\nZačneme tým, čo zvládnete dnes, a pridávame, keď je na to telo pripravené.",
    postup: [["Prvé stretnutie", "Zistíme, čo chcete a čo vás brzdí."], ["Plán", "Dostanete tréningy, ktoré sa dajú stihnúť."], ["Tréning", "Technika má prednosť pred váhou."]],
    faq: [["Som úplný začiatočník. Vadí to?", "Vôbec nie. Začneme od základov."], ["Čo ak ma niečo bolí?", "Povedzte nám to vopred. Pri zdravotných ťažkostiach sa najprv poraďte s lekárom."], ["Čo si mám priniesť?", "Oblečenie, čistú obuv, uterák a vodu."]] },
  { id: "poradenstvo", nazov: "Účtovníctvo a poradenstvo", tema: "redakcny", ciel: "cena", heroVariant: "rozdelene",
    foto: "/stavitel/koncepty/foto-ucty.webp", fotoAlt: "Pokojná kancelária s dokladmi na stole",
    nadpis: "Čísla v poriadku, hlava voľná", podnadpis: "Účtovníctvo, mzdy a dane pre živnostníkov a menšie firmy. Rozprávame po slovensky, nie po úradnícky.",
    sluzby: [["graf", "Vedenie účtovníctva", "Jednoduché aj podvojné, priebežne každý mesiac."], ["kniha", "Mzdy", "Výplatné pásky, prihlásenia a výkazy."], ["stit", "Daňové priznania", "Pripravíme, podáme a postrážime termíny."], ["bublina", "Konzultácie", "Skôr než podpíšete alebo kúpite niečo veľké."]],
    kalk: { otazka: "Aká je vaša forma?", mnozstvo: "Koľko dokladov mesačne?", jednotka: "dokladov", rozsah: [10, 300, 10, 40], zaklad: 40, min: 60, typy: [["Živnostník", 1], ["Firma bez DPH", 1.6], ["Platiteľ DPH", 2.2]], doplnky: [["Mzdy pre 1 – 5 ľudí", 60], ["Daňové priznanie", 25]] },
    onas: "Staráme sa o firmy, ktoré chcú vedieť, na čom sú.\n\nKeď sa blíži termín, ozveme sa prví my.",
    postup: [["Krátky rozhovor", "Zistíme, čo potrebujete a čo už máte."], ["Prevzatie", "Doklady aj prístupy vybavíme s predošlým účtovníkom."], ["Pravidelný režim", "Vy posielate doklady, my strážime zvyšok."]],
    faq: [["Môžem prejsť počas roka?", "Áno, prevzatie sa dá urobiť aj počas roka."], ["Ako vám posielam doklady?", "E-mailom, cez zdieľaný priečinok alebo osobne."], ["Kto ručí za chyby?", "Za chyby v našej práci zodpovedáme my. Podmienky sú v zmluve."]] },
  { id: "fotograf", nazov: "Fotograf a kameraman", tema: "redakcny", ciel: "dopyt", heroVariant: "ramik",
    nadpis: "Fotky, ku ktorým sa budete vracať", podnadpis: "Svadby, rodiny a firmy. Bez strnulých póz.",
    sluzby: [["srdce", "Svadby", "Od príprav po prvý tanec."], ["fotak", "Rodiny a portréty", "Vonku alebo u vás doma."], ["graf", "Firmy a produkty", "Na web, sociálne siete aj tlač."]],
    kalk: { otazka: "Čo fotíme?", mnozstvo: "Koľko hodín?", jednotka: "hod", rozsah: [1, 12, 1, 3], zaklad: 40, min: 120, typy: [["Rodina alebo portrét", 70], ["Firma", 90], ["Svadba", 110]], doplnky: [["Krátke video", 250], ["Tlačený album", 120], ["Druhý fotograf", 45, true]] },
    onas: "Najradšej fotím vtedy, keď na mňa zabudnete.\n\nPred fotením si zavoláme, aby ste vedeli, čo čakať, a ja som vedel, na čom vám záleží.",
    postup: [["Zavoláme si", "Dohodneme miesto, čas a štýl."], ["Fotíme", "V pokoji a bez pózovania."], ["Vyberiete si", "Fotky dostanete v online galérii."]],
    faq: [["Kedy budú fotky hotové?", "Termín si dohodneme vopred, pri svadbe býva dlhší."], ["Dostanem všetky fotky?", "Dostanete výber upravených fotiek. Rozmazané a duplicitné vyradím."], ["Cestujete?", "Áno, dopravu dopočítame podľa vzdialenosti."]] },
  { id: "zahrada", nazov: "Záhrady a exteriér", tema: "cisty", ciel: "cena", heroVariant: "plne",
    nadpis: "Záhrada, v ktorej budete sedieť, nie robiť", podnadpis: "Návrh, trávniky, závlahy a pravidelná údržba.",
    sluzby: [["list", "Návrh záhrady", "Podľa svetla, pôdy a času, ktorý jej chcete venovať."], ["strom", "Výsadba", "Rastliny, ktoré u vás naozaj porastú."], ["kvapka", "Automatická závlaha", "Zavlaží sama, aj keď ste na dovolenke."], ["noznice", "Údržba", "Kosenie, strihanie a jarný aj jesenný servis."]],
    kalk: { otazka: "Čo potrebujete?", mnozstvo: "Aká veľká je záhrada?", jednotka: "m²", rozsah: [50, 2000, 50, 300], min: 60, typy: [["Kosenie", 0.2], ["Nový trávnik", 7], ["Závlaha", 9]], doplnky: [["Strihanie živého plota", 60], ["Odvoz zelene", 40], ["Návrh záhrady", 250]] },
    onas: "Radi plánujeme dopredu. Dobrá záhrada vyzerá dobre aj o päť rokov, nielen v deň odovzdania.",
    postup: [["Obhliadka", "Pozrieme pozemok, svetlo a pôdu."], ["Návrh a cena", "Uvidíte, čo kde bude a koľko to stojí."], ["Realizácia", "Pozemok po sebe upraceme."]],
    faq: [["Kedy je najlepší čas začať?", "Na výsadbu jar a jeseň. Návrh sa oplatí riešiť cez zimu."], ["Staráte sa aj o existujúce záhrady?", "Áno, jednorazovo aj pravidelne."], ["Ujme sa všetko?", "Pri správnej starostlivosti väčšina rastlín áno. Povieme vám, ako na to."]] },
  { id: "deti", nazov: "Deti a krúžky", tema: "hravy", ciel: "dopyt", heroVariant: "rozdelene",
    nadpis: "Krúžok, z ktorého sa deťom nechce domov", podnadpis: "Tvorivé dielne, krúžky a oslavy v malých skupinách.",
    sluzby: [["hviezda", "Tvorivé dielne", "Maľovanie, lepenie a stavanie."], ["kniha", "Pravidelné krúžky", "Raz do týždňa, rovnaká partia."], ["srdce", "Narodeninové oslavy", "Program aj upratovanie je na nás."]],
    kalk: { otazka: "Čo pripravíme?", mnozstvo: "Koľko detí?", jednotka: "detí", rozsah: [4, 25, 1, 10], zaklad: 40, min: 90, typy: [["Tvorivá dielňa", 9], ["Oslava", 14]], doplnky: [["Torta", 45], ["Maľovanie na tvár", 50], ["Hodina navyše", 40]] },
    onas: "Skupiny držíme malé, aby mal každý priestor.\n\nRodičia vedia, čo sme robili, a deti si výrobok nesú domov.",
    postup: KROKY, faq: [["Od akého veku?", "Napíšte nám vek dieťaťa a poradíme vhodnú skupinu."], ["Môžem ostať s dieťaťom?", "Prvý raz pokojne áno."], ["Čo s alergiami?", "Napíšte nám ich vopred, prispôsobíme občerstvenie aj materiál."]] },
  { id: "zvierata", nazov: "Starostlivosť o zvieratá", tema: "hravy", ciel: "termin", heroVariant: "rozdelene",
    nadpis: "Pes sa bude tešiť skôr než vy", podnadpis: "Strihanie, kúpanie a venčenie s ľuďmi, ktorí na to majú trpezlivosť.",
    sluzby: [["noznice", "Strihanie a úprava", "Podľa plemena aj podľa vás.", "od 30 €"], ["kvapka", "Kúpanie", "Šetrné prípravky, vyčesanie a vysušenie.", "od 20 €"], ["labka", "Venčenie a stráženie", "Keď ste v práci alebo na dovolenke.", "od 10 €"]],
    kalk: { otazka: "Aký veľký je váš pes?", mnozstvo: "Koľko návštev?", jednotka: "×", rozsah: [1, 10, 1, 1], typy: [["Malý", 28], ["Stredný", 38], ["Veľký", 52]], doplnky: [["Strihanie pazúrikov", 6, true], ["Rozčesávanie", 15, true]] },
    onas: "Zvieraťu dáme čas, aby si zvyklo.\n\nKeď sa bojí, spravíme prestávku. Nič nerobíme nasilu.",
    postup: KROKY, faq: [["Čo ak sa môj pes bojí?", "Povedzte nám to. Prvú návštevu spravíme kratšiu."], ["Potrebujem očkovací preukaz?", "Áno, prineste ho na prvú návštevu."], ["Môžem počkať pri ňom?", "Áno, ak ho to upokojí."]] },
  { id: "kvety", nazov: "Kvetinárstvo", tema: "zahon", ciel: "dopyt", heroVariant: "stred",
    foto: "/stavitel/koncepty/foto-zahon.webp", fotoAlt: "Kvetinárstvo s čerstvými kvetmi vo vedrách",
    nadpis: "Kytica, ktorá vyzerá ako *natrhaná ráno*", podnadpis: "Viažeme zo sezónnych kvetov. Na stôl, na svadbu aj len tak.",
    sluzby: [["kvapka", "Kytice", "Zo sezónnych kvetov, vo farbách podľa vás.", "od 25 €"], ["srdce", "Svadby", "Kytica, pierka aj výzdoba stolov."], ["list", "Vence", "Na dvere, na stôl aj na rozlúčku.", "od 35 €"]],
    kalk: { otazka: "Čo uviažeme?", mnozstvo: "Koľko kusov?", jednotka: "ks", rozsah: [1, 20, 1, 1], typy: [["Malá kytica", 25], ["Veľká kytica", 45], ["Veniec", 35]], doplnky: [["Doručenie", 8], ["Kartička s odkazom", 2, true]] },
    onas: "Kvety vyberáme podľa toho, čo práve kvitne.\n\nPreto dve kytice od nás nikdy nie sú rovnaké.",
    postup: [["Napíšete nám", "Príležitosť, farby a rozpočet."], ["Navrhneme", "Povieme vám, čo bude v ten deň najkrajšie."], ["Uviažeme", "Vyzdvihnete si ju alebo ju doručíme."]],
    faq: [["Dá sa vybrať konkrétny kvet?", "Ak je práve v sezóne, áno. Inak navrhneme podobný."], ["Doručujete?", "Áno, po meste a okolí."], ["Ako dlho kytica vydrží?", "Pri výmene vody každé dva dni zvyčajne týždeň."]] },
  { id: "obchod", nazov: "Obchod", tema: "vzor", ciel: "dopyt", heroVariant: "rozdelene",
    foto: "/stavitel/koncepty/foto-obchod.webp", fotoAlt: "Interiér malého obchodu s drevenými policami",
    nadpis: "Veci, ktoré *majú príbeh*", podnadpis: "Malá ponuka, ktorú poznáme do posledného kusu. Vyberte si a napíšte nám.",
    sluzby: [["hviezda", "Prvý produkt", "Krátky popis, materiál alebo veľkosť.", "29 €"], ["hviezda", "Druhý produkt", "Krátky popis, materiál alebo veľkosť.", "39 €"], ["hviezda", "Tretí produkt", "Krátky popis, materiál alebo veľkosť.", "49 €"], ["hviezda", "Štvrtý produkt", "Krátky popis, materiál alebo veľkosť.", "35 €"]],
    kalk: { otazka: "Čo chcete objednať?", mnozstvo: "Koľko kusov?", jednotka: "ks", rozsah: [1, 100, 1, 1], typy: [["Základný", 29], ["Vlastný návrh", 45]], doplnky: [["Darčekové balenie", 4, true], ["Doprava", 5]] },
    onas: "Predávame len to, čo by sme si kúpili sami.",
    postup: [["Vyberiete si", "V ponuke alebo osobne v predajni."], ["Potvrdíme", "Ozveme sa s dostupnosťou a cenou dopravy."], ["Pošleme", "Alebo si tovar vyzdvihnete u nás."]],
    faq: [["Ako zaplatím?", "Doplňte spôsoby platby, ktoré naozaj prijímate."], ["Môžem tovar vrátiť?", "Doplňte svoje podmienky vrátenia."], ["Ako rýchlo posielate?", "Doplňte, čo naozaj viete dodržať."]] },
  { id: "interier", nazov: "Interiérový dizajn", tema: "atelier", ciel: "dopyt", heroVariant: "stred",
    nadpis: "Byt, do ktorého sa *tešíte vrátiť*", podnadpis: "Navrhneme priestor podľa toho, ako v ňom naozaj žijete. Od náčrtu po posledný vankúš.",
    sluzby: [["dom", "Návrh interiéru", "Rozloženie, farby a svetlo podľa vášho dňa."], ["fotak", "3D vizualizácia", "Uvidíte výsledok skôr, než niečo kúpite."], ["list", "Výber materiálov", "Vzorky, ktoré si môžete chytiť do ruky."], ["kluc", "Realizácia", "Postrážime remeselníkov aj termíny."]],
    kalk: { otazka: "Čo potrebujete?", mnozstvo: "Aká veľká je plocha?", jednotka: "m²", rozsah: [10, 250, 5, 60], min: 250, typy: [["Konzultácia a návrh", 15], ["Návrh s vizualizáciou", 28], ["Návrh a dozor", 42]], doplnky: [["Nákupný zoznam", 120], ["Návrh osvetlenia", 180]] },
    onas: "Prvá otázka nie je, aký štýl máte radi.\n\nPýtame sa, kde ráno pijete kávu a kam odkladáte kľúče. Z toho vznikne byt, ktorý funguje.",
    postup: [["Stretneme sa", "Najlepšie priamo v priestore."], ["Návrh", "Dostanete pôdorys, farby a vizualizáciu."], ["Úpravy", "Doladíme, čo vám nesedí."], ["Realizácia", "Dohliadneme, aby to vyzeralo ako na návrhu."]],
    faq: [["Navrhujete aj jednu miestnosť?", "Áno, aj jednu miestnosť."], ["Musím vyhodiť starý nábytok?", "Nie. Čo má zmysel, to zapracujeme."], ["Kedy vás osloviť?", "Ideálne pred rekonštrukciou, kým sa dajú meniť rozvody."]] },
  { id: "aplikacia", nazov: "Aplikácia a IT", tema: "signal", ciel: "dopyt", heroVariant: "rozdelene",
    nadpis: "Technológia, ktorá *nevyžaduje návod*", podnadpis: "Povedzte jednou vetou, čo aplikácia vyrieši. Druhá veta povie, pre koho je.",
    sluzby: [["blesk", "Prvá funkcia", "Čo vďaka nej človek stihne rýchlejšie."], ["stit", "Bezpečnosť", "Čo chránite a ako."], ["bublina", "Podpora", "Ako sa k vám používateľ dostane."]],
    kalk: { otazka: "Aký balík?", mnozstvo: "Koľko používateľov?", jednotka: "ľudí", rozsah: [1, 200, 1, 10], min: 19, typy: [["Základ", 4], ["Tím", 7], ["Firma", 11]], doplnky: [["Zaškolenie", 150], ["Napojenie na iný systém", 300]] },
    onas: "Napíšte, prečo ste to začali stavať. Ľudia si zapamätajú dôvod, nie zoznam funkcií.",
    postup: [["Vyskúšate", "Bez platobnej karty."], ["Nastavíme", "Pomôžeme s prvým spustením."], ["Používate", "Keď niečo nesedí, ozvete sa."]],
    faq: [["Koľko to stojí?", "Doplňte skutočnú cenu."], ["Na čom to beží?", "Doplňte podporované zariadenia."], ["Kde sú moje dáta?", "Doplňte, kde dáta ukladáte a kto k nim má prístup."]] },
  { id: "ine", nazov: "Iný odbor", tema: "cisty", ciel: "dopyt", heroVariant: "typo",
    nadpis: "Jedna veta o tom, s čím pomáhate", podnadpis: "Druhá veta povie, komu a kde.",
    sluzby: [["hviezda", "Prvá služba", "Čo za to zákazník dostane."], ["hviezda", "Druhá služba", "Čo za to zákazník dostane."], ["hviezda", "Tretia služba", "Čo za to zákazník dostane."]],
    kalk: { otazka: "Čo potrebujete?", mnozstvo: "Aký rozsah?", jednotka: "hod", rozsah: [1, 40, 1, 5], typy: [["Základ", 25], ["Rozšírené", 40]], doplnky: [["Doplnok", 20]] },
    onas: "Napíšte, kto ste a prečo to robíte.", postup: KROKY, faq: [["Kde pôsobíte?", "Doplňte mesto a okolie."], ["Ako rýchlo sa ozvete?", "Doplňte, čo naozaj viete dodržať."]] },
];
export const odbor = (id: string) => ODBORY.find((x) => x.id === id) ?? ODBORY[ODBORY.length - 1];

export const vzorovaKalkulacka = (o: Odbor) => novaSekcia("kalkulacka", {
  data: { otazkaTyp: o.kalk.otazka, otazkaMnozstvo: o.kalk.mnozstvo, jednotka: o.kalk.jednotka, min: o.kalk.rozsah[0], max: o.kalk.rozsah[1], krok: o.kalk.rozsah[2], predvolene: o.kalk.rozsah[3], zaklad: o.kalk.zaklad ?? 0, minCena: o.kalk.min ?? 0 },
  zoznamy: { typy: o.kalk.typy.map(([nazov, cena]) => ({ nazov, cena })), doplnky: o.kalk.doplnky.map(([nazov, cena, zaJednotku]) => ({ nazov, cena, zaJednotku: Boolean(zaJednotku) })) },
});

/** Nová sekcia s textami podľa odboru, nie s prázdnou šablónou. */
export function sekciaPreOdbor(typ: TypSekcie, o: Odbor): Sekcia {
  const poz = (p: Polozka[]) => ({ zoznamy: { polozky: p } });
  switch (typ) {
    case "hero": return novaSekcia("hero", { variant: o.heroVariant, data: { nadpis: o.nadpis, podnadpis: o.podnadpis, obrazok: o.foto ?? "", alt: o.fotoAlt ?? "" } });
    case "sluzby": return novaSekcia("sluzby", poz(o.sluzby.map(([ikona, nazov, text, cena]) => ({ ikona, nazov, text, cena: cena ?? "" }))));
    case "kalkulacka": return vzorovaKalkulacka(o);
    case "rezervacia": return novaSekcia("rezervacia", poz(o.sluzby.map(([, nazov]) => ({ nazov }))));
    case "onas": return novaSekcia("onas", { data: { text: o.onas } });
    case "postup": return novaSekcia("postup", poz(o.postup.map(([nazov, text]) => ({ nazov, text }))));
    case "faq": return novaSekcia("faq", poz(o.faq.map(([otazka, odpoved]) => ({ otazka, odpoved }))));
    case "galeria": return novaSekcia("galeria", poz(Array.from({ length: 6 }, () => ({}) as Polozka)));
    case "cennik": return novaSekcia("cennik", poz(o.sluzby.map(([, nazov, text, cena]) => ({ nazov, text, cena: cena || "podľa dohody" }))));
    default: return novaSekcia(typ);
  }
}

export type Zadanie = { odbor: string; nazov: string; mesto: string; telefon: string; email: string; ciel: Ciel; tema?: string };

/** Zo štyroch odpovedí v sprievodcovi poskladá celý web. */
export function zostavWeb(z: Zadanie): Stav {
  const o = odbor(z.odbor);
  const t = tema(z.tema ?? o.tema);
  const hlavny: TypSekcie = z.ciel === "cena" ? "kalkulacka" : z.ciel === "termin" ? "rezervacia" : "kontakt";
  const tlacidlo = { cena: "Vypočítať cenu", termin: "Vybrať termín", dopyt: "Napísať nám" }[z.ciel];
  const poradie: TypSekcie[] = z.ciel === "cena" ? ["hero", "kalkulacka", "sluzby", "postup", "galeria", "onas", "faq", "kontakt"]
    : z.ciel === "termin" ? ["hero", "sluzby", "rezervacia", "galeria", "onas", "faq", "kontakt"] : ["hero", "galeria", "sluzby", "postup", "onas", "faq", "vyzva", "kontakt"];
  const sekcie = poradie.map((typ) => sekciaPreOdbor(typ, o));
  Object.assign(sekcie[0].data, { tlacidlo1: tlacidlo, ciel1: hlavny, tlacidlo2: z.telefon ? "Zavolať" : "Čo robíme", ciel2: z.telefon ? "telefon" : "sluzby", poznamka: z.mesto ? `${z.mesto} a okolie` : "" });
  /* Susedné sekcie nesmú mať rovnaké pozadie, inak sa zlejú. */
  sekcie.forEach((s, i) => { if (s.typ === "kontakt" || s.typ === "vyzva") return; s.pozadie = i % 2 ? "plocha" : "zaklad"; });
  const nazov = z.nazov.trim() || "Názov firmy";
  return {
    v: 1, odbor: o.id, jazyk: "sk",
    firma: { nazov, mesto: z.mesto.trim(), adresa: "", telefon: z.telefon.trim(), email: z.email.trim(), logo: "", instagram: "", facebook: "", dopytyUrl: "", hodiny: ["8:00-17:00", "8:00-17:00", "8:00-17:00", "8:00-17:00", "8:00-17:00", "", ""] },
    styl: { ...t.styl }, seo: { titulok: [nazov, o.id === "ine" ? "" : o.nazov, z.mesto.trim()].filter(Boolean).join(" | "), popis: o.podnadpis, adresa: "" },
    hlavicka: { tlacidlo, ciel: hlavny, menu: true }, sekcie, vlastneCss: "",
  };
}
