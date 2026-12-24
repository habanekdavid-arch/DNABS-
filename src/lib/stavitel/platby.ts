import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { STAVITEL_CENNIK as C } from "@/data/stavitelCennik";
import type { Objednavka } from "./objednavky";

/* ── PLATBY (Stripe) ─────────────────────────────────────────────────
   Bez knižnice, cez REST. Číslo karty sa k nám nikdy nedostane, klient
   ho píše na stránke Stripe.

   Sumy vždy počíta server z cenníka alebo z uloženej objednávky. Z
   prehliadača sa žiadna suma neberie.
   ─────────────────────────────────────────────────────────────────── */
const DEV = process.env.NODE_ENV !== "production";
export const ZDROJ = "dnabs-stavitel";

export type Cennik = { cena: number; zaloha: number; mesacne: number; poznamka: string; skusobny: boolean };

/** Sumy v centoch, alebo null, keď sa platiť nedá. */
export function cennik(): Cennik | null {
  const nahrada = DEV && (C.cenaWebu === null || C.mesacne === null);
  const cena = nahrada ? (C.cenaWebu ?? 500) : C.cenaWebu, mesacne = nahrada ? (C.mesacne ?? 20) : C.mesacne;
  if (cena === null || mesacne === null || cena <= 0 || mesacne < 0 || !(C.zaloha > 0 && C.zaloha <= 1)) return null;
  if (!DEV && !(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET)) return null;
  const c = Math.round(cena * 100);
  return { cena: c, zaloha: Math.round(c * C.zaloha), mesacne: Math.round(mesacne * 100), poznamka: C.poznamka, skusobny: nahrada };
}
/** Lokálne bez kľúča sa platba len napodobní. Na ostrom webe nikdy. */
export const skusobnePlatby = () => DEV && !process.env.STRIPE_SECRET_KEY;

export type Session = {
  id: string; url: string | null; mode: string; payment_status: string; amount_total: number | null; currency: string | null;
  metadata: Record<string, string> | null; subscription?: string | null;
};

async function stripe(cesta: string, telo?: Record<string, string>): Promise<Session> {
  const r = await fetch(`https://api.stripe.com/v1/${cesta}`, {
    method: telo ? "POST" : "GET", cache: "no-store",
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, ...(telo ? { "Content-Type": "application/x-www-form-urlencoded" } : {}) },
    body: telo ? new URLSearchParams(telo) : undefined,
  });
  const d = (await r.json()) as Session & { error?: { message?: string } };
  if (!r.ok) throw new Error(`Stripe ${r.status}: ${d.error?.message ?? "neznáma chyba"}`);
  return d;
}
export const nacitajSession = (id: string) => stripe(`checkout/sessions/${encodeURIComponent(id)}`);

export type Co = "zaloha" | "doplatok";
/** Koľko má klient pri danej platbe zaplatiť, v centoch. */
export const suma = (o: Objednavka, co: Co) => (co === "zaloha" ? o.zaloha : o.cena - o.zaloha + o.mesacne);

/** Stránka platby. Doplatok zároveň zapne mesačný paušál. */
export async function vytvorPlatbu(o: Objednavka, co: Co, web: string): Promise<Session> {
  const polozka = (i: number, nazov: string, centy: number, mesacne = false): Record<string, string> => ({
    [`line_items[${i}][quantity]`]: "1",
    [`line_items[${i}][price_data][currency]`]: "eur",
    [`line_items[${i}][price_data][unit_amount]`]: String(centy),
    [`line_items[${i}][price_data][product_data][name]`]: nazov,
    ...(mesacne ? { [`line_items[${i}][price_data][recurring][interval]`]: "month" } : {}),
  });
  const adresa = `${web}/stavitel/objednavka/${o.token}`;
  const spolocne = {
    customer_email: o.email, client_reference_id: o.id, locale: "sk",
    success_url: `${adresa}?platba={CHECKOUT_SESSION_ID}`, cancel_url: adresa,
    "metadata[zdroj]": ZDROJ, "metadata[objednavka]": o.id, "metadata[co]": co,
  };
  if (co === "zaloha") return stripe("checkout/sessions", { ...spolocne, mode: "payment", ...polozka(0, `Web pre ${o.firma}: záloha`, o.zaloha) });
  const doplatok = o.cena - o.zaloha;
  const riadky = [...(doplatok > 0 ? [[`Web pre ${o.firma}: doplatok`, doplatok, false] as const] : []), ...(o.mesacne > 0 ? [["Hosting a podpora webu", o.mesacne, true] as const] : [])];
  return stripe("checkout/sessions", {
    ...spolocne, mode: o.mesacne > 0 ? "subscription" : "payment",
    ...Object.assign({}, ...riadky.map(([n, c, m], i) => polozka(i, n, c, m))),
    ...(o.mesacne > 0 ? { "subscription_data[metadata][zdroj]": ZDROJ, "subscription_data[metadata][objednavka]": o.id } : {}),
  });
}

/** Overí, že správu naozaj poslal Stripe a že nie je stará. */
export function podpisSedi(telo: string, hlavicka: string | null, tajomstvo: string, teraz = Date.now()): boolean {
  const casti = (hlavicka ?? "").split(",").map((x) => x.trim().split("="));
  const t = casti.find(([k]) => k === "t")?.[1] ?? "";
  if (!/^\d+$/.test(t) || Math.abs(teraz / 1000 - Number(t)) > 300) return false;
  const nas = Buffer.from(createHmac("sha256", tajomstvo).update(`${t}.${telo}`).digest("hex"));
  return casti.some(([k, v]) => { const ich = Buffer.from(v ?? ""); return k === "v1" && ich.length === nas.length && timingSafeEqual(ich, nas); });
}
