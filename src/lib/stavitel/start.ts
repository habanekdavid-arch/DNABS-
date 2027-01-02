/* ── ŠTART Z ÚVODNEJ STRÁNKY ─────────────────────────────────────────
   Blok s konfigurátorom na úvodke si odloží odbor (prípadne názov firmy)
   a staviteľ si ich hneď vyzdvihne. Ide to cez sessionStorage, nie cez
   adresu: názov firmy nepatrí do odkazu, ktorý si človek pošle ďalej
   alebo uloží do záložiek.
   ─────────────────────────────────────────────────────────────────── */

export const KLUC_STARTU = "dnabs-stavitel-start";

export type Start = { nazov: string; odbor: string };

export function ulozStart(s: Start) {
  try { window.sessionStorage.setItem(KLUC_STARTU, JSON.stringify(s)); } catch { /* Staviteľ sa spýta sám. */ }
}

/** Prečíta, čo si návštevník vyplnil na úvodke. Čokoľvek pokazené
 *  berieme, akoby tam nič nebolo — staviteľ sa potom spýta sám. */
export function precitajStart(): Start | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(KLUC_STARTU);
    if (!raw) return null;
    const x = JSON.parse(raw) as Partial<Start>;
    const nazov = typeof x?.nazov === "string" ? x.nazov.slice(0, 80) : "";
    const odbor = typeof x?.odbor === "string" ? x.odbor.slice(0, 40) : "";
    return nazov || odbor ? { nazov, odbor } : null;
  } catch {
    return null;
  }
}

/** Po otvorení editora už štart netreba — nech sa pri ďalšej návšteve
 *  staviteľa neprepisuje rozrobený web starým názvom. */
export function zabudniStart() {
  try {
    window.sessionStorage.removeItem(KLUC_STARTU);
  } catch {
    /* Bez úložiska nie je čo zabúdať. */
  }
}
