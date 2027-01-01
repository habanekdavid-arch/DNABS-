import { NextResponse } from "next/server";
import { agentPodlaId, zmenAgenta } from "@/lib/agenti/objednavky";
import { spracujPlatbuAgenta, upozorniAgenta, ZDROJ_AGENT } from "@/lib/agenti/platby";
import { objednavkaPodlaId, spracujPlatbu, zmenObjednavku } from "@/lib/stavitel/objednavky";
import { podpisSedi, ZDROJ, type Session } from "@/lib/stavitel/platby";
import { upozorni } from "@/lib/stavitel/posta";

/* Sem Stripe hlási platby. Udalosti, ktoré v Stripe treba zapnúť, sú
   v NAVOD-STAVITEL.md. Odpoveď inú než 2xx Stripe zopakuje, preto musí
   spracovanie zniesť tú istú správu dvakrát — spracujPlatbu() to rieši.

   Záloha aj doplatok sú jednorazové platby (mode: payment). Vetva
   s predplatným ostáva pripravená pre vypnutý mesačný paušál; kým je
   paušál vypnutý, žiadne predplatné nevzniká a nikdy sa nespustí.

   Tá istá adresa obsluhuje aj predaj agentov (metadata.zdroj je potom
   dnabs-agent). Agent sa platí predplatným, takže jeho predplatné tu
   sledujeme naozaj — keď prestane chodiť, objednávka sa zruší. */
export async function POST(request: Request) {
  const tajomstvo = process.env.STRIPE_WEBHOOK_SECRET;
  if (!tajomstvo) return NextResponse.json({ error: "Webhook nie je nastavený." }, { status: 503 });
  const telo = await request.text();
  if (!podpisSedi(telo, request.headers.get("stripe-signature"), tajomstvo)) return NextResponse.json({ error: "Podpis nesedí." }, { status: 400 });
  const u = JSON.parse(telo) as { type: string; data: { object: Record<string, unknown> } };
  try {
    if (u.type === "checkout.session.completed" || u.type === "checkout.session.async_payment_succeeded") {
      /* Každá si overí, či je platba jej — rozhoduje metadata.zdroj. */
      const s = u.data.object as unknown as Session;
      await spracujPlatbu(s);
      await spracujPlatbuAgenta(s);
    }
    if (u.type === "customer.subscription.updated" || u.type === "customer.subscription.deleted") {
      const p = u.data.object as { id: string; status: string; metadata?: Record<string, string> };
      /* Agent beží na predplatnom. Keď prestane chodiť, objednávku
         označíme ako zrušenú a dáme si o tom vedieť. */
      if (p.metadata?.zdroj === ZDROJ_AGENT) {
        const o = await agentPodlaId(p.metadata.objednavka ?? "");
        if (o && o.predplatne_stav !== p.status) {
          const koniec = p.status === "canceled" || p.status === "unpaid";
          await zmenAgenta(o.id, { predplatne: p.id, predplatne_stav: p.status, ...(koniec ? { stav: "zrusena" as const } : {}) });
          if (["past_due", "unpaid", "canceled"].includes(p.status)) {
            await upozorniAgenta(p.status === "canceled" ? "Agent zrušený" : "Agent nezaplatený", `${o.meno}, ${o.email}, ${o.telefon} — agent ${o.agent}, stav predplatného: ${p.status}.`);
          }
        }
      }
      if (p.metadata?.zdroj === ZDROJ) {
        const o = await objednavkaPodlaId(p.metadata.objednavka ?? "");
        if (o && o.predplatne_stav !== p.status) {
          await zmenObjednavku(o.id, { predplatne: p.id, predplatne_stav: p.status });
          if (["past_due", "unpaid", "canceled"].includes(p.status)) await upozorni(p.status === "canceled" ? "Paušál zrušený" : "Paušál nezaplatený", `${o.firma} (${o.meno}, ${o.email}, ${o.telefon})`);
        }
      }
    }
  } catch (e) {
    console.error("stavitel: webhook zlyhal:", e);
    return NextResponse.json({ error: "Spracovanie zlyhalo." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
