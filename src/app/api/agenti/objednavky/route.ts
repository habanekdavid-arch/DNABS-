import { NextResponse } from "next/server";
import { agent } from "@/data/agenti";
import { agentPodlaKluca, vytvorObjednavkuAgenta, type ObjednavkaAgenta } from "@/lib/agenti/objednavky";
import { cennikAgenta, skusobnePlatbyAgenta, vytvorPlatbuAgenta } from "@/lib/agenti/platby";
import { privela } from "@/lib/stavitel/ulozisko";

const chyba = (error: string, status: number) => NextResponse.json({ error }, { status });
const EMAIL_RE = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/;
const KLUC_RE = /^[A-Za-z0-9_-]{16,64}$/;

/** Objednávka agenta: uloží ju a pošle klienta zaplatiť.
 *  Ceny počíta vždy server z cenníka, z prehliadača sa berie len id. */
export async function POST(request: Request) {
  if (privela(request, "agent", 10)) return chyba("Priveľa pokusov. Skús to o pár minút.", 429);
  let d: Record<string, unknown>;
  try { d = (await request.json()) as Record<string, unknown>; } catch { return chyba("Neplatné dáta.", 400); }
  const t = (k: string, max: number) => (typeof d[k] === "string" ? (d[k] as string).trim().slice(0, max) : "");
  /* Pasca na roboty: skutočný človek toto pole nevidí, a teda nevyplní. */
  if (t("website", 10)) return chyba("Neplatné dáta.", 400);

  const a = agent(t("agent", 40));
  if (!a) return chyba("Takého agenta nemáme.", 400);
  const ceny = cennikAgenta(a.id);
  if (!ceny) return chyba("Platba teraz nie je zapnutá. Pošli nám dopyt a ozveme sa.", 503);

  const meno = t("meno", 120), email = t("email", 160), telefon = t("telefon", 40);
  if (meno.length < 2 || !EMAIL_RE.test(email) || telefon.replace(/\D/g, "").length < 6) return chyba("Doplň meno, e-mail a telefón.", 400);
  if (d.suhlas !== true) return chyba("Bez súhlasu s podmienkami objednávku nevieme prijať.", 400);

  const naFirmu = d.naFirmu === true;
  const fa = { fa_firma: t("firmaNazov", 160), fa_adresa: t("firmaAdresa", 240), ico: t("ico", 20), dic: t("dic", 20), ic_dph: t("icDph", 20) };
  if (naFirmu && (fa.fa_firma.length < 2 || fa.fa_adresa.length < 5 || fa.ico.replace(/\D/g, "").length < 6)) {
    return chyba("Pri nákupe na firmu doplň názov firmy, adresu a IČO.", 400);
  }
  const udaje = naFirmu ? { na_firmu: true, ...fa } : { na_firmu: false, fa_firma: "", fa_adresa: "", ico: "", dic: "", ic_dph: "" };

  const web = new URL(request.url).origin;
  const odpoved = async (o: ObjednavkaAgenta) => {
    if (skusobnePlatbyAgenta()) return NextResponse.json({ url: `${web}/agenti/objednavka/${o.token}` });
    try {
      const s = await vytvorPlatbuAgenta(o, web);
      if (!s.url) throw new Error("Stripe nevrátil adresu platby.");
      return NextResponse.json({ url: s.url });
    } catch (e) {
      console.error("agenti: platba sa nevytvorila:", e);
      /* Objednávka je uložená, klient môže zaplatiť z jej stránky. */
      return NextResponse.json({ url: `${web}/agenti/objednavka/${o.token}` });
    }
  };

  try {
    /* To isté okno má vlastný kľúč. Druhé odoslanie (dvojklik, obnovenie,
       pomalá sieť) preto nevytvorí druhú objednávku ani platbu. */
    const kluc = KLUC_RE.test(t("kluc", 64)) ? t("kluc", 64) : "";
    if (kluc) {
      const uz = await agentPodlaKluca(kluc);
      if (uz) return uz.stav === "caka" ? odpoved(uz) : NextResponse.json({ url: `${web}/agenti/objednavka/${uz.token}` });
    }
    const o = await vytvorObjednavkuAgenta({
      agent: a.id, meno, email, telefon, firma: udaje.fa_firma || t("firma", 160),
      poznamka: t("poznamka", 2000), kluc, ...udaje,
      nastavenie: ceny.nastavenie, mesacne: ceny.mesacne,
    });
    return odpoved(o);
  } catch (e) {
    console.error("agenti: objednávka zlyhala:", e);
    return chyba("Objednávku sa nepodarilo uložiť. Nič si nezaplatil, skús to znova.", 502);
  }
}
