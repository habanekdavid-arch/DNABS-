import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { getSql } from "@/lib/db";

/* ── MIGRÁCIE Z ADMINA ───────────────────────────────────────────────
   Tabuľky sa dajú vytvoriť priamo z administrácie, nemusíš otvárať
   Neon. Všetky súbory v migracie/ sú napísané tak, že sa dajú spustiť
   opakovane bez škody (IF NOT EXISTS), takže tlačidlo sa dá stlačiť
   koľkokrát chceš — existujúce dáta sa nedotkne.

   Spúšťa to len prihlásený admin (akcia si to overuje).
   ─────────────────────────────────────────────────────────────────── */

export type VysledokMigracie = { subor: string; prikazov: number; chyba?: string };

const PRIECINOK = path.join(process.cwd(), "migracie");

/** Rozdelí súbor na jednotlivé príkazy. Komentárové riadky zahodí.
 *  V našich migráciách nie je žiadny reťazec s bodkočiarkou, takže
 *  delenie na bodkočiarke je bezpečné. */
export function prikazy(text: string): string[] {
  return text
    .split("\n").filter((r) => !r.trim().startsWith("--")).join("\n")
    .split(";").map((x) => x.trim()).filter(Boolean);
}

/** Spustí všetky migrácie v poradí podľa názvu. Keď jedna zlyhá,
 *  ostatné sa skúsia ďalej a chyba sa vráti pri nej. */
export async function spustiMigracie(): Promise<VysledokMigracie[]> {
  let subory: string[];
  try {
    subory = (await readdir(PRIECINOK)).filter((x) => x.endsWith(".sql")).sort();
  } catch {
    throw new Error("Súbory migrácií sa na serveri nenašli. Spusti ich v Neon SQL editore.");
  }
  if (!subory.length) throw new Error("V priečinku migracie nie je žiadny .sql súbor.");

  const sql = getSql();
  const von: VysledokMigracie[] = [];
  for (const s of subory) {
    const p = prikazy(await readFile(path.join(PRIECINOK, s), "utf8"));
    try {
      for (const prikaz of p) await sql.query(prikaz);
      von.push({ subor: s, prikazov: p.length });
    } catch (e) {
      von.push({ subor: s, prikazov: p.length, chyba: (e as Error).message });
    }
  }
  return von;
}
