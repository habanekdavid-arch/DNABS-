import "server-only";
import nodemailer from "nodemailer";
import { bezDph } from "@/data/stavitelCennik";
import type { Objednavka } from "./objednavky";
import type { Co } from "./platby";

export const MY = "contact.dnabs@gmail.com";
export const WEB = "https://dnabs.online";
export const eura = (c: number) => `${(c / 100).toLocaleString("sk-SK", { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 })} €`;
/** „123 € s DPH (100 € bez DPH)“ — každú sumu ukazujeme oboma spôsobmi. */
export const sumaText = (c: number) => `${eura(c)} s DPH (${eura(bezDph(c))} bez DPH)`;

/** E-mail nikdy nesmie zhodiť objednávku ani platbu, preto len zapíše chybu. */
export async function posli(to: string, subject: string, riadky: string[], replyTo = MY) {
  const user = process.env.GMAIL_USER, pass = process.env.GMAIL_APP_PASSWORD;
  if (!to) { console.info(`stavitel: e-mail neodoslaný (nemáme adresu): ${subject}`); return; }
  if (!user || !pass) { console.info(`stavitel: e-mail neodoslaný (chýba Gmail): ${subject}`); return; }
  try {
    await nodemailer.createTransport({ service: "gmail", auth: { user, pass } }).sendMail({ from: `"DNABS" <${user}>`, to, replyTo, subject: subject.replace(/[\r\n]+/g, " "), text: riadky.join("\n") });
  } catch (e) { console.error("stavitel: e-mail zlyhal:", subject, e); }
}
export const PODPIS = ["", "DNABS", `${MY} · ${WEB}`];
const stranka = (o: Objednavka) => `${WEB}/stavitel/objednavka/${o.token}`;
const doplatok = (o: Objednavka) => o.cena - o.zaloha;
/** Do koľkých dní posielame klientovi finálnu verziu webu. Sľubujeme to
 *  v e-maile po zaplatení zálohy, tak nech je to na jednom mieste. */
const DNI_NA_WEB = 5;

export const upozorni = (co: string, text: string) => posli(MY, `Staviteľ: ${co}`, [text, "", `${WEB}/admin/objednavky`]);

export async function postaPoPlatbe(o: Objednavka, co: Co) {
  if (co === "zaloha") {
    await posli(o.email, "Záloha prišla, pripravujeme tvoj web", [
      `Ahoj ${o.meno.split(/\s+/)[0]},`, "",
      `ďakujeme za objednávku aj za zaplatenú zálohu ${sumaText(o.zaloha)} za web pre ${o.firma}.`, "",
      `Web teraz doladíme, pripojíme doménu a formuláre. Finálnu verziu čakaj ${DNI_NA_WEB} dní.`, "",
      "Ozveme sa ti kvôli doméne a textom. Stav vidíš tu:", stranka(o), "",
      `Keď sa ti návrh bude páčiť, doplatíš ${sumaText(doplatok(o))} a web je tvoj. Nič iné sa neplatí.`,
      ...PODPIS,
    ]);
    await posli(MY, `Záloha ${eura(o.zaloha)} zaplatená: ${o.firma}`, [`${o.meno}, ${o.email}, ${o.telefon}`, o.ico ? `IČO: ${o.ico}` : "", o.poznamka ? `Poznámka: ${o.poznamka}` : "", "", `Objednávka: ${WEB}/admin/objednavky`, `Návrh: ${WEB}/navrh/${o.navrh_id}`].filter((x, i) => x || i === 3), o.email);
  } else {
    await posli(o.email, "Web je celý tvoj", [
      `Ahoj ${o.meno.split(/\s+/)[0]},`, "",
      `doplatok prišiel a web je hotový: ${o.web_url}`, "",
      "Zaplatené je všetko, nič ďalšie ti nestrhneme.", "",
      "Keď budeš chcieť niečo zmeniť, odpíš na tento e-mail.",
      ...PODPIS,
    ]);
    await posli(MY, `Doplatené: ${o.firma}`, [`Doplatok ${sumaText(doplatok(o))}.`, `Web: ${o.web_url}`, `${o.meno}, ${o.email}, ${o.telefon}`], o.email);
  }
}
export const postaOdovzdanie = (o: Objednavka) => posli(o.email, "Tvoj web je online", [
  `Ahoj ${o.meno.split(/\s+/)[0]},`, "",
  `pozri si ho tu: ${o.web_url}`, "",
  `Ak je všetko v poriadku, zaplať doplatok ${sumaText(doplatok(o))}:`, stranka(o), "",
  "Je to posledná platba, nič ďalšie sa neplatí.", "",
  "Ak chceš niečo zmeniť, odpíš na tento e-mail.",
  ...PODPIS,
]);
