import type { Metadata } from "next";
import Link from "next/link";
import AmbientBlobs from "@/components/AmbientBlobs";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import { objednavkyPodlaEmailu, type Objednavka } from "@/lib/stavitel/objednavky";
import { odbor } from "@/lib/stavitel/odbory";
import { eura } from "@/lib/stavitel/posta";
import { navrhyUctu } from "@/lib/stavitel/ulozisko";
import { ucet } from "@/lib/ucty";
import { odhlasMa } from "./actions";
import PridajMiestne from "./PridajMiestne";
import Prihlasenie from "./Prihlasenie";
import s from "./ucet.module.css";

export const metadata: Metadata = { title: "Môj účet", robots: { index: false, follow: false } };

/** Čo zákazník vidí pri objednávke: stav a jedno tlačidlo. */
const STAVY: Record<Objednavka["stav"], [string, string, boolean]> = {
  caka: ["Čaká na zálohu", "Dokončiť objednávku", true], zaplatena: ["Záloha zaplatená", "Pozrieť stav", false], pracujeme: ["Pripravujeme", "Pozrieť stav", false],
  online: ["Web je online, ostáva doplatok", "Pozrieť a doplatiť", true], hotova: ["Hotovo", "Pozrieť", false], zrusena: ["Zrušená", "Pozrieť", false],
};
const den = (d: string) => new Date(d).toLocaleDateString("sk-SK", { timeZone: "Europe/Bratislava" });

export default async function MojUcet() {
  const u = await ucet();
  const [objednavky, navrhy] = u ? await Promise.all([objednavkyPodlaEmailu(u.email), navrhyUctu(u.id)]) : [[], []];
  return (<>
    <div className={s.obal}>
      <AmbientBlobs />
      <Nav />
      <main>
        <h1 className="fig-title">Môj účet</h1>
        {!u ? <><p className={s.uvod}>Tvoje návrhy, objednávky a platby na jednom mieste.</p><Prihlasenie /></> : (<>
          <PridajMiestne mam={navrhy.map((n) => n.id)} />
          <form action={odhlasMa} className={s.kto}><span>{u.email}</span><button className={s.textove}>Odhlásiť sa</button></form>

          <h2>Objednávky</h2>
          {objednavky.length ? <ul className={s.zoznam}>{objednavky.map((o) => { const [text, tl, vyrazne] = STAVY[o.stav]; return (
            <li key={o.id}><div><b>{o.firma}</b><span>{text}</span><small>{den(o.vytvorene)}, {eura(o.cena)} s DPH</small></div>
              <Link href={`/stavitel/objednavka/${o.token}`} className={vyrazne ? s.hlavne : s.vedlajsie}>{tl}</Link></li>); })}</ul>
            : <p className={s.prazdne}>Zatiaľ žiadna objednávka na tento e-mail.</p>}

          <h2>Moje návrhy</h2>
          {navrhy.length ? <ul className={s.zoznam}>{navrhy.map((n) => (
            <li key={n.id}><div><b>{n.nazov || "Bez názvu"}</b><span>{odbor(n.odbor).nazov}</span><small>Upravené {den(n.upravene)}</small></div>
              <Link href={`/stavitel?navrh=${n.id}`} className={s.vedlajsie}>Upraviť</Link><Link href={`/navrh/${n.id}`} className={s.vedlajsie}>Otvoriť</Link></li>))}</ul>
            : <p className={s.prazdne}>Zatiaľ tu nič nie je. Návrh spravíš z pár viet.</p>}
          <Link href="/stavitel" className={s.hlavne}>Vytvoriť nový web</Link>
        </>)}
      </main>
    </div>
    <Footer />
  </>);
}
