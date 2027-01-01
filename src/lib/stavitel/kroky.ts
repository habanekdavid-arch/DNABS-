import type { Objednavka } from "./objednavky";

/* ── KONTROLNÝ ZOZNAM PRI OBJEDNÁVKE ─────────────────────────────────
   Aby sa nestalo, že web odovzdáme bez domény alebo s formulárom,
   ktorý nikam neposiela. Zoznam je krátky naschvál: sú to veci, na
   ktoré sa nesmie zabudnúť, nie podrobný postup.

   Dva kroky si systém odškrtne sám podľa stavu objednávky — nahodenie
   a odovzdanie. Ostatné odškrtáva človek a ukladajú sa do stĺpca
   `kroky` (migracie/006-kontrolny-zoznam.sql).
   ─────────────────────────────────────────────────────────────────── */

export type KrokObjednavky = { id: string; text: string; /** Odškrtne sa sám podľa stavu objednávky. */ sam?: boolean };

export const KROKY_OBJEDNAVKY: KrokObjednavky[] = [
  { id: "navrh", text: "Návrh prejdený, vzorové texty a ceny prepísané" },
  { id: "podklady", text: "Podklady od klienta: logo, fotky, otváracie hodiny" },
  { id: "domena", text: "Doména vybavená a pripojená" },
  { id: "formular", text: "Formulár vyskúšaný — správa naozaj príde" },
  { id: "google", text: "Popis pre Google, ikona a náhľad do sociálnych sietí" },
  { id: "nahodene", text: "Web je nahodený a funguje", sam: true },
  { id: "odovzdane", text: "Odovzdané klientovi, pýtame si doplatok", sam: true },
  { id: "faktura", text: "Faktúra vystavená" },
];

/** Ktoré kroky sú hotové. Tie automatické sa odvodia zo stavu. */
export function hotoveKroky(o: Objednavka): Set<string> {
  const z = new Set((o.kroky ?? "").split(",").map((x) => x.trim()).filter(Boolean));
  if (o.web_url) z.add("nahodene");
  if (o.stav === "online" || o.stav === "hotova") { z.add("nahodene"); z.add("odovzdane"); }
  return z;
}

/** Koľko z ručných krokov je hotových — na ukazovateľ „3 zo 6“. */
export function postupKrokov(o: Objednavka): { hotovo: number; spolu: number } {
  const z = hotoveKroky(o);
  const rucne = KROKY_OBJEDNAVKY.filter((k) => !k.sam);
  return { hotovo: rucne.filter((k) => z.has(k.id)).length, spolu: rucne.length };
}

/** Z odoslaného formulára spraví hodnotu do stĺpca `kroky`. */
export function zoZaskrtnutych(vybrane: string[]): string {
  const platne = new Set(KROKY_OBJEDNAVKY.filter((k) => !k.sam).map((k) => k.id));
  return [...new Set(vybrane.filter((x) => platne.has(x)))].join(",");
}
