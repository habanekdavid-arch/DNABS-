import { NextResponse } from "next/server";
import { normalizuj } from "@/lib/stavitel/normalizuj";
import { vytvorObjednavku } from "@/lib/stavitel/objednavky";
import { cennik, skusobnePlatby, vytvorPlatbu } from "@/lib/stavitel/platby";
import { nacitajNavrh, privela, ulozNavrh } from "@/lib/stavitel/ulozisko";

const chyba = (error: string, status: number) => NextResponse.json({ error }, { status });
const EMAIL_RE = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/;

/** Objednávka webu: uloží ju a pošle klienta zaplatiť zálohu. */
export async function POST(request: Request) {
  if (privela(request, "objednavka", 10)) return chyba("Priveľa pokusov. Skús to o pár minút.", 429);
  const ceny = cennik();
  if (!ceny) return chyba("Platba teraz nie je zapnutá. Pošli nám dopyt a ozveme sa.", 503);
  let d: Record<string, unknown>;
  try { d = (await request.json()) as Record<string, unknown>; } catch { return chyba("Neplatné dáta.", 400); }
  const t = (k: string, max: number) => (typeof d[k] === "string" ? (d[k] as string).trim().slice(0, max) : "");
  if (t("website", 10)) return chyba("Neplatné dáta.", 400);
  const meno = t("meno", 120), email = t("email", 160), telefon = t("telefon", 40), ico = t("ico", 20);
  if (meno.length < 2 || !EMAIL_RE.test(email) || telefon.replace(/\D/g, "").length < 6) return chyba("Doplň meno, e-mail a telefón.", 400);
  if (d.suhlas !== true) return chyba("Bez súhlasu s podmienkami objednávku nevieme prijať.", 400);
  /* Medzi otvorením okna a odoslaním sa mohla zmeniť cena. */
  if (d.cena !== ceny.cena || d.mesacne !== ceny.mesacne) return chyba("Cena sa medzičasom zmenila. Obnov stránku a pozri si novú.", 409);

  try {
    const z = await nacitajNavrh(t("navrh", 20));
    const stav = z && normalizuj(z.data);
    if (!stav) return chyba("Návrh sa nenašiel. Skús to znova.", 404);
    const kopia = await ulozNavrh(stav);
    const o = await vytvorObjednavku({ navrh_id: kopia.id, firma: stav.firma.nazov || meno, meno, email, telefon, ico, poznamka: t("poznamka", 2000), cena: ceny.cena, zaloha: ceny.zaloha, mesacne: ceny.mesacne });
    const web = new URL(request.url).origin;
    if (skusobnePlatby()) return NextResponse.json({ url: `${web}/stavitel/objednavka/${o.token}` });
    try {
      const s = await vytvorPlatbu(o, "zaloha", web);
      if (!s.url) throw new Error("Stripe nevrátil adresu platby.");
      return NextResponse.json({ url: s.url });
    } catch (e) {
      console.error("stavitel: platba sa nevytvorila:", e);
      /* Objednávka je uložená, klient môže zaplatiť z jej stránky. */
      return NextResponse.json({ url: `${web}/stavitel/objednavka/${o.token}` });
    }
  } catch (e) {
    console.error("stavitel: objednávka zlyhala:", e);
    return chyba("Objednávku sa nepodarilo uložiť. Nič si nezaplatil, skús to znova.", 502);
  }
}
