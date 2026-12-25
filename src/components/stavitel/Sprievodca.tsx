"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import AmbientBlobs from "@/components/AmbientBlobs";
import { Ozdoby } from "@/components/Dekoracie";
import Footer from "@/components/Footer";
import MagnetickeTlacidlo from "@/components/hero/MagnetickeTlacidlo";
import Nav from "@/components/Nav";
import Reveal from "@/components/Reveal";
import { ODBORY, odbor, type Ciel } from "@/lib/stavitel/odbory";
import { KONCEPTY_HLAVNE, koncept, vlozVzoroveFotky, zostav } from "@/lib/stavitel/koncepty";
import type { Cennik } from "@/lib/stavitel/platby";
import { TEMY, pismo, tema } from "@/lib/stavitel/temy";
import type { Stav } from "@/lib/stavitel/typy";
import AkoPokracuje from "./AkoPokracuje";
import Nahlad from "./Nahlad";
import Vyber from "./Vyber";
import Vitrina from "./Vitrina";
import u from "./Uvod.module.css";
import s from "./Stavitel.module.css";

const CIELE: [Ciel, string, string][] = [
  ["cena", "Vypočítať cenu", "Zákazník si cenu spočíta sám a pošle dopyt."],
  ["termin", "Objednať termín", "Zákazník si vyberie deň a hodinu."],
  ["dopyt", "Napísať ti", "Fotky, služby a kontaktný formulár."],
];
/** Značkové farby DNABS, rovnaké ako pri krokoch na úvodnej stránke. */
const FARBY = ["#E24A08", "#563387", "#1E6FA8", "#12A03F"];
const kNemu = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

/**
 * Úvod staviteľa. Má dva režimy:
 *
 *  1. „rychly“ (predvolený) — dva údaje a tri hotové weby so svojím
 *     názvom. Toto vidí človek, ktorý prišiel z úvodky aj priamo.
 *  2. „vsetky“ — pôvodný úvod so všetkými konceptmi, cieľmi a štýlmi.
 *     Nič z neho nezmizlo, je pod odkazom „Ukázať všetky návrhy“.
 */
export default function Sprievodca({ naHotovo, rozrobene, naPokracuj, naSubor, cennik }: { naHotovo: (s: Stav) => void; rozrobene: string | null; naPokracuj: () => void; naSubor: (f: File) => void; cennik: Cennik | null }) {
  const [rezim, setRezim] = useState<"rychly" | "vsetky">("rychly");
  const [z, setZ] = useState({ odbor: "upratovanie", nazov: "", mesto: "", telefon: "", email: "", ciel: "cena" as Ciel, tema: "" });
  const stav = useMemo(() => zostav({ ...z, tema: z.tema || undefined }), [z]);
  const zmen = (k: Partial<typeof z>) => setZ((p) => ({ ...p, ...k }));
  const [ide, setIde] = useState(false);
  const vybrany = koncept(z.tema);
  const vybranaTema = z.tema || odbor(z.odbor).tema;
  const vyberKoncept = (id: string) => { const k = koncept(id)!; zmen({ tema: k.id, odbor: k.odbor, ciel: k.ciel }); kNemu("firma"); };

  if (rezim === "rychly") return <Vyber naHotovo={naHotovo} naVsetky={() => setRezim("vsetky")} rozrobene={rozrobene} naPokracuj={naPokracuj} />;

  return (
    <div className={u.uvod}>
      <Ozdoby />
      <Nav />
      <main id="top">
        <section className={u.hero}>
          <AmbientBlobs />
          <div className={u.heroRad}>
            <div className={u.lavo}>
              <h1 data-fx data-fx-idle><span>Poskladaj si</span><span className={u.fialova}>vlastný web.</span></h1>
              <p>Vyber koncept, prepíš texty, pretiahni fotky. Bez programovania a bez registrácie. Keď bude podľa teba, nahodíme ho.</p>
              <hr />
              <div className={u.akcie}>
                <MagnetickeTlacidlo href="#koncept" label="Vybrať koncept" />
                <Link href="/stavitel/navod" className={u.textovy}>Ako na to</Link>
              </div>
              {rozrobene !== null && <div className={u.rozrobene}><span><i className="fig-dioda" aria-hidden />Rozrobený web <b>{rozrobene}</b></span><button type="button" className="fig-cta" onClick={naPokracuj}>Pokračovať →</button></div>}
            </div>
            <Vitrina naVyber={vyberKoncept} />
          </div>
        </section>

        <section id="koncept" className="fig-section"><div className="fig-inner">
          <Reveal className="fig-head"><div><div className="fig-label">[ FIG.01 — koncept ]</div><h2 className="fig-title" data-fx>Vyber si smer<span className="fig-caret" aria-hidden /></h2></div>
            <p className="fig-sub">Štrnásť hotových webov. Každý si potom zmeníš do posledného slova, farby aj písma.</p></Reveal>
          <div className={u.koncepty}>
            {KONCEPTY_HLAVNE.map((k, i) => {
              const on = z.tema === k.id;
              return (
                <button key={k.id} type="button" className={`fig-tile ${u.koncept}`} aria-pressed={on} style={{ "--c": FARBY[i % 4] } as React.CSSProperties} onClick={() => (on ? kNemu("firma") : vyberKoncept(k.id))}>
                  <span className="fig-tileHead"><span>{String(i + 1).padStart(2, "0")} <span className="fig-sep">/</span> {tema(k.id).nazov}</span>{on && <span className="fig-stav"><i className="fig-dioda" aria-hidden />Vybrané</span>}</span>
                  <Image src={`/stavitel/koncepty/${k.id}.webp`} alt="" width={1200} height={733} sizes="(max-width:620px) 100vw, (max-width:1100px) 50vw, 25vw" />
                  <b>{k.nazov}</b>
                  <span className="fig-track" aria-hidden><span className={u.napln} /></span>
                </button>);
            })}
            <button type="button" className={`fig-tile ${u.koncept} ${u.bezKonceptu}`} aria-pressed={!vybrany} style={{ "--c": "#0E0E11" } as React.CSSProperties} onClick={() => { zmen({ tema: "" }); kNemu("firma"); }}>
              <span className="fig-tileHead"><span>15 <span className="fig-sep">/</span> Bez konceptu</span></span>
              <b>Začať podľa odboru</b><span>Vyberieš si odbor a štýl, zvyšok poskladáme za teba.</span>
              <span className="fig-track" aria-hidden><span className={u.napln} /></span>
            </button>
          </div>
        </div></section>

        <section id="firma" className="fig-section"><AmbientBlobs soft /><div className="fig-inner">
          <Reveal className="fig-head"><div><div className="fig-label">[ FIG.02 — tvoja firma ]</div><h2 className="fig-title" data-fx>Pár údajov <span className={u.fialova}>a je tvoj</span></h2></div>
            <p className="fig-sub">Píš a hneď sleduj, ako sa web mení. Všetko sa dá doplniť aj neskôr.</p></Reveal>
          <div className={u.dvojica}>
            <div className={`fig-tile ${u.okno}`}>
              <div className="fig-tileHead"><span>Náhľad <span className="fig-sep">/</span> {vybrany ? tema(z.tema).nazov : odbor(z.odbor).nazov}</span><span className="fig-stav"><i className="fig-dioda" aria-hidden />Živý</span></div>
              <Nahlad stav={stav} zariadenie="pocitac" nehybny />
            </div>
            <form className={u.formular} onSubmit={(e) => { e.preventDefault(); setIde(true); void vlozVzoroveFotky(stav).then(naHotovo); }}>
              <div className={u.polia}>
                <label>Názov firmy<input value={z.nazov} maxLength={80} autoComplete="organization" placeholder="Kvety Lipa" onChange={(e) => zmen({ nazov: e.target.value })} /></label>
                <label>Mesto<input value={z.mesto} maxLength={80} autoComplete="address-level2" placeholder="Prievidza" onChange={(e) => zmen({ mesto: e.target.value })} /></label>
                <label>Telefón<input value={z.telefon} maxLength={40} type="tel" autoComplete="tel" placeholder="+421 900 000 000" onChange={(e) => zmen({ telefon: e.target.value })} /></label>
                <label>E-mail<input value={z.email} maxLength={120} type="email" autoComplete="email" placeholder="ahoj@firma.sk" onChange={(e) => zmen({ email: e.target.value })} /></label>
              </div>
              <fieldset><legend>Čomu sa venuješ?</legend>
                <div className={u.stitky}>{ODBORY.map((o) => <button key={o.id} type="button" aria-pressed={o.id === z.odbor} onClick={() => zmen({ odbor: o.id, ciel: o.ciel, tema: vybrany ? z.tema : "" })}>{o.nazov}</button>)}</div>
                {vybrany && vybrany.odbor !== z.odbor && <small>Ostane vzhľad {tema(z.tema).nazov}, texty budú pre odbor {odbor(z.odbor).nazov}.</small>}
              </fieldset>
              <fieldset><legend>Čo má zákazník na webe urobiť?</legend>
                <div className={u.ciele}>{CIELE.map(([k, n, p]) => <button key={k} type="button" aria-pressed={k === z.ciel} onClick={() => zmen({ ciel: k })}><b>{n}</b><span>{p}</span></button>)}</div>
              </fieldset>
              {!vybrany && <fieldset><legend>Ktorý štýl ti sedí?</legend>
                <div className={`${s.temy} ${u.temy}`}>{TEMY.map((t) => <VzorTemy key={t.id} id={t.id} zapnuta={t.id === vybranaTema} klik={() => zmen({ tema: t.id })} />)}</div>
              </fieldset>}
              <div className={u.spodok}>
                <button type="submit" className={u.odoslat} disabled={ide} data-cursor="cta">{ide ? "Otváram…" : <>Upraviť web v editore<i aria-hidden>→</i></>}</button>
                <label className={u.subor}>Nahrať uložený projekt<input type="file" accept=".json,application/json" className={s.skryte} onChange={(e) => { const f = e.target.files?.[0]; if (f) naSubor(f); e.target.value = ""; }} /></label>
              </div>
            </form>
          </div>
        </div></section>

        <AkoPokracuje cennik={cennik} />
      </main>
      <Footer />
    </div>
  );
}

export function VzorTemy({ id, zapnuta, klik }: { id: string; zapnuta: boolean; klik: () => void }) {
  const t = tema(id);
  const p = pismo(t.styl.pismoNadpis);
  return (
    <button type="button" className={s.tema} aria-pressed={zapnuta} onClick={klik} title={t.popis}>
      <span className={s.vzor} style={{ background: t.styl.pozadie, color: t.styl.text, fontFamily: p.rodina, fontWeight: p.vaha, borderRadius: Math.min(12, t.styl.zaoblenie) }}>Aa<i style={{ background: t.styl.akcent, borderRadius: t.styl.tlacidlo === "hranate" ? 0 : 9 }} /></span>
      <b>{t.nazov}</b><span>{t.popis}</span>
    </button>
  );
}
