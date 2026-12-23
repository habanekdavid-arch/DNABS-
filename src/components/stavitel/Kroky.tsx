"use client";

import type { Nalez } from "@/lib/stavitel/kontrola";
import { koncept, zostav } from "@/lib/stavitel/koncepty";
import { odbor } from "@/lib/stavitel/odbory";
import { tema } from "@/lib/stavitel/temy";
import type { Stav } from "@/lib/stavitel/typy";
import s from "./Stavitel.module.css";

/** Farby krokov z úvodnej stránky, dokola. */
const FARBY = ["#D14407", "#563387", "#1E6FA8", "#0F8735"];
type Krok = { nazov: string; hotovo: boolean; klik: () => void };

/** Šesť krokov k hotovému webu. Odškrtávajú sa samy podľa toho, čo už
 *  človek zmenil, takže vždy vidí jednu vec, ktorá je na rade. */
export default function Kroky({ stav, nalezy, chod, foto, objednaj }: { stav: Stav; nalezy: Nalez[]; chod: (karta: "firma" | "styl" | "kontrola", id?: string) => void; foto: (cesta: string) => void; objednaj: () => void }) {
  const f = stav.firma, st = stav.styl, hero = stav.sekcie.find((x) => x.typ === "hero");
  const k = koncept(st.tema);
  const vzorNadpisu = [odbor(stav.odbor).nadpis, ...(k ? [zostav({ odbor: k.odbor, ciel: k.ciel, tema: k.id, nazov: "", mesto: "", telefon: "", email: "" }).sekcie[0].data.nadpis] : [])];
  const t = tema(st.tema).styl;
  const fotky = stav.sekcie.flatMap((x) => [x.data, ...Object.values(x.zoznamy).flat()]).some((p) => p.obrazok || p.obrazok2);
  /* Prvé voľné miesto na fotku. Úvod len s nadpisom žiadnu nemá. */
  const heroMaFotku = hero && hero.variant !== "typo";
  const galeria = stav.sekcie.find((x) => x.typ === "galeria" || x.typ === "onas");
  const cesta = heroMaFotku ? `${hero.id}.data.obrazok` : galeria ? (galeria.typ === "onas" ? `${galeria.id}.data.obrazok` : `${galeria.id}.zoznamy.polozky.0.obrazok`) : "";
  const kroky: Krok[] = [
    { nazov: "Napíš názov firmy", hotovo: Boolean(f.nazov.trim()) && f.nazov !== "Názov firmy", klik: () => chod("firma") },
    ...(hero ? [{ nazov: "Prepíš hlavný nadpis", hotovo: !vzorNadpisu.includes(hero.data.nadpis), klik: () => chod("firma", hero.id) }] : []),
    ...(cesta ? [{ nazov: "Vlož svoju fotku", hotovo: fotky, klik: () => foto(cesta) }] : []),
    { nazov: "Vyber farby a písmo", hotovo: Boolean(st.vlastneNadpis || st.vlastneText) || (["pozadie", "text", "akcent", "pismoNadpis", "pismoText"] as const).some((x) => st[x] !== t[x]), klik: () => chod("styl") },
    { nazov: "Doplň telefón a e-mail", hotovo: Boolean(f.telefon && f.email), klik: () => chod("firma") },
    { nazov: "Prepíš vzorové ceny a údaje", hotovo: !nalezy.some((n) => n.vaha === "chyba" && n.sekcia), klik: () => chod("kontrola") },
  ];
  const hotovo = kroky.filter((x) => x.hotovo).length, dalsi = kroky.find((x) => !x.hotovo);
  return (
    <section className={s.kroky} aria-label="Postup">
      <div className={s.krokyHlava}><h2>{dalsi ? "Čo ďalej" : "Web je pripravený"}</h2><span>{hotovo} z {kroky.length}</span></div>
      <progress max={kroky.length} value={hotovo} aria-label="Hotové kroky" />
      <ul>{kroky.map((x, i) => <li key={x.nazov} style={{ "--c": FARBY[i % 4] } as React.CSSProperties} data-hotovo={x.hotovo || undefined}><button type="button" onClick={x.klik} aria-current={x === dalsi ? "step" : undefined}><i aria-hidden>{x.hotovo ? "✓" : i + 1}</i>{x.nazov}{x.hotovo && <span className={s.skryte}>, hotové</span>}</button></li>)}</ul>
      {!dalsi && <button type="button" className={s.hlavne} onClick={objednaj}>Chcem tento web</button>}
    </section>
  );
}
