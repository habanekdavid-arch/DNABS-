"use client";

import { useState } from "react";
import { DNI } from "@/lib/stavitel/preklady";
import { odbor, sekciaPreOdbor } from "@/lib/stavitel/odbory";
import { POZADIA, TYPY_SEKCII, type Polozka, type Pozadie, type Sekcia, type Stav, type Styl, type TypSekcie } from "@/lib/stavitel/typy";
import { SCHEMA, noveId, type Zoznam } from "@/lib/stavitel/schema";
import { kontrast } from "@/lib/stavitel/farby";
import { PALETY, PISMA, TEMY, TEMY_KONCEPTOV } from "@/lib/stavitel/temy";
import type { Nalez } from "@/lib/stavitel/kontrola";
import { Farba, Obrazok, PoleFormulara, Posuvnik, Riadok, Tl, Volby, VyberPisma } from "./Prvky";
import { VzorTemy } from "./Sprievodca";
import s from "./Stavitel.module.css";

/** Úprava stavu. Rovnaký kľúč za sebou = jeden krok späť. */
export type Uprav = (f: (s: Stav) => Stav, kluc?: string) => void;
type P = { stav: Stav; uprav: Uprav };
/** Po zmazaní neotvárame otázku „Naozaj?“, ale ponúkneme „Vrátiť späť“. */
type SoSpat = { poZmazani?: (text: string) => void };

const presun = <T,>(z: T[], od: number, kam: number): T[] => { if (kam < 0 || kam >= z.length) return z; const n = [...z]; n.splice(kam, 0, n.splice(od, 1)[0]); return n; };

export function PanelSekcie({ stav, uprav, vyber, za = "" }: P & { vyber: (id: string) => void; za?: string }) {
  const [pridat, setPridat] = useState(Boolean(za));
  const [tah, setTah] = useState<number | null>(null);
  const sekcie = (f: (z: Sekcia[]) => Sekcia[]) => uprav((x) => ({ ...x, sekcie: f(x.sekcie) }));
  const pridaj = (typ: TypSekcie) => {
    const n = sekciaPreOdbor(typ, odbor(stav.odbor));
    sekcie((z) => { const p = z.findIndex((x) => x.id === za); if (p >= 0 && typ !== "hero") return [...z.slice(0, p + 1), n, ...z.slice(p + 1)]; const k = z.findIndex((x) => x.typ === "kontakt"); const i = typ === "hero" ? 0 : k < 0 ? z.length : k; return [...z.slice(0, i), n, ...z.slice(i)]; });
    setPridat(false); vyber(n.id);
  };
  return (<>
    {za && <h2>Čo sem pridať?</h2>}{za && <div className={s.vyberSekcie}>{TYPY_SEKCII.filter((t) => t !== "hero").map((t) => <button key={t} type="button" onClick={() => pridaj(t)}><b>{SCHEMA[t].nazov}</b><span>{SCHEMA[t].popis}</span></button>)}</div>}
    <h3>Časti webu</h3>
    <ul className={s.zoznam}>
      {stav.sekcie.map((x, i) => (
        <li key={x.id} data-skryta={x.skryta || undefined} data-tah={tah === i || undefined} onDragOver={(e) => { e.preventDefault(); if (tah !== null && tah !== i) { sekcie((z) => presun(z, tah, i)); setTah(i); } }}>
          <span className={s.chytit} draggable onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", x.id); setTah(i); }} onDragEnd={() => setTah(null)} title="Pretiahni"><TlChytit /></span>
          <button type="button" className={s.meno} onClick={() => vyber(x.id)}><b>{SCHEMA[x.typ].nazov}</b><span>{String(x.data.nadpis ?? x.zoznamy.polozky?.[0]?.nazov ?? "").replaceAll("*", "").slice(0, 44)}</span></button>
          <Tl n="hore" popis={`${SCHEMA[x.typ].nazov}: vyššie`} disabled={i === 0} onClick={() => sekcie((z) => presun(z, i, i - 1))} />
          <Tl n="dole" popis={`${SCHEMA[x.typ].nazov}: nižšie`} disabled={i === stav.sekcie.length - 1} onClick={() => sekcie((z) => presun(z, i, i + 1))} />
          <Tl n={x.skryta ? "okoNie" : "oko"} popis={x.skryta ? "Zobraziť sekciu" : "Skryť sekciu"} onClick={() => sekcie((z) => z.map((q) => (q.id === x.id ? { ...q, skryta: !q.skryta } : q)))} />
        </li>
      ))}
    </ul>
    <button type="button" className={s.vedlajsie} aria-expanded={pridat} onClick={() => setPridat(!pridat)} disabled={stav.sekcie.length >= 30}>Pridať sekciu</button>
    {pridat && !za && <div className={s.vyberSekcie}>{TYPY_SEKCII.map((t) => <button key={t} type="button" onClick={() => pridaj(t)}><b>{SCHEMA[t].nazov}</b><span>{SCHEMA[t].popis}</span></button>)}</div>}
  </>);
}
const TlChytit = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden>{[6, 12, 18].flatMap((y) => [9, 15].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.6" />))}</svg>;

const POZ: Record<Pozadie, string> = { zaklad: "Základné", plocha: "Jemné", akcent: "Farebné", tmave: "Tmavé" };

export function PanelSekcia({ stav, uprav, id, spat, poZmazani }: P & SoSpat & { id: string; spat: () => void }) {
  const x = stav.sekcie.find((q) => q.id === id);
  if (!x) return null;
  const sch = SCHEMA[x.typ];
  const zmen = (f: (q: Sekcia) => Sekcia, kluc?: string) => uprav((st) => ({ ...st, sekcie: st.sekcie.map((q) => (q.id === id ? f(q) : q)) }), kluc);
  return (<>
    <div className={s.detailHlava}>
      <button type="button" className={s.odkaz} onClick={spat}>← Späť</button>
      <span>
        <Tl n="kopia" popis="Zdvojiť sekciu" onClick={() => uprav((st) => { const i = st.sekcie.findIndex((q) => q.id === id); return { ...st, sekcie: [...st.sekcie.slice(0, i + 1), { ...structuredClone(x), id: noveId() }, ...st.sekcie.slice(i + 1)] }; })} />
        <Tl n="kos" popis="Zmazať sekciu" onClick={() => { uprav((st) => ({ ...st, sekcie: st.sekcie.filter((q) => q.id !== id) })); spat(); poZmazani?.(`${sch.nazov}: časť je preč.`); }} />
      </span>
    </div>
    <h2>{sch.nazov}</h2>
    <Volby nazov="Rozloženie" hodnota={x.variant} volby={sch.varianty} zmen={(v) => zmen((q) => ({ ...q, variant: v }))} />
    <Volby nazov="Pozadie" hodnota={x.pozadie} volby={POZADIA.map((p) => [p, POZ[p]] as const)} zmen={(v) => zmen((q) => ({ ...q, pozadie: v }))} />
    {sch.polia.map((p) => <PoleFormulara key={p.k} pole={p} hodnota={x.data[p.k]} zmen={(h) => zmen((q) => ({ ...q, data: { ...q.data, [p.k]: h } }), `${id}.${p.k}`)} />)}
    {sch.zoznamy.map((z) => <ZoznamPoloziek key={z.k} z={z} polozky={x.zoznamy[z.k]} kluc={`${id}.${z.k}`} poZmazani={poZmazani} zmen={(n, k) => zmen((q) => ({ ...q, zoznamy: { ...q.zoznamy, [z.k]: n } }), k)} />)}
  </>);
}

function ZoznamPoloziek({ z, polozky, zmen, kluc, poZmazani }: SoSpat & { z: Zoznam; polozky: Polozka[]; zmen: (n: Polozka[], kluc?: string) => void; kluc: string }) {
  const [otvorena, setOtvorena] = useState<number | null>(null);
  return (
    <div className={s.skupina}><h3>{z.nazov}</h3>
      {polozky.map((p, i) => {
        const nazov = String(p.nazov || p.otazka || p.meno || p.hodnota || p.popis || p.alt || `${i + 1}.`);
        return (
          <div key={i} className={s.polozka}>
            <div><button type="button" className={s.meno} aria-expanded={otvorena === i} onClick={() => setOtvorena(otvorena === i ? null : i)}><b>{nazov}</b>{typeof p.cena === "number" && <span>{String(p.cena).replace(".", ",")}</span>}</button>
              <Tl n="hore" popis={`${nazov}: vyššie`} disabled={i === 0} onClick={() => { zmen(presun(polozky, i, i - 1)); setOtvorena(null); }} />
              <Tl n="kos" popis={`Zmazať: ${nazov}`} onClick={() => { zmen(polozky.filter((_, j) => j !== i)); setOtvorena(null); poZmazani?.(`${nazov}: riadok je preč.`); }} /></div>
            {otvorena === i && <div className={s.vnutroPolozky}>{z.polia.map((f) => <PoleFormulara key={f.k} pole={f} hodnota={p[f.k]} zmen={(h) => zmen(polozky.map((q, j) => (j === i ? { ...q, [f.k]: h } : q)), `${kluc}.${i}.${f.k}`)} />)}</div>}
          </div>);
      })}
      <button type="button" className={s.vedlajsie} disabled={polozky.length >= z.max} onClick={() => { zmen([...polozky, { ...z.nova }]); setOtvorena(polozky.length); }}>Pridať {z.jedna}</button>
    </div>
  );
}

export function PanelStyl({ stav, uprav }: P) {
  const st = stav.styl;
  const zmen = (k: Partial<Styl>, kluc?: string) => uprav((x) => ({ ...x, styl: { ...x.styl, ...k } }), kluc);
  const k = kontrast(st.text, st.pozadie);
  return (<>
    <h2>Štýl</h2>
    <div className={s.temy}>{TEMY.map((t) => <VzorTemy key={t.id} id={t.id} zapnuta={t.id === st.tema} klik={() => zmen({ ...t.styl, animacie: st.animacie })} />)}</div>
    <details className={s.skupina} open={TEMY_KONCEPTOV.some((t) => t.id === st.tema)}><summary>Vzhľad podľa konceptu</summary>
      <p className={s.rada}>Zmení farby, písma a tvary. Texty a sekcie ostanú tvoje.</p>
      <div className={s.temy}>{TEMY_KONCEPTOV.map((t) => <VzorTemy key={t.id} id={t.id} zapnuta={t.id === st.tema} klik={() => zmen({ ...t.styl, animacie: st.animacie })} />)}</div>
    </details>
    <div className={s.skupina}><h3>Farby</h3>
      <div className={s.palety}>{PALETY.map(([n, a, b, c]) => <button key={n} type="button" title={n} aria-label={`Farby ${n}`} aria-pressed={a === st.pozadie && b === st.text && c === st.akcent} onClick={() => zmen({ pozadie: a, text: b, akcent: c, akcent2: c })}><i style={{ background: a }} /><i style={{ background: b }} /><i style={{ background: c }} /></button>)}</div>
      <Farba nazov="Hlavná farba" hodnota={st.akcent} zmen={(h) => zmen({ akcent: h }, "akcent")} />
      <Farba nazov="Druhá farba" hodnota={st.akcent2} zmen={(h) => zmen({ akcent2: h }, "akcent2")} />
      <Farba nazov="Pozadie" hodnota={st.pozadie} zmen={(h) => zmen({ pozadie: h }, "pozadie")} />
      <Farba nazov="Text" hodnota={st.text} zmen={(h) => zmen({ text: h }, "text")} />
      {k < 4.5 && <p className={s.zle} role="status">Text sa na tomto pozadí zle číta. Daj tmavší text alebo svetlejšie pozadie.</p>}
    </div>
    <div className={s.skupina}><h3>Písmo</h3>
      <VyberPisma nazov="Nadpisy" vybrane={st.pismoNadpis} vlastne={st.vlastneNadpis} pisma={PISMA.filter((p) => p.druh !== "text")} zmen={(id) => zmen({ pismoNadpis: id, vlastneNadpis: null })} nahraj={(p) => zmen({ vlastneNadpis: p })} />
      <VyberPisma nazov="Bežný text" vybrane={st.pismoText} vlastne={st.vlastneText} pisma={PISMA.filter((p) => p.druh !== "nadpis")} zmen={(id) => zmen({ pismoText: id, vlastneText: null })} nahraj={(p) => zmen({ vlastneText: p })} />
      <Posuvnik nazov="Veľkosť nadpisov" hodnota={Math.round(st.nadpisy * 100)} min={70} max={150} krok={5} jednotka=" %" zmen={(n) => zmen({ nadpisy: n / 100 }, "nadpisy")} />
      <Volby nazov="Zvýraznené *slovo*" hodnota={st.zvyraznenie} volby={[["farba", "Farbou"], ["kurziva", "Kurzívou"], ["obrys", "Obrysom"], ["ciara", "Čiarou"]]} zmen={(v) => zmen({ zvyraznenie: v })} />
      <Volby nazov="Text nad nadpisom" hodnota={st.znacka} volby={[["ziadna", "Žiadny"], ["text", "Názov"], ["cislo", "Číslo a názov"]]} zmen={(v) => zmen({ znacka: v })} />
      <label className={s.prepinac}><input type="checkbox" checked={st.verzalky} onChange={(e) => zmen({ verzalky: e.target.checked })} /><span>Nadpisy veľkými písmenami</span></label>
    </div>
    <div className={s.skupina}><h3>Tvary</h3>
      <Volby nazov="Tlačidlá" hodnota={st.tlacidlo} volby={[["pilulka", "Pilulka"], ["oble", "Oblé"], ["hranate", "Hranaté"]]} zmen={(v) => zmen({ tlacidlo: v })} />
      <Volby nazov="Karty" hodnota={st.karty} volby={[["plocha", "Plné"], ["ram", "V ráme"], ["linky", "S linkou"]]} zmen={(v) => zmen({ karty: v })} />
      <Volby nazov="Fotky" hodnota={st.obraz} volby={[["rovny", "Rovné"], ["obly", "Oblé"], ["obluk", "Oblúk"]]} zmen={(v) => zmen({ obraz: v })} />
      <Volby nazov="Nadpis sekcie" hodnota={st.hlava} volby={[["nad", "Nad"], ["vedla", "Vedľa"], ["stred", "V strede"]]} zmen={(v) => zmen({ hlava: v })} />
      <Volby nazov="Vzdušnosť" hodnota={st.hustota} volby={[["tesna", "Tesná"], ["bezna", "Bežná"], ["vzdusna", "Vzdušná"]]} zmen={(v) => zmen({ hustota: v })} />
      <Posuvnik nazov="Zaoblenie" hodnota={st.zaoblenie} min={0} max={40} krok={1} jednotka=" px" zmen={(n) => zmen({ zaoblenie: n }, "zaoblenie")} />
      <Volby nazov="Kresba namiesto fotky" hodnota={st.motiv} volby={[["vlny", "Vlny"], ["obluky", "Oblúky"], ["kruhy", "Kruhy"], ["pasy", "Pásy"], ["kvety", "Kvety"], ["strih", "Nožnice"], ["cinka", "Činky"], ["salka", "Káva"], ["kamene", "Wellness"], ["tanier", "Jedlo"], ["izba", "Interiér"], ["karty", "Karty"], ["tricko", "Oblečenie"], ["vrstvy", "Technika"]]} zmen={(v) => zmen({ motiv: v })} />
      <label className={s.prepinac}><input type="checkbox" checked={st.animacie} onChange={(e) => zmen({ animacie: e.target.checked })} /><span>Jemné odkrývanie pri rolovaní</span></label>
    </div>
  </>);
}

export function PanelFirma({ stav, uprav }: P) {
  const f = stav.firma;
  const zmen = (k: string, h: unknown) => uprav((x) => ({ ...x, firma: { ...x.firma, [k]: h } }), `firma.${k}`);
  const pole = (k: "nazov" | "mesto" | "adresa" | "telefon" | "email" | "instagram" | "facebook" | "dopytyUrl", nazov: string, pomoc?: string, typ = "text") => <Riadok nazov={nazov} pomoc={pomoc} id={`f-${k}`}><input id={`f-${k}`} type={typ} value={f[k]} maxLength={300} onChange={(e) => zmen(k, e.target.value)} /></Riadok>;
  return (<>
    <h2>Firma</h2>
    {pole("nazov", "Názov")}
    <Obrazok nazov="Logo" hodnota={f.logo} zmen={(u) => zmen("logo", u)} pomoc="Najlepšie PNG s priehľadným pozadím. Bez loga sa ukáže názov." />
    {pole("telefon", "Telefón", undefined, "tel")}
    {pole("email", "E-mail", "Sem chodia správy z formulára.", "email")}
    {pole("adresa", "Ulica a číslo")}{pole("mesto", "Mesto")}
    <PanelHodiny stav={stav} uprav={uprav} />
    <div className={s.skupina}><h3>Siete a formulár</h3>
      {pole("instagram", "Instagram", "Celá adresa s https://", "url")}{pole("facebook", "Facebook", undefined, "url")}
      {pole("dopytyUrl", "Adresa na príjem správ", "Nepovinné. Napr. z Formspree. Bez nej sa návštevníkovi otvorí e-mail s hotovou správou.", "url")}
    </div>
  </>);
}

/** Otváracie hodiny. Najčastejší prípad je jedno ťuknutie, zvyšok je
 *  pod „Iné hodiny“ — kto má otvorené aj v sobotu, nájde si to tam. */
export const BEZNE_HODINY = ["8:00-16:00", "8:00-16:00", "8:00-16:00", "8:00-16:00", "8:00-16:00", "", ""];
/** S čím web vznikol. Kým to človek nezmenil, nemá čo otvárať deň po dni. */
const VZOROVE_HODINY = ["8:00-17:00", "8:00-17:00", "8:00-17:00", "8:00-17:00", "8:00-17:00", "", ""];

export function PanelHodiny({ stav, uprav }: P) {
  const f = stav.firma;
  const zmen = (h: string[]) => uprav((x) => ({ ...x, firma: { ...x.firma, hodiny: h } }), "firma.hodiny");
  const den = (i: number, h: string) => zmen(f.hodiny.map((x, j) => (j === i ? h : x)));
  const sedi = (vzor: string[]) => vzor.every((h, i) => (f.hodiny[i] ?? "") === h);
  const bezne = sedi(BEZNE_HODINY);
  return (
    <div className={s.skupina}><h3>Otváracie hodiny</h3>
      <button type="button" className={s.vedlajsie} onClick={() => zmen([...BEZNE_HODINY])}>Po až Pi 8:00 – 16:00{bezne ? " ✓" : ""}</button>
      <details className={s.skupina} open={!bezne && !sedi(VZOROVE_HODINY) && f.hodiny.some(Boolean)}><summary>Iné hodiny</summary>
        {DNI.sk.map((d, i) => { const [od, az] = (f.hodiny[i] || "8:00-17:00").split("-").map((t) => t.padStart(5, "0")); const on = Boolean(f.hodiny[i]); const cas = (t: string) => t.replace(/^0(\d)/, "$1"); return (
          <div key={d} className={s.den}><label><input type="checkbox" checked={on} onChange={(e) => den(i, e.target.checked ? "8:00-17:00" : "")} />{d}</label>
            {on ? <span><input type="time" aria-label={`${d} od`} value={od} onChange={(e) => e.target.value && den(i, `${cas(e.target.value)}-${cas(az)}`)} /><input type="time" aria-label={`${d} do`} value={az} onChange={(e) => e.target.value && den(i, `${cas(od)}-${cas(e.target.value)}`)} /></span> : <span>zatvorené</span>}</div>); })}
      </details>
    </div>
  );
}

export function PanelWeb({ stav, uprav, naProjekt, naSubor, naNovy }: P & { naProjekt: () => void; naSubor: (f: File) => void; naNovy: () => void }) {
  const seo = (k: string, h: string) => uprav((x) => ({ ...x, seo: { ...x.seo, [k]: h } }), `seo.${k}`);
  return (<>
    <h2>Web</h2>
    <Volby nazov="Jazyk pevných nápisov" hodnota={stav.jazyk} volby={[["sk", "Slovensky"], ["cs", "Česky"], ["en", "Anglicky"], ["de", "Nemecky"]]} zmen={(v) => uprav((x) => ({ ...x, jazyk: v }))} />
    <p className={s.rada}>Zmení menu, polia formulára a dni. Tvoje texty ostanú, ako si ich napísal.</p>
    <div className={s.skupina}><h3>Hlavička</h3>
      <Riadok nazov="Tlačidlo" id="h-t" pomoc="Nechaj prázdne a nezobrazí sa."><input id="h-t" value={stav.hlavicka.tlacidlo} maxLength={40} onChange={(e) => uprav((x) => ({ ...x, hlavicka: { ...x.hlavicka, tlacidlo: e.target.value } }), "h-t")} /></Riadok>
      <Riadok nazov="Kam vedie" id="h-c"><select id="h-c" value={stav.hlavicka.ciel} onChange={(e) => uprav((x) => ({ ...x, hlavicka: { ...x.hlavicka, ciel: e.target.value as TypSekcie } }))}>{TYPY_SEKCII.map((t) => <option key={t} value={t}>{SCHEMA[t].nazov}</option>)}</select></Riadok>
      <label className={s.prepinac}><input type="checkbox" checked={stav.hlavicka.menu} onChange={(e) => uprav((x) => ({ ...x, hlavicka: { ...x.hlavicka, menu: e.target.checked } }))} /><span>Zobraziť menu</span></label>
    </div>
    <div className={s.skupina}><h3>Google</h3>
      <div className={s.google}><span>{(stav.seo.adresa || "https://tvojweb.sk").replace(/^https?:\/\//, "")}</span><b>{stav.seo.titulok || stav.firma.nazov}</b><p>{stav.seo.popis.slice(0, 160) || "Tu bude popis webu."}</p></div>
      <Riadok nazov={`Titulok (${stav.seo.titulok.length} z 60)`} id="g-t"><input id="g-t" value={stav.seo.titulok} maxLength={120} onChange={(e) => seo("titulok", e.target.value)} /></Riadok>
      <Riadok nazov={`Popis (${stav.seo.popis.length} zo 160)`} id="g-p"><textarea id="g-p" rows={3} value={stav.seo.popis} maxLength={320} onChange={(e) => seo("popis", e.target.value)} /></Riadok>
      <Riadok nazov="Adresa webu" id="g-a" pomoc="Doplň, keď budeš mať doménu."><input id="g-a" type="url" placeholder="https://" value={stav.seo.adresa} maxLength={200} onChange={(e) => seo("adresa", e.target.value)} /></Riadok>
    </div>
    <details className={s.skupina}><summary>Vlastné CSS</summary><Riadok nazov="Pre skúsených. Použije sa ako posledné." id="css"><textarea id="css" rows={7} spellCheck={false} className={s.kod} value={stav.vlastneCss} maxLength={8000} onChange={(e) => uprav((x) => ({ ...x, vlastneCss: e.target.value }), "css")} /></Riadok></details>
    <div className={s.skupina}><h3>Projekt</h3>
      <button type="button" className={s.vedlajsie} onClick={naProjekt}>Uložiť projekt do počítača</button>
      <label className={s.vedlajsie}>Nahrať projekt<input type="file" accept=".json,application/json" className={s.skryte} onChange={(e) => { const f = e.target.files?.[0]; if (f) naSubor(f); e.target.value = ""; }} /></label>
      <button type="button" className={s.vedlajsie} onClick={naNovy}>Začať nový web</button>
    </div>
  </>);
}

export function PanelKontrola({ nalezy, chod }: { nalezy: Nalez[]; chod: (n: Nalez) => void }) {
  return (<>
    <h2>Kontrola</h2>
    {nalezy.length === 0 ? <p className={s.rada}>Všetko sedí. Web môžeš zverejniť.</p> : <p className={s.rada}>Toto oprav skôr, než web ukážeš zákazníkom.</p>}
    <ul className={s.nalezy}>{nalezy.map((n, i) => <li key={i} data-vaha={n.vaha}><button type="button" onClick={() => chod(n)} disabled={!n.sekcia && !n.karta}><b>{n.vaha === "chyba" ? "Opraviť" : "Odporúčanie"}</b><span>{n.text}</span></button></li>)}</ul>
  </>);
}
