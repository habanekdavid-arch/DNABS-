/* ── CENNÍK STAVITEĽA ────────────────────────────────────────────────
   Jediné miesto s cenami webu zo staviteľa. Sumy sú v eurách.

   Kým je cenaWebu alebo mesacne null, ostrý web platbu neponúka a tlačidlo
   „Chcem tento web“ pošle len dopyt. Lokálne sa vtedy ukáže skúšobná cena.

   Zmena ceny neovplyvní staré objednávky, každá má svoju cenu uloženú.
   ─────────────────────────────────────────────────────────────────── */
export const STAVITEL_CENNIK: { cenaWebu: number | null; mesacne: number | null; zaloha: number; dph: number; poznamka: string } = {
  /** Celková cena webu s DPH: 500 € + 23 %. */
  cenaWebu: 615,
  /** Mesačný paušál s DPH: hosting, podpora a drobné úpravy. */
  mesacne: null,
  /** Podiel, ktorý klient platí hneď. 0.1 = desatina. */
  zaloha: 0.1,
  /** Sadzba DPH. Ceny vyššie sú s DPH, z tejto sadzby sa počíta cena bez nej. */
  dph: 0.23,
  /** Ukáže sa pri cene v objednávke. Prázdne = neukáže sa. */
  poznamka: "Ceny sú vrátane 23 % DPH.",
};

/** Suma bez DPH, v rovnakých jednotkách ako vstup (centy). */
export const bezDph = (centy: number) => Math.round(centy / (1 + STAVITEL_CENNIK.dph));
