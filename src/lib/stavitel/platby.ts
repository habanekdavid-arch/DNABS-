import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { STAVITEL_CENNIK as C, bezDph, sDph } from "@/data/stavitelCennik";
import type { Objednavka } from "./objednavky";

/* ── PLATBY (Stripe) ─────────────────────────────────────────────────
   Bez knižnice, cez REST. Číslo karty sa k nám nikdy nedostane, klient
   ho píše na stránke Stripe.

   Dve jednorazové platby, obe Stripe mode=payment. Žiadne predplatné.
   Sumy vždy počíta server z cenníka alebo z uloženej objednávky. Z
   prehliadača sa žiadna suma neberie.
   ─────────────────────────────────────────────────────────────────── */
const DEV = process.env.NODE_ENV !== "production";
/** Ostrý web. Na ňom sa skúšobný režim nezapne nikdy, nech sa v premenných
 *  stane čokoľvek. */
const OSTRY = process.env.VERCEL_ENV === "production";
export const ZDROJ = "dnabs-stavitel";

/** Skúšobný režim: platba sa len napodobní, nikto nič nezaplatí.
 *  Zapne sa lokálne, alebo na preview, keď je nastavené
 *  STAVITEL_SKUSOBNE_PLATBY=1. Len pokiaľ nie je kľúč Stripe — s kľúčom
 *  ide platba vždy na skutočnú bránu (v testovacom aj ostrom režime). */
export const skusobnePlatby = () =>
  !process.env.STRIPE_SECRET_KEY && !OSTRY && (DEV || process.env.STAVITEL_SKUSOBNE_PLATBY === "1");

/** Sumy v centoch. `*Bez` je bez DPH, ostatné s DPH. Kartou sa platí s DPH. */
export type Cennik = {
  zaloha: number; zalohaBez: number;
  doplatok: number; doplatokBez: number;
  cena: number; cenaBez: number;
  /** Mesačný paušál s DPH. V tejto ceste vždy 0 — paušál je vypnutý. */
  mesacne: number;
  poznamka: string;
};

/** Sumy v centoch, alebo null, keď sa platiť nedá. */
export function cennik(): Cennik | null {
  if (!(C.zaloha > 0) || !(C.doplatok >= 0) || !(C.dph >= 0 && C.dph < 1)) return null;
  if (!skusobnePlatby() && !(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET)) return null;
  const zalohaBez = Math.round(C.zaloha * 100), doplatokBez = Math.round(C.doplatok * 100);
  const zaloha = sDph(zalohaBez), doplatok = sDph(doplatokBez);
  return { zaloha, zalohaBez, doplatok, doplatokBez, cena: zaloha + doplatok, cenaBez: zalohaBez + doplatokBez, mesacne: 0, poznamka: C.poznamka };
}
export type Session = {
  id: string; status?: string | null; url: string | null; mode: string; payment_status: string; amount_total: number | null; currency: string | null;
  metadata: Record<string, string> | null; subscription?: string | null;
  /** Údaje, ktoré si Stripe vypýtal na svojej stránke. Pri agentoch sa
   *  z nich plní objednávka — formulár u nás preto netreba. */
  customer_details?: {
    name?: string | null; email?: string | null; phone?: string | null;
    address?: { line1?: string | null; line2?: string | null; postal_code?: string | null; city?: string | null; country?: string | null } | null;
    tax_ids?: { type?: string | null; value?: string | null }[] | null;
  } | null;
};

/** Jedno volanie Stripe REST API. Používa ho aj predaj agentov. */
export async function stripeVolanie<T = Session>(cesta: string, telo?: Record<string, string>, idempotencia?: string): Promise<T> {
  const r = await fetch(`https://api.stripe.com/v1/${cesta}`, {
    method: telo ? "POST" : "GET", cache: "no-store",
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      ...(telo ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
      ...(idempotencia ? { "Idempotency-Key": idempotencia } : {}),
    },
    body: telo ? new URLSearchParams(telo) : undefined,
  });
  const d = (await r.json()) as T & { error?: { message?: string } };
  if (!r.ok) throw new Error(`Stripe ${r.status}: ${d.error?.message ?? "neznáma chyba"}`);
  return d;
}
const stripe = stripeVolanie;
export const nacitajSession = (id: string) => stripe(`checkout/sessions/${encodeURIComponent(id)}`);

export type Co = "zaloha" | "doplatok";
/** Koľko má klient pri danej platbe zaplatiť, v centoch s DPH.
 *  Berie sa z uloženej objednávky, takže staré objednávky si držia
 *  ceny, s ktorými vznikli. Mesačný paušál sa neúčtuje. */
export const suma = (o: Objednavka, co: Co) => (co === "zaloha" ? o.zaloha : o.cena - o.zaloha);

/** V ktorom stave objednávky sa daná platba smie zaplatiť. */
export const smieZaplatit = (o: Objednavka, co: Co) =>
  co === "zaloha" ? o.stav === "caka" && !o.zaloha_platba : o.stav === "online" && !o.doplatok_platba;

/** Stránka platby. Jednorazová, aj záloha aj doplatok.
 *  Idempotency-Key drží, že opakované kliknutie vráti tú istú platbu,
 *  nie druhú. (Kľúč aj platba v Stripe platia 24 hodín.) */
export async function vytvorPlatbu(o: Objednavka, co: Co, web: string): Promise<Session> {
  if (!smieZaplatit(o, co)) throw new Error(co === "doplatok" ? "Doplatok sa platí až po odovzdaní webu." : "Záloha je už vybavená.");
  const centy = suma(o, co);
  if (!(centy > 0)) throw new Error("Suma platby nie je platná.");
  const adresa = `${web}/stavitel/objednavka/${o.token}`;
  const nazov = co === "zaloha" ? `Web pre ${o.firma}: záloha` : `Web pre ${o.firma}: doplatok`;
  const telo = {
    customer_email: o.email, client_reference_id: o.id, locale: "sk", mode: "payment",
    success_url: `${adresa}?platba={CHECKOUT_SESSION_ID}`, cancel_url: `${adresa}?navrat=1`,
    "metadata[zdroj]": ZDROJ, "metadata[objednavka]": o.id, "metadata[co]": co,
    "payment_intent_data[metadata][zdroj]": ZDROJ, "payment_intent_data[metadata][objednavka]": o.id, "payment_intent_data[metadata][co]": co,
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "eur",
    "line_items[0][price_data][unit_amount]": String(centy),
    "line_items[0][price_data][product_data][name]": nazov,
    "line_items[0][price_data][product_data][description]": `${(bezDph(centy) / 100).toFixed(2)} € bez DPH + ${Math.round(C.dph * 100)} % DPH`,
  };
  /* Rovnaký kľúč vráti tú istú platbu, aj keď už vypršala (Stripe si
     odpoveď pamätá). Kto sa vráti o deň neskôr, by tak skončil na mŕtvej
     stránke, preto sa skutočný stav overí a podľa potreby vznikne nová. */
  let kluc = `${ZDROJ}-${o.id}-${co}-2`;
  for (let i = 0; i < 4; i++) {
    const s = await stripe("checkout/sessions", telo, kluc);
    const teraz = await nacitajSession(s.id).catch(() => s);
    if (teraz.payment_status === "paid") return { ...teraz, url: `${adresa}?platba=${teraz.id}` };
    if (teraz.status !== "expired" && (teraz.url ?? s.url)) return { ...teraz, url: teraz.url ?? s.url };
    kluc = `${ZDROJ}-${o.id}-${co}-${s.id.slice(-24)}`;
  }
  throw new Error("Platobnú stránku sa nepodarilo obnoviť.");
}

/** Overí, že správu naozaj poslal Stripe a že nie je stará. */
export function podpisSedi(telo: string, hlavicka: string | null, tajomstvo: string, teraz = Date.now()): boolean {
  const casti = (hlavicka ?? "").split(",").map((x) => x.trim().split("="));
  const t = casti.find(([k]) => k === "t")?.[1] ?? "";
  if (!/^\d+$/.test(t) || Math.abs(teraz / 1000 - Number(t)) > 300) return false;
  const nas = Buffer.from(createHmac("sha256", tajomstvo).update(`${t}.${telo}`).digest("hex"));
  return casti.some(([k, v]) => { const ich = Buffer.from(v ?? ""); return k === "v1" && ich.length === nas.length && timingSafeEqual(ich, nas); });
}
