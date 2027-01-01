import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { getSql } from "@/lib/db";

/* ── OBJEDNÁVKY AGENTOV ──────────────────────────────────────────────
   caka → zaplatena → stavame → bezi          (alebo zrusena)

   caka       klient objednal, platba ešte neprišla
   zaplatena  nastavenie je zaplatené a paušál beží — treba začať robiť
   stavame    agenta staviame a napájame na klientove veci
   bezi       agent je spustený a robí svoju prácu
   zrusena    klient zrušil, alebo predplatné prestalo chodiť

   Agent sa platí naraz dvoma vecami: jednorazové nastavenie a mesačný
   paušál. Obe idú jednou platbou v Stripe (mode = subscription).

   Sumy sú v centoch s DPH. Každá objednávka si drží ceny, s ktorými
   vznikla, aj keď sa cenník neskôr zmení.

   Lokálne (npm run dev) súbory v .data/agenti, na ostrom webe tabuľka
   agenti_objednavky (migracie/005-agenti.sql).
   ─────────────────────────────────────────────────────────────────── */
export const STAVY = ["caka", "zaplatena", "stavame", "bezi", "zrusena"] as const;
export type StavAgenta = (typeof STAVY)[number];
export const NAZVY_STAVOV: Record<StavAgenta, string> = {
  caka: "Čaká na platbu", zaplatena: "Zaplatené — začať robiť", stavame: "Staviame", bezi: "Beží", zrusena: "Zrušené",
};
/** Čo s objednávkou teraz treba spraviť. Prázdne = nič. */
export const CO_TERAZ: Record<StavAgenta, string> = {
  caka: "Klient nedokončil platbu. Ak má záujem, ozvi sa mu.",
  zaplatena: "Zaplatené. Vypýtaj si prístupy a začni agenta stavať.",
  stavame: "Dokonči agenta, vyskúšaj ho a spusti.",
  bezi: "", zrusena: "",
};

export type ObjednavkaAgenta = {
  id: string; token: string; stav: StavAgenta; vytvorene: string;
  /** id agenta z src/data/agenti.ts. */
  agent: string;
  meno: string; email: string; telefon: string; firma: string; poznamka: string;
  na_firmu: boolean; fa_firma: string; fa_adresa: string; ico: string; dic: string; ic_dph: string;
  kluc: string;
  /** Centy s DPH. */
  nastavenie: number; mesacne: number;
  platba: string; zaplatene: string;
  predplatne: string; predplatne_stav: string;
  /** Kedy sme agenta spustili. Prázdne, kým nebeží. */
  spustene: string;
};
type Zmena = Partial<Omit<ObjednavkaAgenta, "id" | "token" | "vytvorene">>;

const DEV = process.env.NODE_ENV !== "production";
const DIR = path.join(process.cwd(), ".data", "agenti");
const ID_RE = /^[A-Za-z0-9_-]{12}$/;
const TOKEN_RE = /^[A-Za-z0-9_-]{32}$/;

function uprav(o: Partial<ObjednavkaAgenta> | null | undefined): ObjednavkaAgenta | null {
  if (!o) return null;
  const t = (x: unknown) => (typeof x === "string" ? x : x instanceof Date ? x.toISOString() : "");
  return {
    ...(o as ObjednavkaAgenta),
    firma: o.firma ?? "", poznamka: o.poznamka ?? "", na_firmu: o.na_firmu === true,
    fa_firma: o.fa_firma ?? "", fa_adresa: o.fa_adresa ?? "", ico: o.ico ?? "", dic: o.dic ?? "", ic_dph: o.ic_dph ?? "",
    kluc: o.kluc ?? "", platba: o.platba ?? "", predplatne: o.predplatne ?? "", predplatne_stav: o.predplatne_stav ?? "",
    vytvorene: t(o.vytvorene), zaplatene: t(o.zaplatene), spustene: t(o.spustene),
  };
}

async function lokalne(): Promise<ObjednavkaAgenta[]> {
  const s = await readdir(DIR).catch(() => [] as string[]);
  const v = await Promise.all(s.filter((x) => x.endsWith(".json")).map(async (x) => JSON.parse(await readFile(path.join(DIR, x), "utf8")) as ObjednavkaAgenta));
  return v.map((x) => uprav(x)!);
}
const zapisLokalne = async (o: ObjednavkaAgenta) => { await mkdir(DIR, { recursive: true }); await writeFile(path.join(DIR, `${o.id}.json`), JSON.stringify(o, null, 1)); };

export type NovaObjednavkaAgenta = Pick<ObjednavkaAgenta,
  "agent" | "meno" | "email" | "telefon" | "firma" | "poznamka" | "na_firmu" | "fa_firma" | "fa_adresa" | "ico" | "dic" | "ic_dph" | "kluc" | "nastavenie" | "mesacne">;

export async function vytvorObjednavkuAgenta(d: NovaObjednavkaAgenta): Promise<ObjednavkaAgenta> {
  const o: ObjednavkaAgenta = {
    ...d, id: randomBytes(9).toString("base64url"), token: randomBytes(24).toString("base64url"), stav: "caka",
    vytvorene: new Date().toISOString(), platba: "", zaplatene: "", predplatne: "", predplatne_stav: "", spustene: "",
  };
  if (DEV) await zapisLokalne(o);
  else await getSql()`INSERT INTO agenti_objednavky (id, token, stav, agent, meno, email, telefon, firma, poznamka, na_firmu, fa_firma, fa_adresa, ico, dic, ic_dph, kluc, nastavenie, mesacne)
    VALUES (${o.id}, ${o.token}, ${o.stav}, ${o.agent}, ${o.meno}, ${o.email}, ${o.telefon}, ${o.firma}, ${o.poznamka}, ${o.na_firmu}, ${o.fa_firma}, ${o.fa_adresa}, ${o.ico}, ${o.dic}, ${o.ic_dph}, ${o.kluc}, ${o.nastavenie}, ${o.mesacne})`;
  return o;
}

export async function agentPodlaId(id: string): Promise<ObjednavkaAgenta | null> {
  if (!ID_RE.test(id)) return null;
  if (DEV) return (await lokalne()).find((o) => o.id === id) ?? null;
  return uprav(((await getSql()`SELECT * FROM agenti_objednavky WHERE id = ${id}`) as ObjednavkaAgenta[])[0]);
}
export async function agentPodlaTokenu(token: string): Promise<ObjednavkaAgenta | null> {
  if (!TOKEN_RE.test(token)) return null;
  if (DEV) return (await lokalne()).find((o) => o.token === token) ?? null;
  return uprav(((await getSql()`SELECT * FROM agenti_objednavky WHERE token = ${token}`) as ObjednavkaAgenta[])[0]);
}
/** Objednávka z toho istého okna. Bráni dvojitému odoslaniu. */
export async function agentPodlaKluca(kluc: string): Promise<ObjednavkaAgenta | null> {
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(kluc)) return null;
  if (DEV) return (await lokalne()).find((o) => o.kluc === kluc) ?? null;
  return uprav(((await getSql()`SELECT * FROM agenti_objednavky WHERE kluc = ${kluc}`) as ObjednavkaAgenta[])[0]);
}
export async function vsetciAgenti(): Promise<ObjednavkaAgenta[]> {
  if (DEV) return (await lokalne()).sort((a, b) => b.vytvorene.localeCompare(a.vytvorene));
  return ((await getSql()`SELECT * FROM agenti_objednavky ORDER BY vytvorene DESC LIMIT 300`) as ObjednavkaAgenta[]).map((x) => uprav(x)!);
}

/** Zmení objednávku len vtedy, keď je v jednom z povolených stavov —
 *  vďaka tomu sa tá istá platba nespracuje dvakrát, ani keď príde naraz. */
export async function zmenAgenta(id: string, z: Zmena, zoStavov: readonly StavAgenta[] = STAVY): Promise<ObjednavkaAgenta | null> {
  if (DEV) {
    const o = await agentPodlaId(id);
    if (!o || !zoStavov.includes(o.stav)) return null;
    const teraz = new Date().toISOString();
    const n = uprav({
      ...o, ...z,
      ...(z.platba ? { zaplatene: o.zaplatene || teraz } : {}),
      ...(z.stav === "bezi" ? { spustene: o.spustene || teraz } : {}),
    })!;
    await zapisLokalne(n); return n;
  }
  const v = <K extends keyof Zmena>(k: K) => (z[k] ?? null) as string | null;
  const b = (k: keyof Zmena) => (typeof z[k] === "boolean" ? (z[k] as boolean) : null);
  /* Kontaktné a fakturačné údaje prichádzajú až s platbou, zo Stripe.
     COALESCE drží, že sa prepíše len to, čo naozaj prišlo. */
  const r = (await getSql()`UPDATE agenti_objednavky SET
      stav = COALESCE(${v("stav")}, stav), platba = COALESCE(${v("platba")}, platba),
      zaplatene = CASE WHEN ${v("platba")} IS NOT NULL AND zaplatene IS NULL THEN now() ELSE zaplatene END,
      spustene = CASE WHEN ${v("stav")} = 'bezi' AND spustene IS NULL THEN now() ELSE spustene END,
      predplatne = COALESCE(${v("predplatne")}, predplatne), predplatne_stav = COALESCE(${v("predplatne_stav")}, predplatne_stav),
      meno = COALESCE(${v("meno")}, meno), email = COALESCE(${v("email")}, email), telefon = COALESCE(${v("telefon")}, telefon),
      firma = COALESCE(${v("firma")}, firma), fa_firma = COALESCE(${v("fa_firma")}, fa_firma), fa_adresa = COALESCE(${v("fa_adresa")}, fa_adresa),
      ico = COALESCE(${v("ico")}, ico), dic = COALESCE(${v("dic")}, dic), ic_dph = COALESCE(${v("ic_dph")}, ic_dph),
      na_firmu = COALESCE(${b("na_firmu")}, na_firmu),
      poznamka = COALESCE(${v("poznamka")}, poznamka), upravene = now()
    WHERE id = ${id} AND stav = ANY(${[...zoStavov]}) RETURNING *`) as ObjednavkaAgenta[];
  return uprav(r[0]);
}
