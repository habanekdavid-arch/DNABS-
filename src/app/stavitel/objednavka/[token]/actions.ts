"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { objednavkaPodlaTokenu, spracujPlatbu } from "@/lib/stavitel/objednavky";
import { skusobnePlatby, suma, vytvorPlatbu, ZDROJ, type Co } from "@/lib/stavitel/platby";

/** Pošle klienta na platbu, ktorá je práve na rade. */
export async function zaplat(token: string) {
  const o = await objednavkaPodlaTokenu(token);
  const co: Co | null = o?.stav === "caka" ? "zaloha" : o?.stav === "online" ? "doplatok" : null;
  if (!o || !co) redirect(`/stavitel/objednavka/${encodeURIComponent(token)}`);
  let kam = `/stavitel/objednavka/${o.token}`;
  if (skusobnePlatby()) {
    await spracujPlatbu({ id: `cs_skuska_${co}_${o.id}`, url: null, mode: "payment", payment_status: "paid", amount_total: suma(o, co), currency: "eur", metadata: { zdroj: ZDROJ, objednavka: o.id, co } });
  } else {
    const h = await headers();
    try {
      const s = await vytvorPlatbu(o, co, `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`);
      if (s.url) kam = s.url;
    } catch (e) { console.error("stavitel: platba sa nevytvorila:", e); kam += "?chyba=1"; }
  }
  redirect(kam);
}
