/* ── REGISTER BOHATÝCH SÁD KRESIEB ───────────────────────────────────
   Staré kresby v ../kresby.ts ostávajú nedotknuté, aby sa už uložené
   a zdieľané návrhy otvorili presne tak, ako vznikli. Motív, ktorý má
   tu svoju sadu, dostane kresby s hĺbkou podľa PRAVIDLA.md.
   Nová šablóna = nový súbor vedľa a jeden riadok v SADY.
   ─────────────────────────────────────────────────────────────────── */
import type { Motiv } from "../typy";
import * as kaviaren from "./salka";
import * as barbershop from "./strih";
import * as wellness from "./kamene";
import * as fitness from "./cinka";
import * as pizzeria from "./tanier";
import * as kvetinarstvo from "./kvety";
import * as remesla from "./naradie";
import * as uctovnictvo from "./listiny";

/** Jedna sada: úvodná scéna, kresby do galérie a jedna k „o nás". */
export type Sada = {
  hero: (seed: number) => string;
  galeria: ((seed: number) => string)[];
  onas: (seed: number) => string;
};

const SADY: Partial<Record<Motiv, Sada>> = {
  salka: kaviaren,
  strih: barbershop,
  kamene: wellness,
  cinka: fitness,
  tanier: pizzeria,
  kvety: kvetinarstvo,
  naradie: remesla,
  listiny: uctovnictvo,
};

/** Kresba z bohatej sady, alebo prázdno, keď motív sadu ešte nemá. */
export function zoSady(motiv: Motiv, seed: number, siroka: boolean): string {
  const s = SADY[motiv];
  if (!s) return "";
  if (siroka) return s.hero(seed);
  /* Mimo úvodu sa strieda šesť kresieb galérie a kresba k „o nás", nech
     sa na jednej stránke ten istý predmet neopakuje. */
  const pool = [...s.galeria, s.onas];
  return pool[seed % pool.length](seed);
}
