import type { Metadata } from "next";
import AmbientBlobs from "@/components/AmbientBlobs";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import { STAVITEL_CENNIK, bezDph } from "@/data/stavitelCennik";
import Link from "next/link";
import { notFound } from "next/navigation";
import { objednavkaPodlaTokenu, overNavrat } from "@/lib/stavitel/objednavky";
import { skusobnePlatby, smieZaplatit } from "@/lib/stavitel/platby";
import { normalizuj } from "@/lib/stavitel/normalizuj";
import { DNI_NA_WEB, eura } from "@/lib/stavitel/posta";
import { nacitajNavrh } from "@/lib/stavitel/ulozisko";
import { zaplat } from "./actions";
import NahladWebu from "./NahladWebu";
import Tlacidlo from "./Tlacidlo";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Tvoja objednávka", robots: { index: false, follow: false }, referrer: "no-referrer" };

const FARBY = ["#E24A08", "#563387", "#1E6FA8", "#12A03F"];
const KROKY = ["Záloha", "Príprava", "Web je online", "Hotovo"];
const KDE = { caka: 0, zaplatena: 1, pracujeme: 1, online: 2, hotova: 4, zrusena: -1 } as const;

export default async function StranaObjednavky({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ platba?: string; chyba?: string; navrat?: string }> }) {
  const { token } = await params, { platba, chyba, navrat } = await searchParams;
  let o = await objednavkaPodlaTokenu(token);
  if (!o) notFound();
  if (platba && !skusobnePlatby() && (o.stav === "caka" || o.stav === "online")) { await overNavrat(o, platba); o = (await objednavkaPodlaTokenu(token)) ?? o; }
  /* Doplatok je zvyšok z ceny uloženej pri objednaní. Mesačný paušál sa neúčtuje. */
  const doplatok = o.cena - o.zaloha, kde = KDE[o.stav];
  /* Kým sa čaká na zálohu, ukáže sa človeku web, ktorý si objednal. */
  const web = o.stav === "caka" ? normalizuj((await nacitajNavrh(o.navrh_id).catch(() => null))?.data) : null;
  const text = {
    caka: ["Dokonči objednávku", `Web máme uložený presne tak, ako si ho videl. Po zaplatení zálohy ho dokončíme a do ${DNI_NA_WEB} dní ti pošleme finálnu verziu.`],
    zaplatena: ["Záloha prišla, ďakujeme", "Web skontrolujeme, doladíme a nahodíme na internet. Ozveme sa ti kvôli doméne a formulárom."],
    pracujeme: ["Web pripravujeme", "Je nahodený a dolaďujeme posledné veci. Keď bude hotový, pošleme ti e-mail."],
    online: ["Tvoj web je online", "Pozri si ho. Ak je všetko v poriadku, zaplať doplatok a web je tvoj. Je to posledná platba."],
    hotova: ["Web je celý tvoj", "Zaplatené je všetko, nič ďalšie sa neplatí. Keď budeš chcieť niečo zmeniť, napíš nám."],
    zrusena: ["Objednávka je zrušená", "Ak je to omyl, napíš nám."],
  }[o.stav];

  return (
    <><div className={styles.obal}>
      <AmbientBlobs />
      <Nav />
      <main>
        {skusobnePlatby() && <p className={styles.skuska}>Skúšobný režim: nikto nič neplatí.</p>}
        <p className="fig-label">[ {o.firma} ]</p>
        <h1 className="fig-title" data-fx>{text[0]}</h1>
        <p className={styles.uvod}>{text[1]}</p>
        {kde >= 0 && <ol className={styles.kroky}>{KROKY.map((k, i) => <li key={k} style={{ "--c": FARBY[i] } as React.CSSProperties} data-stav={i < kde ? "hotovo" : i === kde ? "teraz" : undefined} aria-current={i === kde ? "step" : undefined}><span className="fig-tileHead"><span>Krok 0{i + 1} <span className="fig-sep">/ 04</span></span>{i < kde ? <span className="fig-stav">Hotovo</span> : i === kde && <span className="fig-stav"><i className="fig-dioda" aria-hidden />Teraz</span>}</span><b>{k}</b><span className={styles.track} aria-hidden /></li>)}</ol>}
        {navrat && o.stav === "caka" && !platba && <p className={styles.hlaska} role="status">Platba neprebehla, nič sa ti nestrhlo. Pokračovať môžeš hneď alebo kedykoľvek neskôr, odkaz na túto stránku máš aj v e-maile.</p>}
        {platba && o.stav === "caka" && !skusobnePlatby() && <p className={styles.hlaska} role="status">Platbu ešte overujeme. O chvíľu stránku obnov, neplať druhýkrát.</p>}
        {chyba && <p className={styles.hlaska} role="alert">Platobnú stránku sa nepodarilo otvoriť. Nič si nezaplatil, skús to znova alebo nám napíš.</p>}
        {web && <NahladWebu stav={web} />}
        <div className={styles.akcie}>
          {o.web_url && (o.stav === "online" || o.stav === "hotova") && <a className={styles.vedlajsie} href={o.web_url} target="_blank" rel="noopener">Otvoriť web</a>}
          {!platba || o.stav === "online" || skusobnePlatby() ? <>
            {smieZaplatit(o, "zaloha") && <form action={zaplat.bind(null, o.token)}><Tlacidlo>Zaplatiť zálohu {eura(o.zaloha)}</Tlacidlo></form>}
            {smieZaplatit(o, "doplatok") && <form action={zaplat.bind(null, o.token)}><Tlacidlo>Zaplatiť doplatok {eura(doplatok)}</Tlacidlo></form>}
          </> : null}
          <a className={styles.odkaz} href={`/navrh/${o.navrh_id}`} target="_blank">Pozrieť objednaný návrh</a>
        </div>
        <div className={styles.panel}><h2>Dve platby, nič viac</h2><dl className={styles.ceny}>
          <div><dt>Záloha{o.zaloha_platba ? ", zaplatená" : ", platí sa hneď"}</dt><dd>{eura(o.zaloha)} s DPH<small>{eura(bezDph(o.zaloha))} bez DPH</small></dd></div>
          <div><dt>Doplatok{o.doplatok_platba ? ", zaplatený" : " po odovzdaní webu"}</dt><dd>{eura(doplatok)} s DPH<small>{eura(bezDph(doplatok))} bez DPH</small></dd></div>
          <div><dt>Spolu</dt><dd>{eura(o.cena)} s DPH<small>{eura(bezDph(o.cena))} bez DPH</small></dd></div>
        </dl>{STAVITEL_CENNIK.poznamka && <p className={styles.poznamka}>{STAVITEL_CENNIK.poznamka}</p>}</div>
        <p className={styles.pata}>Všetky svoje weby a objednávky nájdeš <Link href="/ucet">vo svojom účte</Link>. Otázky? <a href="mailto:contact.dnabs@gmail.com">contact.dnabs@gmail.com</a></p>
      </main>
    </div>
    <Footer /></>
  );
}
