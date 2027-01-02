import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import { getSql } from "@/lib/db";
import { PODPIS, posli, WEB } from "@/lib/stavitel/posta";

/* ── ÚČTY ZÁKAZNÍKOV ─────────────────────────────────────────────────
   Prihlásenie odkazom z e-mailu, bez hesla. Kto otvorí odkaz, ten má
   prístup k schránke, a teda vidí objednávky na ten istý e-mail.

   S administráciou to nemá nič spoločné, tá ide ďalej cez Clerk.

   Odkaz platí 30 minút a len raz. Prihlásenie drží 60 dní v httpOnly
   cookie. Oboje je v databáze len ako odtlačok.

   Lokálne súbor .data/ucty.json, na ostrom webe migracie/007-ucty.sql.
   ─────────────────────────────────────────────────────────────────── */
const DEV = process.env.NODE_ENV !== "production";
const SUBOR = path.join(process.cwd(), ".data", "ucty.json");
const COOKIE = "dnabs_ucet";
const DNI = 60, MINUT = 30;
const EMAIL_RE = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/;
const KOD_RE = /^[A-Za-z0-9_-]{32,64}$/;
const odtlacok = (k: string) => createHash("sha256").update(k).digest("hex");
const novyKod = () => randomBytes(32).toString("base64url");
export const upravEmail = (x: unknown) => { const e = typeof x === "string" ? x.trim().toLowerCase().slice(0, 160) : ""; return EMAIL_RE.test(e) ? e : ""; };

export type Ucet = { id: string; email: string };
type Odkaz = { hash: string; email: string; plati_do: string; pouzite: boolean; vytvorene: string };
type Lokalne = { ucty: Ucet[]; odkazy: Odkaz[]; relacie: { hash: string; ucet_id: string; plati_do: string }[] };
const citaj = async (): Promise<Lokalne> => { try { return JSON.parse(await readFile(SUBOR, "utf8")) as Lokalne; } catch { return { ucty: [], odkazy: [], relacie: [] }; } };
const pis = async (d: Lokalne) => { await mkdir(path.dirname(SUBOR), { recursive: true }); await writeFile(SUBOR, JSON.stringify(d, null, 1)); };

/** Adresa webu do e-mailu. Nikdy nie z hlavičky Host — tú vie útočník
 *  podvrhnúť a odkaz by viedol k nemu. */
function adresaWebu(): string {
  if (DEV) return `http://localhost:${process.env.PORT ?? 3000}`;
  if (process.env.VERCEL_ENV === "preview") return `https://${process.env.VERCEL_BRANCH_URL ?? process.env.VERCEL_URL}`;
  return WEB;
}

/** Pošle prihlasovací odkaz. Navonok sa vždy tvári rovnako, aby sa
 *  nedalo zisťovať, kto u nás účet má. Lokálne odkaz aj vráti. */
export async function posliOdkaz(email: string): Promise<{ ok: boolean; url?: string }> {
  const kod = novyKod(), hash = odtlacok(kod), plati = new Date(Date.now() + MINUT * 60_000).toISOString();
  if (DEV) {
    const d = await citaj();
    d.odkazy.push({ hash, email, plati_do: plati, pouzite: false, vytvorene: new Date().toISOString() });
    await pis(d);
  } else {
    const sql = getSql();
    /* Najviac tri odkazy na jednu adresu za 15 minút. */
    const r = (await sql`SELECT count(*)::int AS n FROM ucty_odkazy WHERE email = ${email} AND vytvorene > now() - interval '15 minutes'`) as { n: number }[];
    if ((r[0]?.n ?? 0) >= 3) return { ok: true };
    await sql`INSERT INTO ucty_odkazy (hash, email, plati_do) VALUES (${hash}, ${email}, ${plati})`;
    await sql`DELETE FROM ucty_odkazy WHERE plati_do < now() - interval '1 day'`;
  }
  /* Kód je za mriežkou: tú prehliadač neposiela na server, takže sa
     nedostane do logov. */
  const url = `${adresaWebu()}/ucet/prihlasenie#${kod}`;
  const ok = await posli(email, "Prihlásenie do účtu DNABS", ["Ahoj,", "", "týmto odkazom sa prihlásiš do svojho účtu:", url, "", `Platí ${MINUT} minút a dá sa použiť raz.`, "Ak si o prihlásenie nežiadal ty, tento e-mail pokojne vymaž.", ...PODPIS]);
  return DEV ? { ok: true, url } : { ok };
}

/** Použije odkaz a prihlási. Účet vznikne pri prvom prihlásení. */
export async function prihlas(kod: string): Promise<Ucet | null> {
  if (!KOD_RE.test(kod)) return null;
  const hash = odtlacok(kod), relacia = novyKod(), do_ = new Date(Date.now() + DNI * 86_400_000);
  let ucet: Ucet;
  if (DEV) {
    const d = await citaj(), o = d.odkazy.find((x) => x.hash === hash && !x.pouzite && x.plati_do > new Date().toISOString());
    if (!o) return null;
    o.pouzite = true;
    ucet = d.ucty.find((u) => u.email === o.email) ?? { id: randomBytes(9).toString("base64url"), email: o.email };
    if (!d.ucty.includes(ucet)) d.ucty.push(ucet);
    d.relacie.push({ hash: odtlacok(relacia), ucet_id: ucet.id, plati_do: do_.toISOString() });
    await pis(d);
  } else {
    const sql = getSql();
    /* Jedna veta = odkaz sa nedá použiť dvakrát ani naraz. */
    const o = (await sql`UPDATE ucty_odkazy SET pouzite = now() WHERE hash = ${hash} AND pouzite IS NULL AND plati_do > now() RETURNING email`) as { email: string }[];
    if (!o[0]) return null;
    ucet = ((await sql`INSERT INTO ucty (id, email) VALUES (${randomBytes(9).toString("base64url")}, ${o[0].email}) ON CONFLICT (email) DO UPDATE SET naposledy = now() RETURNING id, email`) as Ucet[])[0];
    await sql`INSERT INTO ucty_relacie (hash, ucet_id, plati_do) VALUES (${odtlacok(relacia)}, ${ucet.id}, ${do_.toISOString()})`;
    await sql`DELETE FROM ucty_relacie WHERE plati_do < now()`;
  }
  (await cookies()).set(COOKIE, relacia, { httpOnly: true, secure: !DEV, sameSite: "lax", path: "/", expires: do_ });
  return ucet;
}

/** Prihlásený zákazník, alebo null. */
export async function ucet(): Promise<Ucet | null> {
  const k = (await cookies()).get(COOKIE)?.value ?? "";
  if (!KOD_RE.test(k)) return null;
  const hash = odtlacok(k);
  if (DEV) {
    const d = await citaj(), r = d.relacie.find((x) => x.hash === hash && x.plati_do > new Date().toISOString());
    return d.ucty.find((u) => u.id === r?.ucet_id) ?? null;
  }
  try {
    return ((await getSql()`SELECT u.id, u.email FROM ucty_relacie r JOIN ucty u ON u.id = r.ucet_id WHERE r.hash = ${hash} AND r.plati_do > now()`) as Ucet[])[0] ?? null;
  } catch (e) { console.error("ucet: overenie zlyhalo:", (e as Error).message); return null; }
}

export async function odhlas(): Promise<void> {
  const c = await cookies(), k = c.get(COOKIE)?.value ?? "";
  c.delete(COOKIE);
  if (!KOD_RE.test(k)) return;
  const hash = odtlacok(k);
  if (DEV) { const d = await citaj(); d.relacie = d.relacie.filter((x) => x.hash !== hash); await pis(d); return; }
  await getSql()`DELETE FROM ucty_relacie WHERE hash = ${hash}`;
}
