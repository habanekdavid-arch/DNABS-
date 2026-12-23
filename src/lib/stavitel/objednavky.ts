import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { getSql } from "@/lib/db";
import { nacitajSession, suma, ZDROJ, type Co, type Session } from "./platby";
import { ID_RE } from "./ulozisko";
import { postaPoPlatbe, upozorni } from "./posta";

/* ── OBJEDNÁVKY ──────────────────────────────────────────────────────
   caka → zaplatena → pracujeme → online → hotova     (alebo zrusena)

   caka       klient objednal, záloha ešte neprišla
   zaplatena  záloha je u nás, treba web pripraviť
   pracujeme  web je nahodený, dolaďujeme ho
   online     odovzdané klientovi, čaká sa na doplatok
   hotova     doplatené, beží mesačný paušál

   Lokálne súbory v .data/objednavky, na ostrom webe tabuľka objednavky
   (migracie/003-objednavky.sql).
   ─────────────────────────────────────────────────────────────────── */
export const STAVY = ["caka", "zaplatena", "pracujeme", "online", "hotova", "zrusena"] as const;
export type StavObjednavky = (typeof STAVY)[number];
export const NAZVY_STAVOV: Record<StavObjednavky, string> = {
  caka: "Čaká na zálohu", zaplatena: "Záloha zaplatená", pracujeme: "Pripravujeme", online: "Čaká na doplatok", hotova: "Hotové", zrusena: "Zrušené",
};
export type Objednavka = {
  id: string; token: string; stav: StavObjednavky; vytvorene: string;
  /** Zmrazená kópia návrhu z chvíle objednania. */
  navrh_id: string; firma: string; meno: string; email: string; telefon: string; ico: string; poznamka: string;
  cena: number; zaloha: number; mesacne: number;
  zaloha_platba: string; doplatok_platba: string; predplatne: string; predplatne_stav: string; web_url: string;
};
type Zmena = Partial<Omit<Objednavka, "id" | "token" | "vytvorene">>;

const DEV = process.env.NODE_ENV !== "production";
const DIR = path.join(process.cwd(), ".data", "objednavky");
const TOKEN_RE = /^[A-Za-z0-9_-]{32}$/;

async function lokalne(): Promise<Objednavka[]> {
  const s = await readdir(DIR).catch(() => [] as string[]);
  return Promise.all(s.filter((x) => x.endsWith(".json")).map(async (x) => JSON.parse(await readFile(path.join(DIR, x), "utf8")) as Objednavka));
}
const zapisLokalne = async (o: Objednavka) => { await mkdir(DIR, { recursive: true }); await writeFile(path.join(DIR, `${o.id}.json`), JSON.stringify(o, null, 1)); };

export async function vytvorObjednavku(d: Pick<Objednavka, "navrh_id" | "firma" | "meno" | "email" | "telefon" | "ico" | "poznamka" | "cena" | "zaloha" | "mesacne">): Promise<Objednavka> {
  const o: Objednavka = { ...d, id: randomBytes(9).toString("base64url"), token: randomBytes(24).toString("base64url"), stav: "caka", vytvorene: new Date().toISOString(), zaloha_platba: "", doplatok_platba: "", predplatne: "", predplatne_stav: "", web_url: "" };
  if (DEV) await zapisLokalne(o);
  else await getSql()`INSERT INTO objednavky (id, token, stav, navrh_id, firma, meno, email, telefon, ico, poznamka, cena, zaloha, mesacne)
    VALUES (${o.id}, ${o.token}, ${o.stav}, ${o.navrh_id}, ${o.firma}, ${o.meno}, ${o.email}, ${o.telefon}, ${o.ico}, ${o.poznamka}, ${o.cena}, ${o.zaloha}, ${o.mesacne})`;
  return o;
}
export async function objednavkaPodlaId(id: string): Promise<Objednavka | null> {
  if (!ID_RE.test(id)) return null;
  if (DEV) return (await lokalne()).find((o) => o.id === id) ?? null;
  return ((await getSql()`SELECT * FROM objednavky WHERE id = ${id}`) as Objednavka[])[0] ?? null;
}
export async function objednavkaPodlaTokenu(token: string): Promise<Objednavka | null> {
  if (!TOKEN_RE.test(token)) return null;
  if (DEV) return (await lokalne()).find((o) => o.token === token) ?? null;
  return ((await getSql()`SELECT * FROM objednavky WHERE token = ${token}`) as Objednavka[])[0] ?? null;
}
export async function vsetkyObjednavky(): Promise<Objednavka[]> {
  if (DEV) return (await lokalne()).sort((a, b) => b.vytvorene.localeCompare(a.vytvorene));
  return (await getSql()`SELECT * FROM objednavky ORDER BY vytvorene DESC LIMIT 300`) as Objednavka[];
}

/** Zmení objednávku len vtedy, keď je v jednom z povolených stavov. Vďaka
 *  tomu sa tá istá platba nespracuje dvakrát, ani keď príde naraz. */
export async function zmenObjednavku(id: string, z: Zmena, zoStavov: readonly StavObjednavky[] = STAVY): Promise<Objednavka | null> {
  if (DEV) {
    const o = await objednavkaPodlaId(id);
    if (!o || !zoStavov.includes(o.stav)) return null;
    const n = { ...o, ...z }; await zapisLokalne(n); return n;
  }
  const v = <K extends keyof Zmena>(k: K) => (z[k] ?? null) as string | null;
  const r = (await getSql()`UPDATE objednavky SET
      stav = COALESCE(${v("stav")}, stav), navrh_id = COALESCE(${v("navrh_id")}, navrh_id), web_url = COALESCE(${v("web_url")}, web_url),
      zaloha_platba = COALESCE(${v("zaloha_platba")}, zaloha_platba), doplatok_platba = COALESCE(${v("doplatok_platba")}, doplatok_platba),
      predplatne = COALESCE(${v("predplatne")}, predplatne), predplatne_stav = COALESCE(${v("predplatne_stav")}, predplatne_stav), upravene = now()
    WHERE id = ${id} AND stav = ANY(${[...zoStavov]}) RETURNING *`) as Objednavka[];
  return r[0] ?? null;
}

/** Zaplatené? Rozhoduje výhradne odpoveď Stripe a zhoda sumy. */
export async function spracujPlatbu(s: Session): Promise<void> {
  if (s.metadata?.zdroj !== ZDROJ || s.payment_status !== "paid") return;
  const co = s.metadata.co as Co;
  if (co !== "zaloha" && co !== "doplatok") return;
  const o = await objednavkaPodlaId(s.metadata.objednavka ?? "");
  if (!o) { await upozorni("Platba bez objednávky", `Stripe ${s.id} hlási platbu, ku ktorej nemáme objednávku.`); return; }
  if (s.currency !== "eur" || s.amount_total !== suma(o, co)) {
    await upozorni("Suma platby nesedí", `Objednávka ${o.id} (${o.firma}), platba ${s.id}: prišlo ${s.amount_total} ${s.currency}, čakali sme ${suma(o, co)} eur centov.`);
    return;
  }
  const uz = co === "zaloha" ? o.zaloha_platba : o.doplatok_platba;
  if (uz === s.id) return;
  const po = co === "zaloha"
    ? await zmenObjednavku(o.id, { stav: "zaplatena", zaloha_platba: s.id }, ["caka"])
    : await zmenObjednavku(o.id, { stav: "hotova", doplatok_platba: s.id, predplatne: s.subscription ?? "", predplatne_stav: s.subscription ? "active" : "" }, ["online"]);
  if (po) { await postaPoPlatbe(po, co); return; }
  /* Medzičasom ju mohlo spracovať druhé volanie. Inak ide o dvojitú platbu. */
  const teraz = await objednavkaPodlaId(o.id);
  if (teraz && (co === "zaloha" ? teraz.zaloha_platba : teraz.doplatok_platba) !== s.id) await upozorni("Platba navyše", `Objednávka ${o.id} (${o.firma}) je v stave „${NAZVY_STAVOV[teraz.stav]}“, ale prišla ďalšia platba ${s.id}. Skontroluj ju v Stripe a prípadne vráť.`);
}

/** Návrat zo Stripe: webhook môže meškať, preto si stav overíme aj sami. */
export async function overNavrat(o: Objednavka, session: string): Promise<void> {
  if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(session)) return;
  try { const s = await nacitajSession(session); if (s.metadata?.objednavka === o.id) await spracujPlatbu(s); } catch (e) { console.error("stavitel: overenie platby zlyhalo:", e); }
}
