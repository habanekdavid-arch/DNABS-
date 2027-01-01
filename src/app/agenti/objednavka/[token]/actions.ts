"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { agentPodlaTokenu } from "@/lib/agenti/objednavky";
import { skusobnePlatbyAgenta, spracujPlatbuAgenta, vytvorPlatbuAgenta, ZDROJ_AGENT } from "@/lib/agenti/platby";

/** Pošle klienta na platbu. Druhýkrát sa spustiť nedá — rozhoduje stav
 *  objednávky na serveri, nie tlačidlo v prehliadači. */
export async function zaplatAgenta(token: string) {
  const o = await agentPodlaTokenu(token);
  if (!o || o.stav !== "caka" || o.platba) redirect(`/agenti/objednavka/${encodeURIComponent(token)}`);
  let kam = `/agenti/objednavka/${o.token}`;
  if (skusobnePlatbyAgenta()) {
    await spracujPlatbuAgenta({
      id: `cs_skuska_agent_${o.id}`, url: null, mode: "subscription", payment_status: "paid",
      amount_total: o.nastavenie + o.mesacne, currency: "eur",
      metadata: { zdroj: ZDROJ_AGENT, objednavka: o.id, agent: o.agent }, subscription: `sub_skuska_${o.id}`,
      /* V skúšobnom režime žiadne údaje od Stripe nechodia, nech je teda
         v admine vidieť, že ide o skúšku a nie o skutočného klienta. */
      customer_details: { name: "Skúšobná objednávka", email: "", phone: "" },
    });
  } else {
    const h = await headers();
    try {
      const s = await vytvorPlatbuAgenta(o, `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`);
      if (s.url) kam = s.url;
    } catch (e) { console.error("agenti: platba sa nevytvorila:", e); kam += "?chyba=1"; }
  }
  redirect(kam);
}
