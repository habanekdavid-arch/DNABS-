/* ── CENNÍK STAVITEĽA ────────────────────────────────────────────────
   Jediné miesto s cenami webu zo staviteľa. Sumy sú v eurách BEZ DPH.

   Web zo staviteľa sa platí dvoma pevnými jednorazovými platbami:
     záloha   100 € bez DPH = 123 € s DPH, platí sa hneď pri objednaní
     doplatok 400 € bez DPH = 492 € s DPH, platí sa až po odovzdaní webu
     spolu    500 € bez DPH = 615 € s DPH

   Mesačný paušál v tejto ceste nie je. Kód naň ostáva pripravený
   (mesacne), ale kým je null, nikde sa neukáže, nesľubuje ani neúčtuje
   a platba funguje bez neho.

   Zmena ceny neovplyvní staré objednávky, každá má svoju cenu uloženú.
   ─────────────────────────────────────────────────────────────────── */
export const STAVITEL_CENNIK: { zaloha: number; doplatok: number; dph: number; mesacne: number | null; poznamka: string } = {
  /** Záloha bez DPH. Platí sa hneď. */
  zaloha: 100,
  /** Doplatok bez DPH. Platí sa až po odovzdaní webu. */
  doplatok: 400,
  /** Sadzba DPH. Sumy vyššie sú bez nej, s DPH sa z nich dopočíta. */
  dph: 0.23,
  /** Mesačný paušál bez DPH. null = vypnutý, neponúka sa ani neúčtuje. */
  mesacne: null,
  /** Ukáže sa pri cene v objednávke. Prázdne = neukáže sa. */
  poznamka: "Ceny sú uvedené bez DPH aj s 23 % DPH. Kartou sa platí suma s DPH.",
};

/** Suma s DPH z ceny bez DPH, v rovnakých jednotkách ako vstup (centy). */
export const sDph = (centy: number) => Math.round(centy * (1 + STAVITEL_CENNIK.dph));
/** Suma bez DPH z ceny s DPH, v rovnakých jednotkách ako vstup (centy). */
export const bezDph = (centy: number) => Math.round(centy / (1 + STAVITEL_CENNIK.dph));
