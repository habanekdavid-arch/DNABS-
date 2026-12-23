import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { getSql } from "@/lib/db";
import type { Stav } from "./typy";

/* ── KDE SA UKLADAJÚ NÁVRHY ──────────────────────────────────────────
   Lokálne (npm run dev):  súbory v .data/navrhy — produkčnej databázy
                           sa testovanie nikdy nedotkne.
   Na ostrom webe:         tabuľka navrhy v Neon Postgres, treba raz
                           spustiť migracie/002-navrhy.sql.

   Každý návrh má verejné id (v odkaze) a tajný kľúč, ktorý pozná len
   prehliadač autora. Bez kľúča sa dá návrh pozrieť, nie prepísať.
   ─────────────────────────────────────────────────────────────────── */

const LOKALNE = process.env.NODE_ENV !== "production";
const PRIECINOK = path.join(process.cwd(), ".data", "navrhy");
export const ID_RE = /^[A-Za-z0-9_-]{12}$/;
const odtlacok = (k: string) => createHash("sha256").update(k).digest("hex");
const rovnake = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

type Zaznam = { data: unknown; kluc_hash: string };

export async function nacitajNavrh(id: string): Promise<Zaznam | null> {
  if (!ID_RE.test(id)) return null;
  if (LOKALNE) {
    try { return JSON.parse(await readFile(path.join(PRIECINOK, `${id}.json`), "utf8")) as Zaznam; } catch { return null; }
  }
  const r = (await getSql()`SELECT data, kluc_hash FROM navrhy WHERE id = ${id}`) as Zaznam[];
  return r[0] ?? null;
}

export async function ulozNavrh(stav: Stav, id?: string, kluc?: string): Promise<{ id: string; kluc: string }> {
  if (id && kluc) {
    const stary = await nacitajNavrh(id);
    if (stary && rovnake(stary.kluc_hash, odtlacok(kluc))) {
      await zapis(id, stav, stary.kluc_hash, false);
      return { id, kluc };
    }
  }
  const nove = { id: randomBytes(9).toString("base64url"), kluc: randomBytes(24).toString("base64url") };
  await zapis(nove.id, stav, odtlacok(nove.kluc), true);
  return nove;
}

async function zapis(id: string, stav: Stav, hash: string, novy: boolean) {
  const data = JSON.stringify(stav);
  if (LOKALNE) {
    await mkdir(PRIECINOK, { recursive: true });
    await writeFile(path.join(PRIECINOK, `${id}.json`), JSON.stringify({ data: stav, kluc_hash: hash }));
    return;
  }
  const sql = getSql();
  if (novy) await sql`INSERT INTO navrhy (id, kluc_hash, nazov, odbor, data) VALUES (${id}, ${hash}, ${stav.firma.nazov}, ${stav.odbor}, ${data}::jsonb)`;
  else await sql`UPDATE navrhy SET data = ${data}::jsonb, nazov = ${stav.firma.nazov}, odbor = ${stav.odbor}, upravene = now() WHERE id = ${id}`;
}

/** Kódy na stiahnutie webu: STAVITEL_KODY=kod-jeden,kod-dva
 *  Lokálne sa kód nepýta. */
export function smieStiahnut(kod: unknown): boolean {
  if (LOKALNE) return true;
  if (typeof kod !== "string" || !kod.trim()) return false;
  const h = odtlacok(kod.trim());
  return (process.env.STAVITEL_KODY ?? "").split(",").map((k) => k.trim()).filter(Boolean).some((k) => rovnake(odtlacok(k), h));
}

/* Brzda proti zahlteniu. Pamäť jednej inštancie, takže je to len prvá
   línia — pred väčšou kampaňou pridaj pravidlo vo Vercel Firewall. */
const pokusy = new Map<string, number[]>();
export function privela(request: Request, co: string, najviac: number): boolean {
  const kto = `${co}:${request.headers.get("x-forwarded-for")?.split(",")[0] ?? "lokal"}`;
  const teraz = Date.now();
  const z = (pokusy.get(kto) ?? []).filter((t) => teraz - t < 600_000);
  z.push(teraz);
  if (pokusy.size > 5000) pokusy.clear();
  pokusy.set(kto, z);
  return z.length > najviac;
}
export const MAX_TELO = 4_000_000;
