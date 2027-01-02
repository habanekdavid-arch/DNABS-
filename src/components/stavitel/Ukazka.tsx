"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/dnabs-logo-long.svg";
import { trackStavitel } from "@/lib/analytics";
import { skontroluj } from "@/lib/stavitel/kontrola";
import type { Rozrobene } from "@/lib/stavitel/lokalne";
import { mojNavrh } from "@/lib/stavitel/moje";
import type { Cennik } from "@/lib/stavitel/platby";
import type { Stav } from "@/lib/stavitel/typy";
import { DialogObjednavka, eura, uloz } from "./Dialogy";
import Farebnost from "./Farebnost";
import Nahlad, { type Zariadenie } from "./Nahlad";
import { Tl } from "./Prvky";
import s from "./Ukazka.module.css";

/* ── NÁHĽAD HOTOVÉHO WEBU ────────────────────────────────────────────
   Sem príde človek hneď po vygenerovaní. Vidí celý web, môže si zmeniť
   farby, upraviť ho alebo ho kúpiť. Po piatich sekundách príde ponuka.

   Všade je napísané, že ide o náhľad. Pre nás je to zároveň presná
   predloha: objednávka si odloží kópiu toho, čo tu človek videl.

   Kúpu a úpravy vidí len autor. Komu niekto pošle odkaz, uvidí web a
   možnosť spraviť si vlastnú kópiu.
   ─────────────────────────────────────────────────────────────────── */
const PONUKA_PO = 5000;

export default function Ukazka({ id, povodny, cennik, dni, objednany, majitel }: { id: string; povodny: Stav; cennik: Cennik | null; dni: number; objednany: boolean; majitel: boolean }) {
  const [stav, setStav] = useState(povodny);
  const [odkaz, setOdkaz] = useState<Rozrobene["odkaz"]>(majitel ? { id, kluc: "" } : null);
  const [zariadenie, setZariadenie] = useState<Zariadenie>("pocitac");
  const [farby, setFarby] = useState(false);
  const [kupuje, setKupuje] = useState(false);
  const [ponuka, setPonuka] = useState<"" | "je" | "bola">("");
  const [chyba, setChyba] = useState("");
  const ulozeny = useRef(povodny);
  const autor = Boolean(odkaz) && !objednany;

  useEffect(() => {
    /* Kľúč autora je len v prehliadači, na serveri ho nepoznáme. */
    const n = mojNavrh(id);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (n) setOdkaz(n);
    if (window.innerWidth < 760) setZariadenie("mobil");
  }, [id]);

  useEffect(() => {
    if (!autor || ponuka || farby || kupuje) return;
    const c = setTimeout(() => { setPonuka("je"); trackStavitel("stavitel_ponuka"); }, PONUKA_PO);
    return () => clearTimeout(c);
  }, [autor, ponuka, farby, kupuje]);

  /* Zmena farieb sa uloží sama, keď človek prestane skúšať. */
  const ulozTeraz = async () => {
    if (!odkaz || ulozeny.current === stav) return;
    const x = stav;
    await uloz(x, odkaz); ulozeny.current = x;
  };
  const posledne = useRef(ulozTeraz);
  useEffect(() => { posledne.current = ulozTeraz; });
  useEffect(() => {
    if (stav === povodny) return;
    const c = setTimeout(() => { posledne.current().then(() => setChyba(""), (e: Error) => setChyba(e.message)); }, 1800);
    return () => clearTimeout(c);
  }, [stav, povodny]);

  const kup = () => { trackStavitel("stavitel_objednavka_otvorena", { krok: 0 }); setPonuka("bola"); setFarby(false); setKupuje(true); };
  const uprav = async (e: React.MouseEvent) => {
    e.preventDefault();
    try { await ulozTeraz(); window.location.assign(`/stavitel?navrh=${id}`); } catch (x) { setChyba((x as Error).message); }
  };
  const nazovTl = cennik ? `Kúpiť tento web` : "Chcem tento web";

  return (
    <div className={s.obal} data-cela-obrazovka>
      <header className={s.lista}>
        <Link href="/" className={s.znacka} aria-label="DNABS, úvod"><Image src={logo} alt="" /></Link>
        <p className={s.nazov}><span>{objednany ? "Objednaný návrh" : "Iba náhľad"}</span><b>{stav.firma.nazov}</b></p>
        <div className={s.zariadenia} role="group" aria-label="Veľkosť náhľadu">
          {([["pocitac", "Počítač"], ["mobil", "Mobil"]] as const).map(([z, n]) => <Tl key={z} n={z} popis={n} zapnute={zariadenie === z} onClick={() => setZariadenie(z)} />)}
        </div>
        {autor ? (<>
          <button type="button" className={s.vedlajsie} aria-expanded={farby} onClick={() => { setFarby((v) => !v); if (ponuka === "je") setPonuka("bola"); }}><i className={s.vzorka} aria-hidden style={{ background: `linear-gradient(135deg,${stav.styl.akcent} 50%,${stav.styl.pozadie} 50%)` }} />Farby</button>
          <a href={`/stavitel?navrh=${id}`} className={s.vedlajsie} onClick={uprav}>Upraviť</a>
          <button type="button" className={s.hlavne} onClick={kup}>{nazovTl}{cennik && <b>{eura(cennik.cena)}</b>}</button>
        </>) : !objednany && <a href={`/stavitel?navrh=${id}`} className={s.hlavne}>Upraviť vlastnú kópiu</a>}
      </header>

      <div className={s.plocha}>
        <Nahlad stav={stav} zariadenie={zariadenie} bezNastrojov />
        {farby && <aside className={s.farby} aria-label="Farby webu">
          <div className={s.farbyHlava}><h2>Farby webu</h2><Tl n="krizik" popis="Zavrieť" onClick={() => setFarby(false)} /></div>
          <Farebnost styl={stav.styl} zmen={(k) => setStav((x) => ({ ...x, styl: { ...x.styl, ...k } }))} />
        </aside>}
        {autor && ponuka === "je" && !farby && <aside className={s.ponuka} aria-label="Ponuka" role="status">
          <button type="button" className={s.zavri} aria-label="Zavrieť ponuku" onClick={() => setPonuka("bola")}>×</button>
          <h2>Kúp si tento web</h2>
          <p>Toto je iba náhľad. My podľa neho web dokončíme, texty a ceny doladíme s tebou a do {dni} dní ho nasadíme na internet.</p>
          {cennik && <p className={s.cena}><b>{eura(cennik.cena)}</b> s DPH<small>Dnes {eura(cennik.zaloha)}, zvyšok {eura(cennik.doplatok)} až keď je web online.</small></p>}
          <div className={s.akcie}>
            <button type="button" className={s.hlavne} onClick={kup}>{nazovTl}</button>
            <button type="button" className={s.textove} onClick={() => { setPonuka("bola"); setFarby(true); }}>Najprv zmením farby</button>
          </div>
        </aside>}
        {chyba && <p className={s.chyba} role="alert">Zmeny sa neuložili. {chyba}</p>}
      </div>
      {kupuje && <DialogObjednavka cennik={cennik} stav={stav} odkaz={odkaz} naOdkaz={(o) => { setOdkaz(o); ulozeny.current = stav; }} zavri={() => setKupuje(false)}
        chyb={skontroluj(stav).filter((n) => n.vaha === "chyba").length} naKontrolu={() => window.location.assign(`/stavitel?navrh=${id}`)} />}
    </div>
  );
}
