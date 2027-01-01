import "server-only";
import { AGENTI, agent, centySDph, DPH } from "@/data/agenti";
import { skusobnePlatby, stripeVolanie, type Session } from "@/lib/stavitel/platby";
import { MY, PODPIS, posli, sumaText, WEB } from "@/lib/stavitel/posta";
import { agentPodlaId, NAZVY_STAVOV, zmenAgenta, type ObjednavkaAgenta } from "./objednavky";

/* ── PLATBA ZA AGENTA (Stripe) ───────────────────────────────────────
   Jedna stránka platby, dve veci naraz: jednorazové nastavenie a
   mesačný paušál. V Stripe je to mode = subscription, kde nastavenie
   je jednorazová položka na prvej faktúre.

   Sumy počíta vždy server z cenníka v src/data/agenti.ts. Z prehliadača
   sa berie len id agenta, nikdy žiadna suma.
   ─────────────────────────────────────────────────────────────────── */
export const ZDROJ_AGENT = "dnabs-agent";

/** Ceny agenta v centoch s DPH, alebo null, keď sa platiť nedá. */
export function cennikAgenta(id: string): { nastavenie: number; mesacne: number } | null {
  const a = agent(id);
  if (!a || !(a.nastavenie > 0) || !(a.mesacne > 0)) return null;
  if (!skusobnePlatby() && !(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET)) return null;
  return { nastavenie: centySDph(a.nastavenie), mesacne: centySDph(a.mesacne) };
}
/** Dá sa agentov vôbec kúpiť kartou? Bez kľúčov ponúkneme dopyt. */
export const agentiSaPlatia = () => AGENTI.some((a) => cennikAgenta(a.id));
/** Skúšobný režim je spoločný s webom — rozhoduje jedna premenná. */
export const skusobnePlatbyAgenta = skusobnePlatby;

const bezDphCentov = (c: number) => Math.round(c / (1 + DPH));
const nazovAgenta = (o: ObjednavkaAgenta) => agent(o.agent)?.nazov.sk ?? o.agent;

/** Stránka platby. Opakované kliknutie vráti tú istú platbu, nie druhú.
 *
 *  Meno, e-mail, telefón, fakturačnú adresu aj IČ DPH si vypýta priamo
 *  Stripe na svojej stránke — u nás preto nie je žiadny formulár a od
 *  kliknutia na „Kúpiť“ je klient rovno v platbe. Údaje si prevezmeme
 *  späť z overenej odpovede Stripe, keď platba prejde. */
export async function vytvorPlatbuAgenta(o: ObjednavkaAgenta, web: string): Promise<Session> {
  if (o.stav !== "caka" || o.platba) throw new Error("Táto objednávka je už vybavená.");
  const adresa = `${web}/agenti/objednavka/${o.token}`;
  const nazov = nazovAgenta(o);
  const dph = `${Math.round(DPH * 100)} % DPH`;
  return stripeVolanie<Session>("checkout/sessions", {
    ...(o.email ? { customer_email: o.email } : {}),
    client_reference_id: o.id, locale: "sk", mode: "subscription",
    billing_address_collection: "required",
    "phone_number_collection[enabled]": "true",
    "tax_id_collection[enabled]": "true",
    success_url: `${adresa}?platba={CHECKOUT_SESSION_ID}`, cancel_url: adresa,
    "metadata[zdroj]": ZDROJ_AGENT, "metadata[objednavka]": o.id, "metadata[agent]": o.agent,
    "subscription_data[metadata][zdroj]": ZDROJ_AGENT, "subscription_data[metadata][objednavka]": o.id,
    /* Mesačný paušál. */
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "eur",
    "line_items[0][price_data][unit_amount]": String(o.mesacne),
    "line_items[0][price_data][recurring][interval]": "month",
    "line_items[0][price_data][product_data][name]": `${nazov}: mesačný paušál`,
    "line_items[0][price_data][product_data][description]": `${(bezDphCentov(o.mesacne) / 100).toFixed(2)} € bez DPH + ${dph}`,
    /* Jednorazové nastavenie — pripočíta sa k prvej faktúre. */
    "line_items[1][quantity]": "1",
    "line_items[1][price_data][currency]": "eur",
    "line_items[1][price_data][unit_amount]": String(o.nastavenie),
    "line_items[1][price_data][product_data][name]": `${nazov}: jednorazové nastavenie`,
    "line_items[1][price_data][product_data][description]": `${(bezDphCentov(o.nastavenie) / 100).toFixed(2)} € bez DPH + ${dph}`,
  }, `${ZDROJ_AGENT}-${o.id}`);
}

/** Upozornenie pre nás. Predmet začína „Agenti:“, nech je v schránke
 *  hneď jasné, že nejde o web zo staviteľa. */
export const upozorniAgenta = (co: string, text: string) => posli(MY, `Agenti: ${co}`, [text, "", `${WEB}/admin/agenti`]);
const upozorni = upozorniAgenta;

/** Zaplatené? Rozhoduje výhradne overená odpoveď Stripe a zhoda sumy. */
export async function spracujPlatbuAgenta(s: Session): Promise<void> {
  if (s.metadata?.zdroj !== ZDROJ_AGENT || s.payment_status !== "paid") return;
  const o = await agentPodlaId(s.metadata.objednavka ?? "");
  if (!o) { await upozorni("Platba bez objednávky", `Stripe ${s.id} hlási platbu, ku ktorej nemáme objednávku agenta.`); return; }
  /* Prvá faktúra = nastavenie + prvý mesiac. */
  const caka = o.nastavenie + o.mesacne;
  if (s.currency !== "eur" || s.amount_total !== caka) {
    await upozorni("Suma platby nesedí", `Objednávka ${o.id} (${nazovAgenta(o)}, ${o.meno}), platba ${s.id}: prišlo ${s.amount_total} ${s.currency}, čakali sme ${caka} eur centov.`);
    return;
  }
  if (o.platba === s.id) return;
  const po = await zmenAgenta(o.id, { stav: "zaplatena", platba: s.id, predplatne: s.subscription ?? "", ...zoStripe(s) }, ["caka"]);
  if (po) { await postaPoPlatbeAgenta(po); return; }
  const teraz = await agentPodlaId(o.id);
  if (teraz && teraz.platba !== s.id) await upozorni("Platba navyše", `Objednávka ${o.id} (${nazovAgenta(o)}) je v stave „${NAZVY_STAVOV[teraz.stav]}“, ale prišla ďalšia platba ${s.id}. Skontroluj ju v Stripe a prípadne vráť.`);
}

/** Návrat zo Stripe: webhook môže meškať, preto si stav overíme aj sami. */
export async function overNavratAgenta(o: ObjednavkaAgenta, session: string): Promise<void> {
  if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(session)) return;
  try {
    const s = await stripeVolanie<Session>(`checkout/sessions/${encodeURIComponent(session)}`);
    if (s.metadata?.objednavka === o.id) await spracujPlatbuAgenta(s);
  } catch (e) { console.error("agenti: overenie platby zlyhalo:", e); }
}

/** Kontaktné a fakturačné údaje z overenej odpovede Stripe. Prepíšu sa
 *  len tie, ktoré Stripe naozaj vrátil — prázdnym nič neprepíšeme. */
function zoStripe(s: Session): Partial<ObjednavkaAgenta> {
  const d = s.customer_details;
  if (!d) return {};
  const a = d.address;
  const adresa = [a?.line1, a?.line2, [a?.postal_code, a?.city].filter(Boolean).join(" "), a?.country].filter(Boolean).join(", ");
  const icDph = (d.tax_ids ?? []).find((x) => x?.value)?.value ?? "";
  const meno = (d.name ?? "").trim();
  return {
    ...(meno ? { meno, firma: meno } : {}),
    ...(d.email ? { email: d.email } : {}),
    ...(d.phone ? { telefon: d.phone } : {}),
    ...(adresa ? { fa_adresa: adresa } : {}),
    /* IČ DPH vyplní len ten, kto kupuje na firmu. */
    ...(icDph ? { ic_dph: icDph, na_firmu: true, fa_firma: meno } : {}),
  };
}

async function postaPoPlatbeAgenta(o: ObjednavkaAgenta) {
  const a = agent(o.agent);
  const nazov = nazovAgenta(o);
  const treba = (a?.treba ?? []).map((t) => `– ${t.sk}`);
  await posli(o.email, `${nazov}: platba prišla, púšťame sa do toho`, [
    `Ahoj ${o.meno.split(/\s+/)[0]},`, "",
    `ďakujeme za objednávku aj za platbu. Nastavenie ${sumaText(o.nastavenie)} je zaplatené a mesačný paušál ${sumaText(o.mesacne)} beží.`, "",
    a ? `${nazov} ${a.spustenie.sk.toLowerCase()}.` : "",
    "", "Aby sme mohli začať, budeme od teba potrebovať:", ...treba, "",
    "Ozveme sa ti do dvoch pracovných dní a dohodneme sa, ako to odovzdáš.", "",
    "Stav objednávky vidíš tu:", `${WEB}/agenti/objednavka/${o.token}`, "",
    "Paušál sa dá zrušiť kedykoľvek k nasledujúcemu mesiacu — stačí odpísať na tento e-mail.",
    ...PODPIS,
  ].filter((x, i) => x !== "" || i > 1));
  await posli(MY, `Agent zaplatený: ${nazov} — ${o.firma || o.meno}`, [
    `${nazov}: nastavenie ${sumaText(o.nastavenie)}, mesačne ${sumaText(o.mesacne)}.`,
    `${o.meno}, ${o.email}, ${o.telefon}`,
    o.firma ? `Firma: ${o.firma}` : "",
    o.na_firmu ? `Na firmu: ${o.fa_firma}, ${o.fa_adresa}, IČO ${o.ico}${o.dic ? `, DIČ ${o.dic}` : ""}${o.ic_dph ? `, IČ DPH ${o.ic_dph}` : ""}` : "Nekupuje na firmu.",
    o.poznamka ? `Poznámka: ${o.poznamka}` : "",
    "", `${WEB}/admin/agenti`,
  ].filter(Boolean), o.email);
}

/** Agenta sme spustili — klient má vedieť, že od teraz robí. */
export const postaSpustenie = (o: ObjednavkaAgenta) => posli(o.email, `${nazovAgenta(o)} je spustený`, [
  `Ahoj ${o.meno.split(/\s+/)[0]},`, "",
  `${nazovAgenta(o)} je spustený a od teraz robí svoju prácu.`, "",
  "Prvé dni ho sledujeme zblízka. Keď ti niečo nebude sedieť, napíš — úpravy sú v paušáli.", "",
  `Mesačný paušál ${sumaText(o.mesacne)} ti chodí zo Stripe. Zrušiť sa dá kedykoľvek k nasledujúcemu mesiacu.`,
  ...PODPIS,
]);
