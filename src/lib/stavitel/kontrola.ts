import type { Stav } from "./typy";
import { kontrast } from "./farby";
import { odbor, vzorovaKalkulacka } from "./odbory";
import { SCHEMA } from "./schema";

export type Nalez = { vaha: "chyba" | "rada"; text: string; sekcia?: string; karta?: "firma" | "styl" | "web" };

/** Kontrola pred zverejnením — čo by majiteľa na hotovom webe mrzelo. */
export function skontroluj(s: Stav): Nalez[] {
  const n: Nalez[] = [];
  const v = s.sekcie.filter((x) => !x.skryta);
  const chyba = (text: string, kde: Partial<Nalez> = {}) => n.push({ vaha: "chyba", text, ...kde });
  const rada = (text: string, kde: Partial<Nalez> = {}) => n.push({ vaha: "rada", text, ...kde });
  const o = odbor(s.odbor);

  if (!s.firma.nazov.trim() || s.firma.nazov === "Názov firmy") chyba("Chýba názov firmy.", { karta: "firma" });
  if (!s.firma.telefon && !s.firma.email) chyba("Chýba telefón aj e-mail. Zákazník sa nemá ako ozvať.", { karta: "firma" });
  if (!s.firma.email && !s.firma.dopytyUrl && v.some((x) => x.typ === "rezervacia" || (x.typ === "kontakt" && x.variant === "formular"))) chyba("Formulár nemá kam posielať správy. Doplň e-mail.", { karta: "firma" });
  if (s.firma.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.firma.email)) chyba("E-mail nemá správny tvar.", { karta: "firma" });
  if (!v.some((x) => x.typ === "kontakt")) rada("Web nemá sekciu Kontakt.");
  if (v.filter((x) => x.typ === "hero").length !== 1) rada("Web má mať práve jeden Úvod, kvôli Googlu aj prehľadnosti.");
  if (kontrast(s.styl.text, s.styl.pozadie) < 4.5) chyba("Text a pozadie sú si príliš podobné, zle sa čítajú.", { karta: "styl" });
  if (!s.seo.popis) rada("Doplň popis pre Google.", { karta: "web" });
  if (s.seo.popis.length > 160) rada("Popis pre Google je dlhší než 160 znakov, skráti sa.", { karta: "web" });

  for (const x of v) {
    const meno = SCHEMA[x.typ].nazov;
    if (x.typ === "kalkulacka") {
      const vz = vzorovaKalkulacka(o);
      if (JSON.stringify(vz.zoznamy.typy) === JSON.stringify(x.zoznamy.typy)) chyba("Kalkulačka má ukážkové ceny. Prepíš ich na svoje.", { sekcia: x.id });
      if (!x.zoznamy.typy.length) chyba("Kalkulačka nemá žiadny typ s cenou.", { sekcia: x.id });
      if (Number(x.data.min) >= Number(x.data.max)) chyba("V kalkulačke je najmenej viac než najviac.", { sekcia: x.id });
    }
    if (x.typ === "rezervacia" && !s.firma.hodiny.some(Boolean)) chyba("Rezervácia nemá žiadne otváracie hodiny.", { karta: "firma" });
    if ((x.typ === "sluzby" || x.typ === "cennik") && o.sluzby.some(([, m, , c]) => c && x.zoznamy.polozky.some((p) => p.nazov === m && p.cena === c))) chyba(`${meno}: ceny sú ukážkové. Prepíš ich na svoje.`, { sekcia: x.id });
    if (x.typ === "galeria" && !x.zoznamy.polozky.some((p) => p.obrazok)) rada("Galéria je bez fotiek. Pridaj svoje alebo ju skry.", { sekcia: x.id });
    if (x.typ === "recenzie" && !x.zoznamy.polozky.some((p) => String(p.text).trim())) rada("Recenzie sú prázdne, na webe sa neukážu.", { sekcia: x.id });
    if (x.typ === "onas" && x.data.text === o.onas) rada("Text O nás je vzorový. Napíš ho vlastnými slovami.", { sekcia: x.id });
    const bezPopisu = [x.data, ...Object.values(x.zoznamy).flat()].some((p) => p.obrazok && !p.alt && !p.popis);
    if (bezPopisu) rada(`${meno}: fotka nemá popis.`, { sekcia: x.id });
  }
  return n.sort((a, b) => (a.vaha === b.vaha ? 0 : a.vaha === "chyba" ? -1 : 1));
}
