/* ── CENNÍK STAVITEĽA ────────────────────────────────────────────────
   Jediné miesto s cenami webu zo staviteľa. Sumy sú v eurách.

   Kým je cenaWebu alebo mesacne null, ostrý web platbu neponúka a tlačidlo
   „Chcem tento web“ pošle len dopyt. Lokálne sa vtedy ukáže skúšobná cena.

   Zmena ceny neovplyvní staré objednávky, každá má svoju cenu uloženú.
   ─────────────────────────────────────────────────────────────────── */
export const STAVITEL_CENNIK: { cenaWebu: number | null; mesacne: number | null; zaloha: number; poznamka: string } = {
  /** Celková cena webu. */
  cenaWebu: null,
  /** Mesačný paušál: hosting, podpora a drobné úpravy. */
  mesacne: null,
  /** Podiel, ktorý klient platí hneď. 0.1 = desatina. */
  zaloha: 0.1,
  /** Napr. „Ceny sú konečné, nie sme platitelia DPH.“ Prázdne = neukáže sa. */
  poznamka: "",
};
