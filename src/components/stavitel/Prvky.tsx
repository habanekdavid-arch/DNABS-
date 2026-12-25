"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import type { Hodnota, VlastnePismo } from "@/lib/stavitel/typy";
import type { Pole as PoleSchemy } from "@/lib/stavitel/schema";
import { IKONY } from "@/lib/stavitel/ikony";
import type { Pismo } from "@/lib/stavitel/temy";
import { nacitajPismo, zmensi } from "@/lib/stavitel/lokalne";
import s from "./Stavitel.module.css";

const CESTY = {
  hore: "M6 14l6-6 6 6", dole: "M6 10l6 6 6-6", kos: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13", kopia: "M9 9h11v11H9zM5 15H4V4h11v1", oko: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  okoNie: "M4 4l16 16M9 5.5A10 10 0 0 1 12 5c6 0 10 7 10 7a18 18 0 0 1-3 3.5M6 7a18 18 0 0 0-4 5s4 7 10 7a10 10 0 0 0 4-1", plus: "M12 5v14M5 12h14", spat: "M9 7L4 12l5 5M4 12h10a6 6 0 0 1 6 6", znova: "M15 7l5 5-5 5M20 12H10a6 6 0 0 0-6 6",
  pocitac: "M3 5h18v11H3zM9 20h6M12 16v4", tablet: "M6 3h12v18H6zM11 18h2", mobil: "M8 3h8v18H8zM11 18h2", lavo: "M15 6l-6 6 6 6", krizik: "M6 6l12 12M18 6L6 18", chytit: "M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01",
} as const;
export type MenoIkony = keyof typeof CESTY;
export const Ik = ({ n }: { n: MenoIkony }) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth={n === "chytit" ? 2.6 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={CESTY[n]} /></svg>;

export function Tl({ n, popis, onClick, disabled, zapnute }: { n: MenoIkony; popis: string; onClick: () => void; disabled?: boolean; zapnute?: boolean }) {
  return <button type="button" className={s.ik} aria-label={popis} title={popis} onClick={onClick} disabled={disabled} aria-pressed={zapnute}><Ik n={n} /></button>;
}

export function Riadok({ nazov, pomoc, children, id }: { nazov: string; pomoc?: string; children: ReactNode; id?: string }) {
  return <div className={s.pole}><label htmlFor={id}>{nazov}</label>{children}{pomoc && <small>{pomoc}</small>}</div>;
}

export function Volby<T extends string>({ nazov, hodnota, volby, zmen }: { nazov: string; hodnota: T; volby: readonly (readonly [T, string])[]; zmen: (v: T) => void }) {
  return <fieldset className={s.pole}><legend>{nazov}</legend><div className={s.segment}>{volby.map(([v, n]) => <button key={v} type="button" aria-pressed={v === hodnota} onClick={() => zmen(v)}>{n}</button>)}</div></fieldset>;
}

export function Posuvnik({ nazov, hodnota, min, max, krok, zmen, jednotka = "" }: { nazov: string; hodnota: number; min: number; max: number; krok: number; zmen: (n: number) => void; jednotka?: string }) {
  const id = useId();
  return <Riadok nazov={`${nazov}: ${Math.round(hodnota * 100) / 100}${jednotka}`} id={id}><input id={id} type="range" min={min} max={max} step={krok} value={hodnota} onChange={(e) => zmen(Number(e.target.value))} /></Riadok>;
}

export function Farba({ nazov, hodnota, zmen }: { nazov: string; hodnota: string; zmen: (h: string) => void }) {
  const id = useId();
  const [text, setText] = useState<string | null>(null);
  return (
    <div className={s.farba}>
      <input id={id} type="color" value={hodnota} onChange={(e) => { setText(null); zmen(e.target.value); }} />
      <label htmlFor={id}>{nazov}</label>
      <input aria-label={`${nazov}, kód farby`} value={text ?? hodnota} maxLength={7} onBlur={() => setText(null)}
        onChange={(e) => { const v = e.target.value; setText(v); const h = v.startsWith("#") ? v : `#${v}`; if (/^#[0-9a-f]{6}$/i.test(h)) zmen(h.toLowerCase()); }} />
    </div>
  );
}

export function Obrazok({ nazov, hodnota, zmen, pomoc }: { nazov: string; hodnota: string; zmen: (u: string) => void; pomoc?: string }) {
  const vstup = useRef<HTMLInputElement>(null);
  const [stav, setStav] = useState("");
  const nahraj = async (f?: File | null) => {
    if (!f) return;
    setStav("Upravujem fotku…");
    try { zmen(await zmensi(f)); setStav(""); } catch (e) { setStav((e as Error).message); }
  };
  return (
    <Riadok nazov={nazov} pomoc={stav || pomoc}>
      <div className={s.obrazok} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void nahraj(e.dataTransfer.files[0]); }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {hodnota ? <img src={hodnota} alt="" /> : null}
        <button type="button" onClick={() => vstup.current?.click()}>{hodnota ? "Vymeniť" : "Vybrať alebo pretiahnuť fotku"}</button>
        {hodnota && <button type="button" onClick={() => zmen("")}>Odstrániť</button>}
        <input ref={vstup} type="file" accept="image/*" hidden onChange={(e) => { void nahraj(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
    </Riadok>
  );
}

/** Výber písma očami: každé je napísané samo sebou. */
export function VyberPisma({ nazov, vybrane, vlastne, pisma, zmen, nahraj }: { nazov: string; vybrane: string; vlastne: VlastnePismo | null; pisma: Pismo[]; zmen: (id: string) => void; nahraj: (p: VlastnePismo) => void }) {
  const vstup = useRef<HTMLInputElement>(null);
  const [chyba, setChyba] = useState("");
  return (
    <fieldset className={s.pole}><legend>{nazov}</legend>
      <div className={s.pisma}>
        {vlastne && <button type="button" aria-pressed="true"><span>{vlastne.nazov}</span></button>}
        {pisma.map((p) => <button key={p.id} type="button" aria-pressed={!vlastne && p.id === vybrane} style={{ fontFamily: p.rodina, fontWeight: p.vaha }} onClick={() => zmen(p.id)}><span>{p.nazov}</span></button>)}
      </div>
      <button type="button" className={s.vedlajsie} onClick={() => vstup.current?.click()}>Nahrať vlastné písmo</button>
      <input ref={vstup} type="file" accept=".woff2,.woff,.ttf,.otf" aria-label={`${nazov}: vlastné písmo`} hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) nacitajPismo(f).then((p) => { setChyba(""); nahraj(p); }, (x: Error) => setChyba(x.message)); }} />
      <small role={chyba ? "alert" : undefined}>{chyba || "Nahraj len písmo, ktoré smieš použiť na webe."}</small>
    </fieldset>
  );
}

/** Číslo, ktoré sa dá pri písaní aj vymazať — nula neskočí späť pod prstami. */
function Cislo({ id, hodnota, min, max, zmen }: { id: string; hodnota: number; min?: number; max?: number; zmen: (n: number) => void }) {
  const [text, setText] = useState<string | null>(null);
  return <input id={id} inputMode="decimal" value={text ?? String(hodnota).replace(".", ",")} onBlur={() => setText(null)}
    onChange={(e) => { const v = e.target.value; setText(v); const n = Number(v.replace(",", ".")); if (v.trim() && Number.isFinite(n)) zmen(Math.min(max ?? 1e6, Math.max(min ?? 0, n))); }} />;
}

/** Jedno pole formulára podľa schémy sekcie. */
export function PoleFormulara({ pole, hodnota, zmen }: { pole: PoleSchemy; hodnota: Hodnota; zmen: (h: Hodnota) => void }) {
  const id = useId();
  if (pole.typ === "obrazok") return <Obrazok nazov={pole.nazov} hodnota={String(hodnota)} zmen={zmen} pomoc={pole.pomoc} />;
  if (pole.typ === "prepinac") return <label className={s.prepinac}><input type="checkbox" checked={Boolean(hodnota)} onChange={(e) => zmen(e.target.checked)} /><span>{pole.nazov}</span></label>;
  if (pole.typ === "ikona") return (
    <Riadok nazov={pole.nazov}><div className={s.ikony}>
      <button type="button" aria-pressed={!hodnota} title="Bez ikony" aria-label="Bez ikony" onClick={() => zmen("")}><Ik n="krizik" /></button>
      {Object.entries(IKONY).map(([k, [n, d]]) => <button key={k} type="button" aria-pressed={hodnota === k} title={n} aria-label={n} onClick={() => zmen(k)}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg></button>)}
    </div></Riadok>);
  return (
    <Riadok nazov={pole.nazov} pomoc={pole.pomoc} id={id}>
      {pole.typ === "dlhy" ? <textarea id={id} rows={3} value={String(hodnota)} onChange={(e) => zmen(e.target.value)} />
        : pole.typ === "volba" ? <select id={id} value={String(hodnota)} onChange={(e) => zmen(e.target.value)}>{pole.volby!.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>
        : pole.typ === "cislo" ? <Cislo id={id} hodnota={Number(hodnota)} min={pole.min} max={pole.max} zmen={zmen} />
        : <input id={id} value={String(hodnota)} onChange={(e) => zmen(e.target.value)} />}
    </Riadok>
  );
}

/* ── Kontrola telefónu a e-mailu ─────────────────────────────────────
   Hlásime ľudsky a hneď pri písaní, nie až pri odoslaní. Prázdne pole
   nie je chyba — vypĺňať sa nemusí nič, dopĺňa sa to aj neskôr. */

/** Vráti ľudskú vetu, čo je s číslom zle. Prázdny reťazec = je v poriadku. */
export function chybaTelefonu(t: string): string {
  const v = t.trim();
  if (!v) return "";
  if (/[a-záäčďéíĺľňóôŕšťúýž]/i.test(v)) return "V telefónnom čísle sú písmená. Nechaj v ňom len číslice.";
  const cislice = v.replace(/\D/g, "");
  if (cislice.length < 9) return "Toto číslo je prikrátke. Napíš ho celé, napríklad +421 900 123 456.";
  if (cislice.length > 15) return "Toto číslo je pridlhé. Skontroluj ho, prosím.";
  return "";
}

/** Vráti ľudskú vetu, čo je s e-mailom zle. Prázdny reťazec = je v poriadku. */
export function chybaEmailu(e: string): string {
  const v = e.trim();
  if (!v) return "";
  if (!v.includes("@")) return "V e-maile chýba zavináč. Napríklad ahoj@firma.sk.";
  if (/\s/.test(v)) return "V e-maile je medzera. Vymaž ju, prosím.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "E-mail nemá správny tvar. Napríklad ahoj@firma.sk.";
  return "";
}
