"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ODBORY, odbor, type Ciel } from "@/lib/stavitel/odbory";
import { KONCEPTY, koncept, vlozVzoroveFotky, zostav } from "@/lib/stavitel/koncepty";
import { TEMY, pismo, tema } from "@/lib/stavitel/temy";
import type { Stav } from "@/lib/stavitel/typy";
import logo from "@/assets/dnabs-logo-long.svg";
import Nahlad from "./Nahlad";
import s from "./Stavitel.module.css";

const CIELE: [Ciel, string, string][] = [
  ["cena", "Vypočítať cenu", "Zákazník si cenu spočíta sám a pošle dopyt."],
  ["termin", "Objednať termín", "Zákazník si vyberie deň a hodinu."],
  ["dopyt", "Predstaviť sa a získať dopyt", "Fotky, služby a kontaktný formulár."],
];

/** Štyri otázky, z ktorých vznikne celý web. Náhľad sa mení hneď. */
export default function Sprievodca({ naHotovo, rozrobene, naPokracuj, naSubor }: { naHotovo: (s: Stav) => void; rozrobene: string | null; naPokracuj: () => void; naSubor: (f: File) => void }) {
  const [z, setZ] = useState({ odbor: "upratovanie", nazov: "", mesto: "", telefon: "", email: "", ciel: "cena" as Ciel, tema: "" });
  const stav = useMemo(() => zostav({ ...z, tema: z.tema || undefined }), [z]);
  const zmen = (k: Partial<typeof z>) => setZ((p) => ({ ...p, ...k }));
  const [ide, setIde] = useState(false);
  const vybranyKoncept = koncept(z.tema);
  const vybranaTema = z.tema || odbor(z.odbor).tema;

  return (
    <div className={s.sprievodca}>
      <main className={s.otazky} id="top">
        <div className={s.hornyRad}>
          <Link href="/" aria-label="DNABS, späť na úvod"><Image src={logo} alt="DNABS" width={118} priority /></Link>
          <Link href="/stavitel/navod" className={s.odkaz}>Návod</Link>
        </div>
        <h1>Postav si web presne podľa seba</h1>
        <p className={s.uvod}>Vyber si koncept alebo odpovedz na pár otázok a web je na svete. Potom si zmeníš každé slovo, farbu aj poradie. Skúšanie je zadarmo a bez registrácie.</p>

        {rozrobene !== null && (
          <div className={s.pokracuj}><span>Máš rozrobený web <b>{rozrobene}</b>.</span><button type="button" className={s.hlavne} onClick={naPokracuj}>Pokračovať</button></div>
        )}

        <form onSubmit={(e) => { e.preventDefault(); setIde(true); void vlozVzoroveFotky(stav).then(naHotovo); }}>
          <fieldset><legend>Začni od konceptu</legend>
            <div className={s.koncepty}>{KONCEPTY.map((k) => (
              <button key={k.id} type="button" aria-pressed={z.tema === k.id} onClick={() => zmen(z.tema === k.id ? { tema: "" } : { tema: k.id, odbor: k.odbor, ciel: k.ciel })}>
                <Image src={`/stavitel/koncepty/${k.id}.webp`} alt="" width={480} height={320} sizes="240px" /><b>{k.nazov}</b><span>{tema(k.id).nazov}</span>
              </button>))}</div>
            <small>Nič nemusíš vybrať. Bez konceptu ti web poskladáme podľa odboru a štýlu.</small>
          </fieldset>
          <fieldset><legend>Čomu sa venuješ?</legend>
            <div className={s.stitky}>{ODBORY.map((o) => <button key={o.id} type="button" aria-pressed={o.id === z.odbor} onClick={() => zmen({ odbor: o.id, ciel: o.ciel, tema: vybranyKoncept ? z.tema : "" })}>{o.nazov}</button>)}</div>
          </fieldset>
          <fieldset><legend>Čo má na webe zákazník urobiť?</legend>
            <div className={s.ciele}>{CIELE.map(([k, n, p]) => <button key={k} type="button" aria-pressed={k === z.ciel} onClick={() => zmen({ ciel: k })}><b>{n}</b><span>{p}</span></button>)}</div>
          </fieldset>
          <fieldset><legend>Ako sa volá tvoja firma?</legend>
            <div className={s.dva}>
              <label>Názov<input value={z.nazov} maxLength={80} autoComplete="organization" onChange={(e) => zmen({ nazov: e.target.value })} /></label>
              <label>Mesto<input value={z.mesto} maxLength={80} autoComplete="address-level2" onChange={(e) => zmen({ mesto: e.target.value })} /></label>
              <label>Telefón<input value={z.telefon} maxLength={40} type="tel" autoComplete="tel" onChange={(e) => zmen({ telefon: e.target.value })} /></label>
              <label>E-mail<input value={z.email} maxLength={120} type="email" autoComplete="email" onChange={(e) => zmen({ email: e.target.value })} /></label>
            </div>
            <small>Všetko sa dá doplniť aj neskôr.</small>
          </fieldset>
          {vybranyKoncept && vybranyKoncept.odbor !== z.odbor && <p className={s.uvod}>Použijeme vzhľad konceptu {tema(z.tema).nazov} s textami pre odbor {odbor(z.odbor).nazov}.</p>}
          {!vybranyKoncept && <fieldset><legend>Ktorý štýl ti sedí?</legend>
            <div className={s.temy}>{TEMY.map((t) => <VzorTemy key={t.id} id={t.id} zapnuta={t.id === vybranaTema} klik={() => zmen({ tema: t.id })} />)}</div>
          </fieldset>}
          <div className={s.spodok}>
            <button type="submit" className={s.hlavne} disabled={ide}>Upraviť web v editore</button>
            <label className={s.odkaz}>Nahrať uložený projekt<input type="file" accept=".json,application/json" className={s.skryte} onChange={(e) => { const f = e.target.files?.[0]; if (f) naSubor(f); e.target.value = ""; }} /></label>
          </div>
        </form>
      </main>
      <div className={s.ukazka}><Nahlad stav={stav} zariadenie="pocitac" nehybny /></div>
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
