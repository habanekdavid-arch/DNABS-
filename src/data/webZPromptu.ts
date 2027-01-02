import type { Lang } from "@/lib/i18n";

/* Texty bloku „Vytvor si web pomocou pár viet“. Web vzniká po slovensky,
   preto sú príklady slovenské a v ostatných jazykoch to píšeme vopred. */
type Texty = {
  stitok: string; nadpis: string; sub: string; pole: string; vzor: string; priklady: string; fotky: string; fotkyPopis: string; logo: string; odober: string;
  nazov: string; nazovPomoc: string; tlacidlo: string; cena: string;
  ma: [string, string, string, string, string]; napoveda: string;
  kroky: [string, string, string]; kratke: string; chyba: string; velkeFotky: string; limit: string;
};
export const TEXTY: Record<Lang, Texty> = {
  sk: {
    stitok: "[ FIG.01 — web z pár viet ]", nadpis: "Vytvor si web pomocou pár viet", sub: "Napíš, čo robíš, a pridaj fotky. Hotový náhľad svojho webu uvidíš o chvíľu. Rýchlejšie to už nejde.",
    pole: "Opíš svoju firmu", vzor: "Vložiť vzor na vyplnenie", priklady: "Skús príklad:", fotky: "Pridať fotky", fotkyPopis: "Prvá pôjde na úvod. Najviac 8.", logo: "Pridať logo", odober: "Odobrať",
    nazov: "Ako sa firma volá?", nazovPomoc: "Názov sme v texte nenašli. Doplň ho, nech ho hneď vidíš na webe.", tlacidlo: "Vytvoriť môj web", cena: "Náhľad je zadarmo a bez registrácie.",
    ma: ["Názov", "Mesto", "Služby", "Kontakt", "Farby"], napoveda: "Čím viac napíšeš, tým presnejší web bude. Povinné nie je nič z toho.",
    kroky: ["Čítam tvoj text", "Skladám stránku", "Ukladám náhľad"], kratke: "Napíš aspoň jednu vetu o svojej firme.", chyba: "Nepodarilo sa spojiť so serverom. Skús to znova.", velkeFotky: "Fotky sú spolu príliš veľké. Uber niektorú a skús to znova.", limit: "Zmestí sa najviac 8 fotiek.",
  },
  cs: {
    stitok: "[ FIG.01 — web z pár vět ]", nadpis: "Vytvoř si web pomocí pár vět", sub: "Napiš, co děláš, a přidej fotky. Hotový náhled svého webu uvidíš za chvíli. Rychleji už to nejde. Web vznikne slovensky, češtinu doladíme spolu.",
    pole: "Popiš svou firmu", vzor: "Vložit vzor k vyplnění", priklady: "Zkus příklad:", fotky: "Přidat fotky", fotkyPopis: "První půjde na úvod. Nejvýše 8.", logo: "Přidat logo", odober: "Odebrat",
    nazov: "Jak se firma jmenuje?", nazovPomoc: "Název jsme v textu nenašli. Doplň ho, ať ho hned vidíš na webu.", tlacidlo: "Vytvořit můj web", cena: "Náhled je zdarma a bez registrace.",
    ma: ["Název", "Město", "Služby", "Kontakt", "Barvy"], napoveda: "Čím víc napíšeš, tím přesnější web bude. Povinné není nic z toho.",
    kroky: ["Čtu tvůj text", "Skládám stránku", "Ukládám náhled"], kratke: "Napiš alespoň jednu větu o své firmě.", chyba: "Nepodařilo se spojit se serverem. Zkus to znovu.", velkeFotky: "Fotky jsou dohromady příliš velké. Uber některou a zkus to znovu.", limit: "Vejde se nejvýše 8 fotek.",
  },
  en: {
    stitok: "[ FIG.01 — a website from a few sentences ]", nadpis: "Create your website in a few sentences", sub: "Write what you do and add photos. You will see a finished preview in a moment. It does not get faster than this. The site is written in Slovak; we add other languages with you.",
    pole: "Describe your business", vzor: "Insert a template to fill in", priklady: "Try an example:", fotky: "Add photos", fotkyPopis: "The first one goes at the top. Up to 8.", logo: "Add logo", odober: "Remove",
    nazov: "What is your business called?", nazovPomoc: "We could not find the name in your text. Add it so you see it on the site.", tlacidlo: "Create my website", cena: "The preview is free, no sign-up.",
    ma: ["Name", "Town", "Services", "Contact", "Colours"], napoveda: "The more you write, the closer the site will be. None of it is required.",
    kroky: ["Reading your text", "Building the page", "Saving the preview"], kratke: "Write at least one sentence about your business.", chyba: "Could not reach the server. Please try again.", velkeFotky: "The photos are too large together. Remove one and try again.", limit: "Up to 8 photos fit.",
  },
  hu: {
    stitok: "[ FIG.01 — weboldal pár mondatból ]", nadpis: "Készíts weboldalt pár mondatból", sub: "Írd le, mivel foglalkozol, és adj hozzá fotókat. Pár pillanat múlva látod a kész előnézetet. Ennél gyorsabb nem lehet. Az oldal szlovákul készül, a magyart közösen hozzáadjuk.",
    pole: "Írd le a cégedet", vzor: "Kitölthető minta beillesztése", priklady: "Próbálj egy példát:", fotky: "Fotók hozzáadása", fotkyPopis: "Az első kerül a nyitóképre. Legfeljebb 8.", logo: "Logó hozzáadása", odober: "Eltávolítás",
    nazov: "Mi a cég neve?", nazovPomoc: "A szövegben nem találtuk a nevet. Írd be, hogy rögtön lásd az oldalon.", tlacidlo: "Weboldalam létrehozása", cena: "Az előnézet ingyenes, regisztráció nélkül.",
    ma: ["Név", "Város", "Szolgáltatások", "Kapcsolat", "Színek"], napoveda: "Minél többet írsz, annál pontosabb lesz az oldal. Egyik sem kötelező.",
    kroky: ["Olvasom a szöveged", "Összeállítom az oldalt", "Mentem az előnézetet"], kratke: "Írj legalább egy mondatot a cégedről.", chyba: "Nem sikerült elérni a szervert. Próbáld újra.", velkeFotky: "A fotók együtt túl nagyok. Vegyél el egyet, és próbáld újra.", limit: "Legfeljebb 8 fotó fér el.",
  },
  de: {
    stitok: "[ FIG.01 — Website aus ein paar Sätzen ]", nadpis: "Erstelle deine Website mit ein paar Sätzen", sub: "Schreib, was du machst, und füge Fotos hinzu. Gleich siehst du die fertige Vorschau. Schneller geht es nicht. Die Seite entsteht auf Slowakisch, Deutsch ergänzen wir gemeinsam.",
    pole: "Beschreibe deine Firma", vzor: "Vorlage zum Ausfüllen einfügen", priklady: "Beispiel testen:", fotky: "Fotos hinzufügen", fotkyPopis: "Das erste kommt nach oben. Höchstens 8.", logo: "Logo hinzufügen", odober: "Entfernen",
    nazov: "Wie heißt die Firma?", nazovPomoc: "Wir haben den Namen im Text nicht gefunden. Ergänze ihn, damit du ihn gleich siehst.", tlacidlo: "Meine Website erstellen", cena: "Die Vorschau ist kostenlos, ohne Anmeldung.",
    ma: ["Name", "Ort", "Leistungen", "Kontakt", "Farben"], napoveda: "Je mehr du schreibst, desto genauer wird die Seite. Nichts davon ist Pflicht.",
    kroky: ["Ich lese deinen Text", "Ich baue die Seite", "Ich speichere die Vorschau"], kratke: "Schreib mindestens einen Satz über deine Firma.", chyba: "Der Server ist nicht erreichbar. Versuch es noch einmal.", velkeFotky: "Die Fotos sind zusammen zu groß. Entferne eins und versuch es noch einmal.", limit: "Höchstens 8 Fotos passen.",
  },
};

/** Vzor na vyplnenie. Nevyplnené [miesta] generátor preskočí. */
export const VZOR = `Som [čo robíš] z [mesto], firma sa volá „[názov]“.
Ponúkam [služba 1], [služba 2] a [služba 3].
Zákazník má na webe [objednať sa na termín / vypočítať si cenu / napísať nám].
Web nech je [svetlý / tmavý], hlavná farba [farba].
Kontakt: [telefón], [e-mail]`;

export const PRIKLADY: [string, string][] = [
  ["Kaderníctvo", "Som kaderníčka z Prievidze, salón sa volá „Vlasy u Zuzky“. Ponúkam strihanie od 15 €, farbenie, balayage a svadobné účesy. Zákazníčky sa majú vedieť objednať na termín. Web nech je svetlý a jemný, hlavná farba ružová."],
  ["Rekonštrukcie", "Robíme rekonštrukcie kúpeľní, obklady a dlažby, maľovanie a sadrokartón v Žiline a okolí. Firma sa volá „Kúpeľne Novák“. Zákazník si má vedieť vypočítať cenu. Hlavná farba modrá."],
  ["Kaviareň", "Sme malá kaviareň „Zrnko“ v Trnave. Ponúkame výberovú kávu, domáce koláče, raňajky a limonády. Chceme tmavý a útulný web so zlatou farbou a rezerváciou stola."],
];

/* Druhá cesta hneď pod poľom: konfigurátor. */
type TextyKonf = { alebo: string; nadpis: string; sub: string; odbor: string; tlacidlo: string; obrazok: string };
export const KONFIGURATOR: Record<Lang, TextyKonf> = {
  sk: { alebo: "alebo", nadpis: "Vytvor si web presne podľa seba", sub: "Vyber, čomu sa venuješ. Dostaneš tri návrhy a v konfigurátore zmeníš texty, farby, fotky aj sekcie.", odbor: "Čomu sa venuješ?", tlacidlo: "Otvoriť konfigurátor", obrazok: "Konfigurátor webu s výberom farieb a živým náhľadom" },
  cs: { alebo: "nebo", nadpis: "Vytvoř si web přesně podle sebe", sub: "Vyber, čemu se věnuješ. Dostaneš tři návrhy a v konfigurátoru změníš texty, barvy, fotky i sekce.", odbor: "Čemu se věnuješ?", tlacidlo: "Otevřít konfigurátor", obrazok: "Konfigurátor webu s výběrem barev a živým náhledem" },
  en: { alebo: "or", nadpis: "Build a website exactly your way", sub: "Pick what you do. You get three designs and can change the texts, colours, photos and sections in the configurator.", odbor: "What do you do?", tlacidlo: "Open the configurator", obrazok: "Website configurator with colour palettes and a live preview" },
  hu: { alebo: "vagy", nadpis: "Készíts weboldalt pontosan a saját ízlésedre", sub: "Válaszd ki, mivel foglalkozol. Három tervet kapsz, és a konfigurátorban átírhatod a szövegeket, színeket, fotókat és szekciókat.", odbor: "Mivel foglalkozol?", tlacidlo: "Konfigurátor megnyitása", obrazok: "Weboldal-konfigurátor színpalettákkal és élő előnézettel" },
  de: { alebo: "oder", nadpis: "Gestalte deine Website genau nach dir", sub: "Wähle, was du machst. Du bekommst drei Entwürfe und änderst im Konfigurator Texte, Farben, Fotos und Bereiche.", odbor: "Was machst du?", tlacidlo: "Konfigurator öffnen", obrazok: "Website-Konfigurator mit Farbpaletten und Live-Vorschau" },
};
