import type { Preklad } from "@/lib/jazyky";

/* ── AGENTI A AUTOMATIZÁCIE ──────────────────────────────────────────
   Jediné miesto s cenami agentov. Sumy sú v eurách BEZ DPH.

   Prečo nastavenie + mesačne a nie jedna cena: agent na rozdiel od webu
   beží ďalej a každý mesiac stojí peniaze — volania do modelu, hosting,
   dohľad a opravy, keď sa klientovi niečo zmení. Jednorazová cena by
   tie náklady nepokryla.

   Pravidlá textov: žiadne vymyslené čísla, percentá ani ušetrené hodiny.
   To sa dá povedať až po meraní u konkrétnej firmy.
   ─────────────────────────────────────────────────────────────────── */

export type Agent = {
  id: string;
  nazov: Preklad;
  /** Jedna veta: komu a na čo to je. */
  veta: Preklad;
  /** Čo agent robí. */
  robi: Preklad[];
  /** Čo potrebujeme od klienta, aby sa dal spustiť. */
  treba: Preklad[];
  /** Jednorazové nastavenie, € bez DPH. */
  nastavenie: number;
  /** Mesačný paušál, € bez DPH. */
  mesacne: number;
  /** Čo paušál zahŕňa a kde má strop. Prázdne = netreba nič dodať. */
  strop: Preklad | null;
  /** Za ako dlho ho spustíme. */
  spustenie: Preklad;
  /** Cesta v SVG, 24 × 24. */
  ikona: string;
};

export const DPH = 0.23;
/** Suma s DPH z ceny bez DPH. */
export const sDph = (eur: number) => Math.round(eur * (1 + DPH) * 100) / 100;
/** Cena z cenníka (eurá bez DPH) na centy s DPH — v nich sa platí. */
export const centySDph = (eur: number) => Math.round(eur * (1 + DPH) * 100);
/** Agent podľa id, alebo null. Z prehliadača sa berie len id. */
export const agent = (id: unknown) => AGENTI.find((a) => a.id === id) ?? null;

export const AGENTI: Agent[] = [
  {
    id: "dopyty",
    nazov: { sk: "Agent na dopyty", cs: "Agent na poptávky", en: "Enquiry agent", hu: "Ajánlatkérés-ügynök", de: "Anfragen-Agent" },
    veta: {
      sk: "Číta, čo vám príde z webu a z e-mailu, a pripraví to tak, aby ste sa len rozhodli.",
      cs: "Čte, co vám přijde z webu a e-mailu, a připraví to tak, abyste se jen rozhodli.",
      en: "Reads what arrives from your site and inbox and prepares it so you only decide.",
      hu: "Elolvassa, ami a webhelyről és a postafiókból érkezik, és előkészíti, hogy Önnek csak dönteni kelljen.",
      de: "Liest, was über Website und Postfach hereinkommt, und bereitet es so auf, dass Sie nur noch entscheiden.",
    },
    robi: [
      { sk: "Roztriedi dopyty podľa toho, o čo ide a ako súria.", cs: "Roztřídí poptávky podle toho, o co jde a jak spěchají.", en: "Sorts enquiries by topic and urgency.", hu: "Téma és sürgősség szerint rendezi az ajánlatkéréseket.", de: "Sortiert Anfragen nach Thema und Dringlichkeit." },
      { sk: "Na bežné otázky odpovie sám, vaším tónom.", cs: "Na běžné otázky odpoví sám, vaším tónem.", en: "Answers routine questions itself, in your tone.", hu: "A szokásos kérdésekre maga válaszol, az Ön hangnemén.", de: "Beantwortet Routinefragen selbst, in Ihrem Ton." },
      { sk: "Údaje zapíše, kam patria, a dôležité pošle vám.", cs: "Údaje zapíše, kam patří, a důležité pošle vám.", en: "Logs the details where they belong and passes the important ones to you.", hu: "Rögzíti az adatokat a helyükre, a fontosakat továbbítja Önnek.", de: "Trägt die Daten ein, wohin sie gehören, und leitet Wichtiges an Sie weiter." },
    ],
    treba: [
      { sk: "Prístup k schránke alebo formuláru na webe", cs: "Přístup ke schránce nebo formuláři na webu", en: "Access to the mailbox or web form", hu: "Hozzáférés a postafiókhoz vagy a webűrlaphoz", de: "Zugang zum Postfach oder Web-Formular" },
      { sk: "Zoznam otázok, ktoré sa opakujú, aj s odpoveďami", cs: "Seznam otázek, které se opakují, i s odpověďmi", en: "A list of recurring questions with your answers", hu: "A visszatérő kérdések listája válaszokkal", de: "Eine Liste wiederkehrender Fragen samt Antworten" },
    ],
    nastavenie: 490, mesacne: 69, strop: null,
    spustenie: { sk: "Spustíme do 2 týždňov", cs: "Spustíme do 2 týdnů", en: "Live within 2 weeks", hu: "2 héten belül elindítjuk", de: "In 2 Wochen startklar" },
    ikona: "M4 6h16v10H9l-5 4z",
  },
  {
    id: "rezervacie",
    nazov: { sk: "Agent na rezervácie", cs: "Agent na rezervace", en: "Booking agent", hu: "Foglalási ügynök", de: "Buchungs-Agent" },
    veta: {
      sk: "Dohodne termín, potvrdí ho a pripomenie ho zákazníkovi. Pre salóny, servisy a ambulancie.",
      cs: "Domluví termín, potvrdí ho a připomene ho zákazníkovi. Pro salony, servisy a ambulance.",
      en: "Agrees a time, confirms it and reminds the customer. For salons, garages and clinics.",
      hu: "Időpontot egyeztet, visszaigazolja és emlékezteti az ügyfelet. Szalonoknak, szervizeknek, rendelőknek.",
      de: "Vereinbart einen Termin, bestätigt ihn und erinnert den Kunden. Für Salons, Werkstätten und Praxen.",
    },
    robi: [
      { sk: "Ponúkne len časy, ktoré máte naozaj voľné.", cs: "Nabídne jen časy, které máte opravdu volné.", en: "Offers only times you actually have free.", hu: "Csak a valóban szabad időpontokat ajánlja.", de: "Bietet nur Zeiten an, die wirklich frei sind." },
      { sk: "Termín zapíše do kalendára a pošle potvrdenie.", cs: "Termín zapíše do kalendáře a pošle potvrzení.", en: "Writes the booking into the calendar and sends confirmation.", hu: "Beírja a foglalást a naptárba és visszaigazolást küld.", de: "Trägt den Termin in den Kalender ein und bestätigt ihn." },
      { sk: "Deň vopred pripomenie, aby zákazník neprišiel.", cs: "Den předem připomene, aby zákazník nezapomněl.", en: "Reminds the day before so nobody forgets.", hu: "Egy nappal előtte emlékeztet, hogy senki ne feledkezzen meg róla.", de: "Erinnert einen Tag vorher, damit niemand es vergisst." },
    ],
    treba: [
      { sk: "Kalendár, do ktorého môže zapisovať", cs: "Kalendář, do kterého může zapisovat", en: "A calendar it may write to", hu: "Egy naptár, amelybe írhat", de: "Einen Kalender, in den er schreiben darf" },
      { sk: "Zoznam služieb s trvaním a otváracie hodiny", cs: "Seznam služeb s trváním a otevírací hodiny", en: "Your services with durations, and opening hours", hu: "A szolgáltatások időtartammal és a nyitvatartás", de: "Leistungen mit Dauer und Öffnungszeiten" },
    ],
    nastavenie: 690, mesacne: 89, strop: null,
    spustenie: { sk: "Spustíme do 2 týždňov", cs: "Spustíme do 2 týdnů", en: "Live within 2 weeks", hu: "2 héten belül elindítjuk", de: "In 2 Wochen startklar" },
    ikona: "M4 5h16v15H4zM4 9h16M8 3v4M16 3v4M9 14l2 2l4-4",
  },
  {
    id: "telefon",
    nazov: { sk: "Agent na telefón a chat", cs: "Agent na telefon a chat", en: "Phone and chat agent", hu: "Telefon- és chat-ügynök", de: "Telefon- und Chat-Agent" },
    veta: {
      sk: "Dvíha telefón a odpovedá v chate aj vtedy, keď nemáte čas. Zákazník nepočúva obsadzovací tón.",
      cs: "Zvedá telefon a odpovídá v chatu i tehdy, kdy nemáte čas. Zákazník neslyší obsazovací tón.",
      en: "Answers the phone and the chat when you can't. No engaged tone for the customer.",
      hu: "Felveszi a telefont és válaszol a chaten akkor is, amikor Ön nem ér rá. Az ügyfél nem foglaltat hall.",
      de: "Geht ans Telefon und antwortet im Chat, wenn Sie keine Zeit haben. Kein Besetztzeichen für den Kunden.",
    },
    robi: [
      { sk: "Odpovie na bežné otázky o cenách, časoch a adrese.", cs: "Odpoví na běžné otázky o cenách, časech a adrese.", en: "Answers routine questions about prices, times and address.", hu: "Válaszol az árakkal, időpontokkal és címmel kapcsolatos kérdésekre.", de: "Beantwortet Fragen zu Preisen, Zeiten und Adresse." },
      { sk: "Zapíše dopyt aj s číslom a pošle vám ho.", cs: "Zapíše poptávku i s číslem a pošle vám ji.", en: "Logs the enquiry with the number and sends it to you.", hu: "Rögzíti az érdeklődést a telefonszámmal és elküldi Önnek.", de: "Notiert die Anfrage mit Nummer und schickt sie Ihnen." },
      { sk: "Čo nevie, prepojí na vás alebo sľúbi, že zavoláte.", cs: "Co neví, přepojí na vás nebo slíbí, že zavoláte.", en: "What it can't handle, it passes to you or promises a call back.", hu: "Amit nem tud, Önhöz kapcsolja vagy visszahívást ígér.", de: "Was er nicht kann, stellt er durch oder sagt einen Rückruf zu." },
    ],
    treba: [
      { sk: "Presmerovanie čísla alebo nové číslo od nás", cs: "Přesměrování čísla nebo nové číslo od nás", en: "Call forwarding, or a new number from us", hu: "Hívásátirányítás vagy tőlünk kapott új szám", de: "Rufumleitung oder eine neue Nummer von uns" },
      { sk: "Jasné hranice, čo smie a čo nesmie sľúbiť", cs: "Jasné hranice, co smí a co nesmí slíbit", en: "Clear limits on what it may and may not promise", hu: "Világos határok arról, mit ígérhet és mit nem", de: "Klare Grenzen, was er zusagen darf und was nicht" },
    ],
    nastavenie: 990, mesacne: 149,
    strop: {
      sk: "V paušáli je 300 minút hovorov mesačne, nad to 0,20 € za minútu.",
      cs: "V paušálu je 300 minut hovorů měsíčně, nad to 0,20 € za minutu.",
      en: "The monthly fee covers 300 call minutes; beyond that €0.20 per minute.",
      hu: "A havidíj 300 hívásperceet tartalmaz, afölött 0,20 € percenként.",
      de: "Im Monatspreis sind 300 Gesprächsminuten enthalten, darüber 0,20 € pro Minute.",
    },
    spustenie: { sk: "Spustíme do 3 týždňov", cs: "Spustíme do 3 týdnů", en: "Live within 3 weeks", hu: "3 héten belül elindítjuk", de: "In 3 Wochen startklar" },
    ikona: "M5 4h4l2 5l-3 2a12 12 0 0 0 5 5l2-3l5 2v4c0 1-1 2-2 2A17 17 0 0 1 3 6c0-1 1-2 2-2z",
  },
  {
    id: "papiere",
    nazov: { sk: "Automatizácia papierov", cs: "Automatizace papírů", en: "Paperwork automation", hu: "Papírmunka-automatizálás", de: "Papierkram-Automatisierung" },
    veta: {
      sk: "Faktúry, doklady a výkazy prejdú samy tam, kam patria. Vy strážite už len výnimky.",
      cs: "Faktury, doklady a výkazy projdou samy tam, kam patří. Vy hlídáte už jen výjimky.",
      en: "Invoices, receipts and reports go where they belong on their own. You watch only the exceptions.",
      hu: "A számlák, bizonylatok és kimutatások maguktól a helyükre kerülnek. Önnek csak a kivételekre kell figyelnie.",
      de: "Rechnungen, Belege und Auswertungen landen von selbst, wo sie hingehören. Sie prüfen nur die Ausnahmen.",
    },
    robi: [
      { sk: "Z dokladu prečíta sumy, dátumy a dodávateľa.", cs: "Z dokladu přečte částky, data a dodavatele.", en: "Reads amounts, dates and supplier from the document.", hu: "Kiolvassa a bizonylatból az összegeket, dátumokat és a szállítót.", de: "Liest Beträge, Daten und Lieferant aus dem Beleg." },
      { sk: "Zapíše ich do systému a doklad založí.", cs: "Zapíše je do systému a doklad založí.", en: "Writes them into your system and files the document.", hu: "Beírja a rendszerbe és iktatja a bizonylatot.", de: "Trägt sie ins System ein und legt den Beleg ab." },
      { sk: "Upozorní, keď niečo chýba alebo nesedí.", cs: "Upozorní, když něco chybí nebo nesedí.", en: "Flags anything missing or inconsistent.", hu: "Jelez, ha valami hiányzik vagy nem stimmel.", de: "Meldet, wenn etwas fehlt oder nicht stimmt." },
    ],
    treba: [
      { sk: "Prístup do účtovného systému alebo priečinka", cs: "Přístup do účetního systému nebo složky", en: "Access to your accounting system or folder", hu: "Hozzáférés a könyvelési rendszerhez vagy mappához", de: "Zugang zum Buchhaltungssystem oder Ordner" },
      { sk: "Pár vzorových dokladov, nech vieme, čo čakať", cs: "Pár vzorových dokladů, ať víme, co čekat", en: "A few sample documents so we know what to expect", hu: "Néhány mintabizonylat, hogy tudjuk, mire számítsunk", de: "Einige Musterbelege, damit wir wissen, was kommt" },
    ],
    nastavenie: 690, mesacne: 89, strop: null,
    spustenie: { sk: "Spustíme do 3 týždňov", cs: "Spustíme do 3 týdnů", en: "Live within 3 weeks", hu: "3 héten belül elindítjuk", de: "In 3 Wochen startklar" },
    ikona: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h7M10 17h5",
  },
];
