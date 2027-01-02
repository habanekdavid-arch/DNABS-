import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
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

type Zaznam = { data: unknown; kluc_hash: string; ucet_id?: string | null };

export async function nacitajNavrh(id: string): Promise<Zaznam | null> {
  if (!ID_RE.test(id)) return null;
  if (LOKALNE) {
    try { return JSON.parse(await readFile(path.join(PRIECINOK, `${id}.json`), "utf8")) as Zaznam; } catch { return null; }
  }
  const r = (await getSql()`SELECT data, kluc_hash, ucet_id FROM navrhy WHERE id = ${id}`) as Zaznam[];
  return r[0] ?? null;
}

/** Uloží návrh. Prepísať ho smie ten, kto má tajný kľúč, alebo prihlásený
 *  majiteľ. Všetci ostatní dostanú vlastnú kópiu s novým id. */
export async function ulozNavrh(stav: Stav, id?: string, kluc?: string, ucetId?: string): Promise<{ id: string; kluc: string }> {
  const stary = id ? await nacitajNavrh(id) : null;
  if (id && stary) {
    const sKlucom = Boolean(kluc) && rovnake(stary.kluc_hash, odtlacok(kluc!));
    if (sKlucom || (ucetId && stary.ucet_id === ucetId)) {
      await zapis(id, stav, stary.kluc_hash, stary.ucet_id ?? ucetId ?? null, false);
      return { id, kluc: kluc ?? "" };
    }
  }
  const nove = { id: randomBytes(9).toString("base64url"), kluc: randomBytes(24).toString("base64url") };
  await zapis(nove.id, stav, odtlacok(nove.kluc), ucetId ?? null, true);
  return nove;
}

async function zapis(id: string, stav: Stav, hash: string, ucetId: string | null, novy: boolean) {
  const data = JSON.stringify(stav);
  if (LOKALNE) {
    await mkdir(PRIECINOK, { recursive: true });
    await writeFile(path.join(PRIECINOK, `${id}.json`), JSON.stringify({ data: stav, kluc_hash: hash, ucet_id: ucetId }));
    return;
  }
  const sql = getSql();
  if (novy) await sql`INSERT INTO navrhy (id, kluc_hash, nazov, odbor, data, ucet_id) VALUES (${id}, ${hash}, ${stav.firma.nazov}, ${stav.odbor}, ${data}::jsonb, ${ucetId})`;
  else await sql`UPDATE navrhy SET data = ${data}::jsonb, nazov = ${stav.firma.nazov}, odbor = ${stav.odbor}, ucet_id = ${ucetId}, upravene = now() WHERE id = ${id}`;
}

/** Priradí návrh k účtu. Treba tajný kľúč a návrh ešte nesmie nikomu patriť. */
export async function priradNavrh(id: string, kluc: string, ucetId: string): Promise<boolean> {
  const z = await nacitajNavrh(id);
  if (!z || z.ucet_id || !rovnake(z.kluc_hash, odtlacok(kluc))) return false;
  if (LOKALNE) { await writeFile(path.join(PRIECINOK, `${id}.json`), JSON.stringify({ ...z, ucet_id: ucetId })); return true; }
  await getSql()`UPDATE navrhy SET ucet_id = ${ucetId} WHERE id = ${id} AND ucet_id IS NULL`;
  return true;
}

/** Návrhy jedného zákazníka, najnovšie prvé. */
export async function navrhyUctu(ucetId: string): Promise<PrehladNavrhu[]> {
  if (LOKALNE) {
    const moje = await Promise.all((await vsetkyNavrhy(1000)).map(async (n) => ((await nacitajNavrh(n.id))?.ucet_id === ucetId ? n : null)));
    return moje.filter((n) => n !== null);
  }
  return ((await getSql()`SELECT id, nazov, odbor, vytvorene, upravene FROM navrhy WHERE ucet_id = ${ucetId} ORDER BY upravene DESC LIMIT 50`) as Record<string, unknown>[]).map(prehlad);
}
const cas = (x: unknown) => (typeof x === "string" ? x : x instanceof Date ? x.toISOString() : "");
const prehlad = (x: Record<string, unknown>): PrehladNavrhu => ({ id: String(x.id), nazov: String(x.nazov ?? ""), odbor: String(x.odbor ?? ""), vytvorene: cas(x.vytvorene), upravene: cas(x.upravene) });

/** Prehľad návrhov pre admina: kto si web postavil. Bez dát samotného
 *  webu — tie sú veľké a v zozname ich netreba. */
export type PrehladNavrhu = { id: string; nazov: string; odbor: string; vytvorene: string; upravene: string };

export async function vsetkyNavrhy(limit = 200): Promise<PrehladNavrhu[]> {
  if (LOKALNE) {
    const subory = (await readdir(PRIECINOK).catch(() => [] as string[])).filter((x) => x.endsWith(".json"));
    const v = await Promise.all(subory.map(async (x) => {
      const cesta = path.join(PRIECINOK, x);
      const [z, info] = await Promise.all([
        readFile(cesta, "utf8").then((r) => JSON.parse(r) as { data?: { firma?: { nazov?: string }; odbor?: string } }).catch(() => null),
        stat(cesta).catch(() => null),
      ]);
      const kedy = info ? new Date(info.mtimeMs).toISOString() : "";
      return { id: x.replace(/\.json$/, ""), nazov: z?.data?.firma?.nazov ?? "", odbor: z?.data?.odbor ?? "", vytvorene: kedy, upravene: kedy };
    }));
    return v.sort((a, b) => b.upravene.localeCompare(a.upravene)).slice(0, limit);
  }
  const r = (await getSql()`SELECT id, nazov, odbor, vytvorene, upravene FROM navrhy ORDER BY upravene DESC LIMIT ${limit}`) as Record<string, unknown>[];
  return r.map(prehlad);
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
export function privela(request: { headers: Headers }, co: string, najviac: number): boolean {
  const kto = `${co}:${request.headers.get("x-forwarded-for")?.split(",")[0] ?? "lokal"}`;
  const teraz = Date.now();
  const z = (pokusy.get(kto) ?? []).filter((t) => teraz - t < 600_000);
  z.push(teraz);
  if (pokusy.size > 5000) pokusy.clear();
  pokusy.set(kto, z);
  return z.length > najviac;
}
export const MAX_TELO = 4_000_000;
