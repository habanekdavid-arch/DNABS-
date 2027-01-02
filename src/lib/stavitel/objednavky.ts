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
   hotova     doplatené, nič ďalšie sa neplatí

   Dve jednorazové platby: záloha pri objednaní, doplatok po odovzdaní.
   Mesačný paušál sa v tejto ceste neponúka ani neúčtuje; stĺpec
   `mesacne` ostáva v databáze pripravený a zapisuje sa doň 0.

   Sumy sú v centoch s DPH. Každá objednávka si drží ceny, s ktorými
   vznikla, aj keď sa cenník neskôr zmení.

   Lokálne súbory v .data/objednavky, na ostrom webe tabuľka objednavky
   (migracie/003-objednavky.sql + 004-fakturacne-udaje.sql).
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
  /** Fakturačné údaje, keď klient kupuje na firmu. */
  na_firmu: boolean; fa_firma: string; fa_adresa: string; dic: string; ic_dph: string;
  /** Kľúč z prehliadača. To isté okno objednávky vytvorí vždy tú istú objednávku. */
  kluc: string;
  cena: number; zaloha: number; mesacne: number;
  zaloha_platba: string; doplatok_platba: string; predplatne: string; predplatne_stav: string; web_url: string;
  /** Kedy platba naozaj prišla. Prázdne, kým neprišla. */
  zaloha_zaplatene: string; doplatok_zaplatene: string;
  /** Odškrtnuté kroky kontrolného zoznamu, oddelené čiarkami. */
  kroky: string;
};
type Zmena = Partial<Omit<Objednavka, "id" | "token" | "vytvorene">>;

const DEV = process.env.NODE_ENV !== "production";
const DIR = path.join(process.cwd(), ".data", "objednavky");
const TOKEN_RE = /^[A-Za-z0-9_-]{32}$/;

/** Doplní polia, ktoré staršie objednávky (alebo nespustená migrácia) nemajú. */
function uprav(o: Partial<Objednavka> | null | undefined): Objednavka | null {
  if (!o) return null;
  const t = (x: unknown) => (typeof x === "string" ? x : x instanceof Date ? x.toISOString() : "");
  return {
    ...(o as Objednavka),
    na_firmu: o.na_firmu === true, fa_firma: o.fa_firma ?? "", fa_adresa: o.fa_adresa ?? "", dic: o.dic ?? "", ic_dph: o.ic_dph ?? "", kluc: o.kluc ?? "",
    mesacne: o.mesacne ?? 0, ico: o.ico ?? "", kroky: o.kroky ?? "",
    vytvorene: t(o.vytvorene), zaloha_zaplatene: t(o.zaloha_zaplatene), doplatok_zaplatene: t(o.doplatok_zaplatene),
  };
}

async function lokalne(): Promise<Objednavka[]> {
  const s = await readdir(DIR).catch(() => [] as string[]);
  const v = await Promise.all(s.filter((x) => x.endsWith(".json")).map(async (x) => JSON.parse(await readFile(path.join(DIR, x), "utf8")) as Objednavka));
  return v.map((x) => uprav(x)!);
}
const zapisLokalne = async (o: Objednavka) => { await mkdir(DIR, { recursive: true }); await writeFile(path.join(DIR, `${o.id}.json`), JSON.stringify(o, null, 1)); };

export type NovaObjednavka = Pick<Objednavka, "navrh_id" | "firma" | "meno" | "email" | "telefon" | "ico" | "poznamka" | "na_firmu" | "fa_firma" | "fa_adresa" | "dic" | "ic_dph" | "kluc" | "cena" | "zaloha">;

export async function vytvorObjednavku(d: NovaObjednavka): Promise<Objednavka> {
  const o: Objednavka = {
    ...d, mesacne: 0, id: randomBytes(9).toString("base64url"), token: randomBytes(24).toString("base64url"), stav: "caka",
    vytvorene: new Date().toISOString(), zaloha_platba: "", doplatok_platba: "", predplatne: "", predplatne_stav: "", web_url: "",
    zaloha_zaplatene: "", doplatok_zaplatene: "", kroky: "",
  };
  if (DEV) await zapisLokalne(o);
  else await getSql()`INSERT INTO objednavky (id, token, stav, navrh_id, firma, meno, email, telefon, ico, poznamka, na_firmu, fa_firma, fa_adresa, dic, ic_dph, kluc, cena, zaloha, mesacne)
    VALUES (${o.id}, ${o.token}, ${o.stav}, ${o.navrh_id}, ${o.firma}, ${o.meno}, ${o.email}, ${o.telefon}, ${o.ico}, ${o.poznamka}, ${o.na_firmu}, ${o.fa_firma}, ${o.fa_adresa}, ${o.dic}, ${o.ic_dph}, ${o.kluc}, ${o.cena}, ${o.zaloha}, ${o.mesacne})`;
  return o;
}
export async function objednavkaPodlaId(id: string): Promise<Objednavka | null> {
  if (!ID_RE.test(id)) return null;
  if (DEV) return (await lokalne()).find((o) => o.id === id) ?? null;
  return uprav(((await getSql()`SELECT * FROM objednavky WHERE id = ${id}`) as Objednavka[])[0]);
}
export async function objednavkaPodlaTokenu(token: string): Promise<Objednavka | null> {
  if (!TOKEN_RE.test(token)) return null;
  if (DEV) return (await lokalne()).find((o) => o.token === token) ?? null;
  return uprav(((await getSql()`SELECT * FROM objednavky WHERE token = ${token}`) as Objednavka[])[0]);
}
/** Objednávka z toho istého okna objednávky. Bráni dvojitému odoslaniu. */
export async function objednavkaPodlaKluca(kluc: string): Promise<Objednavka | null> {
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(kluc)) return null;
  if (DEV) return (await lokalne()).find((o) => o.kluc === kluc) ?? null;
  return uprav(((await getSql()`SELECT * FROM objednavky WHERE kluc = ${kluc}`) as Objednavka[])[0]);
}
/** Objednávky zákazníka. Volať len s e-mailom, ktorý si overil odkazom. */
export async function objednavkyPodlaEmailu(email: string): Promise<Objednavka[]> {
  const e = email.trim().toLowerCase();
  if (DEV) return (await lokalne()).filter((o) => o.email.toLowerCase() === e).sort((a, b) => b.vytvorene.localeCompare(a.vytvorene));
  return ((await getSql()`SELECT * FROM objednavky WHERE lower(email) = ${e} ORDER BY vytvorene DESC LIMIT 50`) as Objednavka[]).map((x) => uprav(x)!);
}
/** Je tento návrh už súčasťou objednávky? Vtedy sa pri ňom nič nepredáva. */
export async function jeObjednany(navrhId: string): Promise<boolean> {
  if (DEV) return (await lokalne()).some((o) => o.navrh_id === navrhId);
  return ((await getSql()`SELECT 1 FROM objednavky WHERE navrh_id = ${navrhId} LIMIT 1`) as unknown[]).length > 0;
}
export async function vsetkyObjednavky(): Promise<Objednavka[]> {
  if (DEV) return (await lokalne()).sort((a, b) => b.vytvorene.localeCompare(a.vytvorene));
  return ((await getSql()`SELECT * FROM objednavky ORDER BY vytvorene DESC LIMIT 300`) as Objednavka[]).map((x) => uprav(x)!);
}

/** Zmení objednávku len vtedy, keď je v jednom z povolených stavov. Vďaka
 *  tomu sa tá istá platba nespracuje dvakrát, ani keď príde naraz.
 *  Dátum platby sa zapíše v tej istej vete ako číslo platby. */
export async function zmenObjednavku(id: string, z: Zmena, zoStavov: readonly StavObjednavky[] = STAVY): Promise<Objednavka | null> {
  if (DEV) {
    const o = await objednavkaPodlaId(id);
    if (!o || !zoStavov.includes(o.stav)) return null;
    const teraz = new Date().toISOString();
    const n = uprav({ ...o, ...z, ...(z.zaloha_platba ? { zaloha_zaplatene: o.zaloha_zaplatene || teraz } : {}), ...(z.doplatok_platba ? { doplatok_zaplatene: o.doplatok_zaplatene || teraz } : {}) })!;
    await zapisLokalne(n); return n;
  }
  const v = <K extends keyof Zmena>(k: K) => (z[k] ?? null) as string | null;
  const r = (await getSql()`UPDATE objednavky SET
      stav = COALESCE(${v("stav")}, stav), navrh_id = COALESCE(${v("navrh_id")}, navrh_id), web_url = COALESCE(${v("web_url")}, web_url),
      zaloha_platba = COALESCE(${v("zaloha_platba")}, zaloha_platba), doplatok_platba = COALESCE(${v("doplatok_platba")}, doplatok_platba),
      zaloha_zaplatene = CASE WHEN ${v("zaloha_platba")} IS NOT NULL AND zaloha_zaplatene IS NULL THEN now() ELSE zaloha_zaplatene END,
      doplatok_zaplatene = CASE WHEN ${v("doplatok_platba")} IS NOT NULL AND doplatok_zaplatene IS NULL THEN now() ELSE doplatok_zaplatene END,
      predplatne = COALESCE(${v("predplatne")}, predplatne), predplatne_stav = COALESCE(${v("predplatne_stav")}, predplatne_stav),
      kroky = COALESCE(${v("kroky")}, kroky), upravene = now()
    WHERE id = ${id} AND stav = ANY(${[...zoStavov]}) RETURNING *`) as Objednavka[];
  return uprav(r[0]);
}

/** Zaplatené? Rozhoduje výhradne overená odpoveď Stripe a zhoda sumy.
 *  Volá sa z webhooku (overený podpis) a z návratu, kde sa stav načíta
 *  priamo zo Stripe. Z prehliadača sa potvrdiť nedá. */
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
    : await zmenObjednavku(o.id, { stav: "hotova", doplatok_platba: s.id }, ["online"]);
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
