import type { JazykWebu } from "./typy";

/** Pevné nápisy hotového webu — tie, ktoré sa v editore neprepisujú. */
const D = {
  meno: ["Meno", "Jméno", "Name", "Name"],
  telefon: ["Telefón", "Telefon", "Phone", "Telefon"],
  email: ["E-mail", "E-mail", "Email", "E-Mail"],
  sprava: ["Správa", "Zpráva", "Message", "Nachricht"],
  suhlas: ["Údaje použijeme len na odpoveď na túto správu.", "Údaje použijeme jen k odpovědi na tuto zprávu.", "We only use your details to answer this message.", "Wir nutzen Ihre Angaben nur, um diese Nachricht zu beantworten."],
  hodiny: ["Otváracie hodiny", "Otevírací doba", "Opening hours", "Öffnungszeiten"],
  zatvorene: ["Zatvorené", "Zavřeno", "Closed", "Geschlossen"],
  mapa: ["Otvoriť v mapách", "Otevřít v mapách", "Open in maps", "In Karten öffnen"],
  menu: ["Menu", "Menu", "Menu", "Menü"],
  doplnky: ["Čo ešte pridať?", "Co ještě přidat?", "Anything extra?", "Noch etwas dazu?"],
  cena: ["Odhad ceny", "Odhad ceny", "Estimated price", "Geschätzter Preis"],
  den: ["Deň", "Den", "Day", "Tag"],
  cas: ["Čas", "Čas", "Time", "Uhrzeit"],
  sluzba: ["Na čo sa objednávate", "Na co se objednáváte", "What is it for", "Wofür"],
  dakujeme: ["Ďakujeme, ozveme sa vám.", "Děkujeme, ozveme se vám.", "Thank you, we will be in touch.", "Danke, wir melden uns."],
  mailApp: ["Otvorili sme váš e-mail s pripravenou správou. Stačí ju odoslať.", "Otevřeli jsme váš e-mail s připravenou zprávou. Stačí ji odeslat.", "Your email app is open with the message ready. Just press send.", "Ihr E-Mail-Programm ist mit der fertigen Nachricht geöffnet. Nur noch senden."],
  chyba: ["Nepodarilo sa odoslať. Zavolajte nám, prosím.", "Nepodařilo se odeslat. Zavolejte nám, prosím.", "Sending failed. Please call us.", "Senden fehlgeschlagen. Bitte rufen Sie uns an."],
  ukazka: ["Toto je ukážka, správa sa nikam neposlala.", "Toto je ukázka, zpráva se nikam neposlala.", "This is a preview, nothing was sent.", "Dies ist eine Vorschau, nichts wurde gesendet."],
  vyplnte: ["Doplňte meno a telefón alebo e-mail.", "Doplňte jméno a telefon nebo e-mail.", "Add your name and a phone or email.", "Bitte Name und Telefon oder E-Mail angeben."],
  vyberTermin: ["Vyberte deň a čas.", "Vyberte den a čas.", "Pick a day and a time.", "Tag und Uhrzeit wählen."],
  prava: ["Všetky práva vyhradené.", "Všechna práva vyhrazena.", "All rights reserved.", "Alle Rechte vorbehalten."],
  objednat: ["Objednať", "Objednat", "Order", "Bestellen"],
  viac: ["Všetky recenzie", "Všechny recenze", "All reviews", "Alle Bewertungen"],
  preskocit: ["Preskočiť na obsah", "Přeskočit na obsah", "Skip to content", "Zum Inhalt"],
} as const;
const PORADIE: JazykWebu[] = ["sk", "cs", "en", "de"];
export type Kluc = keyof typeof D;
export const preklad = (j: JazykWebu) => (k: Kluc): string => D[k][PORADIE.indexOf(j)];

export const DNI: Record<JazykWebu, string[]> = {
  sk: ["Pondelok", "Utorok", "Streda", "Štvrtok", "Piatok", "Sobota", "Nedeľa"],
  cs: ["Pondělí", "Úterý", "Středa", "Čtvrtek", "Pátek", "Sobota", "Neděle"],
  en: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  de: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"],
};
export const LOKALE: Record<JazykWebu, string> = { sk: "sk-SK", cs: "cs-CZ", en: "en-GB", de: "de-DE" };
