import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AmbientBlobs from "@/components/AmbientBlobs";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import { agent, DPH } from "@/data/agenti";
import { agentPodlaTokenu } from "@/lib/agenti/objednavky";
import { overNavratAgenta, skusobnePlatbyAgenta } from "@/lib/agenti/platby";
import { eura } from "@/lib/stavitel/posta";
import { zaplatAgenta } from "./actions";
import Tlacidlo from "./Tlacidlo";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Tvoj agent", robots: { index: false, follow: false }, referrer: "no-referrer" };

const FARBY = ["#E24A08", "#563387", "#1E6FA8", "#12A03F"];
const KROKY = ["Platba", "Prístupy", "Staviame", "Beží"];
const KDE = { caka: 0, zaplatena: 1, stavame: 2, bezi: 4, zrusena: -1 } as const;
const bezDphCentov = (c: number) => Math.round(c / (1 + DPH));

export default async function StranaAgenta({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ platba?: string; chyba?: string }> }) {
  const { token } = await params, { platba, chyba } = await searchParams;
  let o = await agentPodlaTokenu(token);
  if (!o) notFound();
  /* Webhook môže meškať, preto si po návrate zo Stripe stav overíme sami. */
  if (platba && !skusobnePlatbyAgenta() && o.stav === "caka") { await overNavratAgenta(o, platba); o = (await agentPodlaTokenu(token)) ?? o; }

  const a = agent(o.agent);
  const nazov = a?.nazov.sk ?? o.agent;
  const kde = KDE[o.stav];
  const text = {
    caka: ["Ostáva zaplatiť", `Nastavenie a prvý mesiac spolu ${eura(o.nastavenie + o.mesacne)} s DPH. Potom sa púšťame do práce.`],
    zaplatena: ["Platba prišla, ďakujeme", "Ozveme sa ti do dvoch pracovných dní a dohodneme, aké prístupy potrebujeme."],
    stavame: ["Agenta staviame", "Napájame ho na tvoje veci a skúšame ho na skutočných prípadoch. Keď bude hotový, dáme ti vedieť."],
    bezi: ["Agent beží", "Robí svoju prácu. Keď ti niečo nebude sedieť, napíš — úpravy sú v paušáli."],
    zrusena: ["Objednávka je zrušená", "Paušál ti už nechodí. Ak je to omyl, napíš nám."],
  }[o.stav];

  return (
    <><div className={styles.obal}>
      <AmbientBlobs />
      <Nav />
      <main>
        {skusobnePlatbyAgenta() && <p className={styles.skuska}>Skúšobný režim: nikto nič neplatí.</p>}
        <p className="fig-label">[ {nazov} ]</p>
        <h1 className="fig-title" data-fx>{text[0]}</h1>
        <p className={styles.uvod}>{text[1]}</p>

        {kde >= 0 && (
          <ol className={styles.kroky}>
            {KROKY.map((k, i) => (
              <li key={k} style={{ "--c": FARBY[i] } as React.CSSProperties} data-stav={i < kde ? "hotovo" : i === kde ? "teraz" : undefined} aria-current={i === kde ? "step" : undefined}>
                <span className="fig-tileHead">
                  <span>Krok 0{i + 1} <span className="fig-sep">/ 04</span></span>
                  {i < kde ? <span className="fig-stav">Hotovo</span> : i === kde && <span className="fig-stav"><i className="fig-dioda" aria-hidden />Teraz</span>}
                </span>
                <b>{k}</b>
                <span className={styles.track} aria-hidden />
              </li>
            ))}
          </ol>
        )}

        {platba && o.stav === "caka" && !skusobnePlatbyAgenta() && <p className={styles.hlaska} role="status">Platbu ešte overujeme. O chvíľu stránku obnov, neplať druhýkrát.</p>}
        {chyba && <p className={styles.hlaska} role="alert">Platobnú stránku sa nepodarilo otvoriť. Nič si nezaplatil, skús to znova alebo nám napíš.</p>}

        <div className={styles.akcie}>
          {o.stav === "caka" && !o.platba && (!platba || skusobnePlatbyAgenta()) && (
            <form action={zaplatAgenta.bind(null, o.token)}><Tlacidlo>Zaplatiť {eura(o.nastavenie + o.mesacne)}</Tlacidlo></form>
          )}
          <Link className={styles.odkaz} href="/#agenti">Pozrieť ostatných agentov</Link>
        </div>

        <div className={styles.panel}>
          <h2>Čo platíš</h2>
          <dl className={styles.ceny}>
            <div><dt>Nastavenie{o.platba ? ", zaplatené" : ", jednorazovo"}</dt><dd>{eura(o.nastavenie)} s DPH<small>{eura(bezDphCentov(o.nastavenie))} bez DPH</small></dd></div>
            <div><dt>Mesačný paušál</dt><dd>{eura(o.mesacne)} s DPH<small>{eura(bezDphCentov(o.mesacne))} bez DPH</small></dd></div>
            <div><dt>{o.platba ? "Zaplatené dnes" : "Dnes zaplatíš"}</dt><dd>{eura(o.nastavenie + o.mesacne)} s DPH<small>{eura(bezDphCentov(o.nastavenie + o.mesacne))} bez DPH</small></dd></div>
          </dl>
          <p className={styles.poznamka}>
            Paušál pokrýva prevádzku, dohľad a drobné úpravy. Zrušiť sa dá kedykoľvek k nasledujúcemu mesiacu — stačí nám napísať.
            {a?.strop ? ` ${a.strop.sk}` : ""}
          </p>
        </div>

        {a && o.stav !== "zrusena" && (
          <div className={styles.panel} style={{ marginTop: 24 }}>
            <h2>Čo od teba potrebujeme</h2>
            <dl className={styles.ceny}>
              {a.treba.map((x, i) => <div key={i}><dt>{x.sk}</dt><dd /></div>)}
            </dl>
          </div>
        )}

        <p className={styles.pata}>Odkaz na túto stránku si ulož. Otázky? <a href="mailto:contact.dnabs@gmail.com">contact.dnabs@gmail.com</a></p>
      </main>
    </div>
    <Footer /></>
  );
}
