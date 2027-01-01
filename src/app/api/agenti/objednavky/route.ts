import { NextResponse } from "next/server";
import { agent } from "@/data/agenti";
import { agentPodlaKluca, vytvorObjednavkuAgenta, type ObjednavkaAgenta } from "@/lib/agenti/objednavky";
import { cennikAgenta, skusobnePlatbyAgenta, vytvorPlatbuAgenta } from "@/lib/agenti/platby";
import { privela } from "@/lib/stavitel/ulozisko";

const chyba = (error: string, status: number) => NextResponse.json({ error }, { status });
const KLUC_RE = /^[A-Za-z0-9_-]{16,64}$/;

/** Kúpa agenta na jedno kliknutie.
 *
 *  Z prehliadača príde len to, ktorého agenta chce a kľúč okna. Meno,
 *  e-mail, telefón, fakturačnú adresu aj IČ DPH si vypýta Stripe na
 *  svojej stránke a my si ich prevezmeme, keď platba prejde. Ceny
 *  počíta vždy server z cenníka. */
export async function POST(request: Request) {
  if (privela(request, "agent", 20)) return chyba("Priveľa pokusov. Skús to o pár minút.", 429);
  let d: Record<string, unknown>;
  try { d = (await request.json()) as Record<string, unknown>; } catch { return chyba("Neplatné dáta.", 400); }
  const t = (k: string, max: number) => (typeof d[k] === "string" ? (d[k] as string).trim().slice(0, max) : "");

  const a = agent(t("agent", 40));
  if (!a) return chyba("Takého agenta nemáme.", 400);
  const ceny = cennikAgenta(a.id);
  if (!ceny) return chyba("Platba teraz nie je zapnutá. Napíš nám a ozveme sa.", 503);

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
    /* Kľúč drží jedno okno a jedného agenta. Opakované kliknutie preto
       vracia tú istú objednávku a tú istú platbu, nie druhú. */
    const kluc = KLUC_RE.test(t("kluc", 64)) ? t("kluc", 64) : "";
    if (kluc) {
      const uz = await agentPodlaKluca(kluc);
      if (uz) return uz.stav === "caka" && uz.agent === a.id ? odpoved(uz) : NextResponse.json({ url: `${web}/agenti/objednavka/${uz.token}` });
    }
    const o = await vytvorObjednavkuAgenta({
      agent: a.id, meno: "", email: "", telefon: "", firma: "", poznamka: "", kluc,
      na_firmu: false, fa_firma: "", fa_adresa: "", ico: "", dic: "", ic_dph: "",
      nastavenie: ceny.nastavenie, mesacne: ceny.mesacne,
    });
    return odpoved(o);
  } catch (e) {
    console.error("agenti: objednávka zlyhala:", e);
    return chyba("Objednávku sa nepodarilo otvoriť. Nič si nezaplatil, skús to znova.", 502);
  }
}
