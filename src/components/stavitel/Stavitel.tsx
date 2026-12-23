"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/dnabs-logo-long.svg";
import type { Cennik } from "@/lib/stavitel/platby";
import type { Stav } from "@/lib/stavitel/typy";
import { normalizuj } from "@/lib/stavitel/normalizuj";
import { nastav } from "@/lib/stavitel/cesta";
import { noveId, SCHEMA } from "@/lib/stavitel/schema";
import { skontroluj } from "@/lib/stavitel/kontrola";
import { vsetkyPismaUrl } from "@/lib/stavitel/vykresli";
import { nacitajRozrobene, stiahni, ulozRozrobene, zmensi, type Rozrobene } from "@/lib/stavitel/lokalne";
import Nahlad, { type SpravaNahladu, type Zariadenie } from "./Nahlad";
import { PanelFirma, PanelKontrola, PanelSekcia, PanelSekcie, PanelStyl, PanelWeb, type Uprav } from "./Panely";
import Kroky from "./Kroky";
import Sprievodca from "./Sprievodca";
import { DialogObjednavka, DialogStiahnut, DialogZdielat } from "./Dialogy";
import { Tl } from "./Prvky";
import s from "./Stavitel.module.css";

const KARTY = [
  ["sekcie", "Sekcie", "M4 4h16v5H4zM4 13h16v7H4z"], ["styl", "Štýl", "M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"], ["firma", "Firma", "M4 9l1.500-5h13L20 9M5 9v11h14V9M4 9h16M10 20v-6h4v6"],
  ["web", "Web", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"], ["kontrola", "Kontrola", "M4 12.500l5 5L20 6.500"],
] as const;
type Karta = (typeof KARTY)[number][0];
type Historia = { minule: Stav[]; teraz: Stav; dalsie: Stav[]; kluc: string; cas: number };

export default function Stavitel({ lokalne, cennik }: { lokalne: boolean; cennik: Cennik | null }) {
  const [h, setH] = useState<Historia | null>(null);
  const [rozrobene, setRozrobene] = useState<Rozrobene | null>(null);
  const [odkaz, setOdkaz] = useState<Rozrobene["odkaz"]>(null);
  const [karta, setKarta] = useState<Karta>("sekcie");
  const [vybrana, setVybrana] = useState("");
  const [posun, setPosun] = useState(0);
  const [pridatZa, setPridatZa] = useState("");
  const [klikol, setKlikol] = useState(false);
  const [zariadenie, setZariadenie] = useState<Zariadenie>("pocitac");
  const [dialog, setDialog] = useState<"" | "zdielat" | "stiahnut" | "objednat">("");
  const [oznam, setOznam] = useState("");
  const pise = useRef(false);
  const cakaFoto = useRef("");
  const vstupFoto = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const stav = h?.teraz ?? null;

  const otvor = useCallback((x: Stav, o: Rozrobene["odkaz"] = null) => {
    setH({ minule: [], teraz: x, dalsie: [], kluc: "", cas: 0 }); setOdkaz(o); setVybrana(""); setZariadenie(window.innerWidth < 900 ? "mobil" : "pocitac"); setKarta("sekcie");
  }, []);

  /* Pri štarte: kópia zdieľaného návrhu z adresy, inak ponuka pokračovať. */
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("navrh");
    void (async () => {
      const r = (await nacitajRozrobene()) as Rozrobene | null;
      const st = normalizuj(r?.stav);
      if (st) setRozrobene({ stav: st, odkaz: r?.odkaz ?? null });
      if (!id) return;
      try {
        const o = await fetch(`/api/stavitel/navrhy?id=${encodeURIComponent(id)}`);
        const x = o.ok && normalizuj(((await o.json()) as { stav: unknown }).stav);
        if (x) otvor(x); else setOznam("Tento návrh sa nenašiel.");
      } catch { setOznam("Návrh sa nepodarilo načítať."); }
      window.history.replaceState(null, "", window.location.pathname);
    })();
  }, [otvor]);

  /* Priebežné ukladanie do prehliadača. */
  useEffect(() => {
    if (!stav) return;
    const t = setTimeout(() => { void ulozRozrobene({ stav, odkaz }); }, 500);
    return () => clearTimeout(t);
  }, [stav, odkaz]);

  const uprav: Uprav = useCallback((f, kluc = "") => setH((p) => {
    if (!p) return p;
    const novy = f(p.teraz);
    if (novy === p.teraz) return p;
    const cas = Date.now();
    /* Písanie do jedného poľa je jeden krok späť, nie krok na písmeno. */
    if (kluc && kluc === p.kluc && cas - p.cas < 1500) return { ...p, teraz: novy, dalsie: [], cas };
    return { minule: [...p.minule.slice(-79), p.teraz], teraz: novy, dalsie: [], kluc, cas };
  }), []);
  const spat = useCallback(() => setH((p) => (p?.minule.length ? { minule: p.minule.slice(0, -1), teraz: p.minule[p.minule.length - 1], dalsie: [p.teraz, ...p.dalsie], kluc: "", cas: 0 } : p)), []);
  const znova = useCallback(() => setH((p) => (p?.dalsie.length ? { minule: [...p.minule, p.teraz], teraz: p.dalsie[0], dalsie: p.dalsie.slice(1), kluc: "", cas: 0 } : p)), []);

  /* Fotka pustená mimo web by inak otvorila namiesto editora obrázok. */
  useEffect(() => {
    const f = (e: DragEvent) => { if (e.dataTransfer?.types.includes("Files")) e.preventDefault(); };
    window.addEventListener("dragover", f); window.addEventListener("drop", f);
    return () => { window.removeEventListener("dragover", f); window.removeEventListener("drop", f); };
  }, []);

  const jeStav = Boolean(stav);
  useEffect(() => {
    if (!jeStav) return;
    const f = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || !/^[zy]$/i.test(e.key)) return;
      if ((e.target as Element).closest("dialog")) return;
      e.preventDefault();
      if (e.key.toLowerCase() === "z" && !e.shiftKey) spat(); else znova();
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [jeStav, spat, znova]);

  useEffect(() => { panel.current?.scrollTo(0, 0); }, [karta, vybrana]);
  useEffect(() => { if (!oznam) return; const t = setTimeout(() => setOznam(""), 6000); return () => clearTimeout(t); }, [oznam]);

  const vyber = (id: string, posunut = true) => { setKarta("sekcie"); setVybrana(id); if (posunut) setPosun((n) => n + 1); };
  /** Jedna fotka ide na dané miesto. Viac fotiek naraz zaplní galériu. */
  const vlozFotky = async (subory: File[], cesta: string) => {
    setOznam(subory.length > 1 ? "Upravujem fotky…" : "Upravujem fotku…");
    const c = cesta.split(".");
    const viac = c[1] === "zoznamy";
    const vysledky = await Promise.allSettled((viac ? subory.slice(0, 24) : subory.slice(0, 1)).map((f) => zmensi(f)));
    const hotove = vysledky.flatMap((v) => (v.status === "fulfilled" ? [v.value] : []));
    if (hotove.length) uprav((x) => {
      if (!viac || hotove.length === 1) return nastav(x, cesta, hotove[0]);
      return { ...x, sekcie: x.sekcie.map((q) => {
        if (q.id !== c[0]) return q;
        const sch = SCHEMA[q.typ].zoznamy.find((z) => z.k === c[2]);
        if (!sch) return q;
        const p = [...q.zoznamy[c[2]]];
        hotove.forEach((u, i) => { const k = Number(c[3]) + i; if (k < sch.max) p[k] = { ...(p[k] ?? sch.nova), [c[4]]: u }; });
        return { ...q, zoznamy: { ...q.zoznamy, [c[2]]: p } };
      }) };
    });
    const zle = vysledky.find((v) => v.status === "rejected");
    setOznam(zle && zle.status === "rejected" ? (zle.reason as Error).message : "");
  };
  const sSekciou = (id: string, akcia: string) => {
    if (akcia === "pridat") { setKarta("sekcie"); setVybrana(""); setPridatZa(id); return; }
    uprav((x) => {
      const z = [...x.sekcie], i = z.findIndex((q) => q.id === id);
      if (i < 0) return x;
      if (akcia === "skryt") z[i] = { ...z[i], skryta: !z[i].skryta };
      else if (akcia === "kopia") { if (z.length >= 30) return x; z.splice(i + 1, 0, { ...structuredClone(z[i]), id: noveId() }); }
      else { const k = akcia === "hore" ? i - 1 : i + 1; if (k < 0 || k >= z.length) return x; [z[i], z[k]] = [z[k], z[i]]; }
      return { ...x, sekcie: z };
    });
    if (akcia === "hore" || akcia === "dole") vyber(id);
  };
  const zNahladu = (m: SpravaNahladu) => {
    setKlikol(true);
    if (m.typ === "sekcia" && m.id && m.akcia) sSekciou(m.id, m.akcia);
    if (m.typ === "karta") { setKarta("styl"); setVybrana(""); }
    if (m.typ === "subory" && m.cesta && Array.isArray(m.subory)) void vlozFotky(m.subory.filter((f) => f instanceof File), m.cesta);
    if (m.typ === "bezfotky") setOznam("Táto časť nemá miesto na fotku. Pusti ju na obrázok.");
    if (m.typ === "vyber" && m.id) { setPosun(0); vyber(m.id, false); }
    if (m.typ === "text" && m.cesta) { pise.current = true; uprav((x) => nastav(x, m.cesta!, String(m.hodnota ?? "").slice(0, 4000)), m.cesta); }
    if (m.typ === "dopisane") { pise.current = false; setH((p) => (p ? { ...p, teraz: { ...p.teraz } } : p)); }
    if (m.typ === "obrazok" && m.cesta) { cakaFoto.current = m.cesta; vstupFoto.current?.click(); }
    if (m.typ === "klaves") { if (m.spat) spat(); else znova(); }
  };
  const pozastav = useCallback(() => pise.current, []);

  const zoSuboru = async (f: File) => {
    try {
      const x = f.size < 12_000_000 ? normalizuj(JSON.parse(await f.text())) : null;
      if (x) otvor(x); else setOznam("Toto nie je projekt zo staviteľa.");
    } catch { setOznam("Súbor sa nedá prečítať. Vyber projekt uložený zo staviteľa."); }
  };

  const nalezy = useMemo(() => (stav ? skontroluj(stav) : []), [stav]);
  const chyb = nalezy.filter((n) => n.vaha === "chyba").length;
  const hlaska = oznam && <div className={s.oznam} role="status">{oznam}</div>;
  const pisma = <link rel="stylesheet" href={vsetkyPismaUrl} />;

  if (!stav || !h) return (<>{pisma}<Sprievodca cennik={cennik} naHotovo={(x) => otvor(x)} rozrobene={rozrobene ? rozrobene.stav.firma.nazov : null} naPokracuj={() => rozrobene && otvor(rozrobene.stav, rozrobene.odkaz)} naSubor={zoSuboru} />{hlaska}</>);

  return (
    <div className={s.editor}>
      {pisma}
      <header className={s.lista}>
        <Link href="/" className={s.znacka} aria-label="DNABS, späť na úvod"><Image src={logo} alt="" priority /><span>Staviteľ</span></Link>
        <Tl n="spat" popis="Krok späť (Ctrl Z)" onClick={spat} disabled={!h.minule.length} />
        <Tl n="znova" popis="Krok dopredu (Ctrl Y)" onClick={znova} disabled={!h.dalsie.length} />
        <div className={s.zariadenia} role="group" aria-label="Veľkosť náhľadu">
          {([["pocitac", "Počítač"], ["tablet", "Tablet"], ["mobil", "Mobil"]] as const).map(([z, n]) => <Tl key={z} n={z} popis={n} zapnute={zariadenie === z} onClick={() => setZariadenie(z)} />)}
        </div>
        <Link href="/stavitel/navod" target="_blank" className={s.odkaz}>Návod</Link>
        <button type="button" className={s.vedlajsie} onClick={() => setDialog("zdielat")}>Zdieľať</button>
        <button type="button" className={s.vedlajsie} onClick={() => setDialog("stiahnut")}>Stiahnuť</button>
        <button type="button" className={s.hlavne} onClick={() => setDialog("objednat")}>Chcem tento web</button>
      </header>

      <nav className={s.karty} aria-label="Časti editora">
        {KARTY.map(([k, n, d]) => <button key={k} type="button" aria-current={karta === k ? "page" : undefined} onClick={() => { setKarta(k); setVybrana(""); }}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>{n}{k === "kontrola" && chyb > 0 && <span className={s.pocet}>{chyb}</span>}</button>)}
      </nav>

      <div className={s.panel} ref={panel}>
        {karta === "sekcie" && (stav.sekcie.some((x) => x.id === vybrana) ? <PanelSekcia key={vybrana} stav={stav} uprav={uprav} id={vybrana} spat={() => setVybrana("")} /> : <>
          <Kroky stav={stav} nalezy={nalezy} chod={(k, id) => { if (id) vyber(id); else setKarta(k); }} foto={(cesta) => { cakaFoto.current = cesta; vstupFoto.current?.click(); }} objednaj={() => setDialog("objednat")} />
          <PanelSekcie key={pridatZa} stav={stav} uprav={uprav} vyber={(id) => { setPridatZa(""); vyber(id); }} za={pridatZa} />
        </>)}
        {karta === "styl" && <PanelStyl stav={stav} uprav={uprav} />}
        {karta === "firma" && <PanelFirma stav={stav} uprav={uprav} />}
        {karta === "web" && <PanelWeb stav={stav} uprav={uprav} naSubor={zoSuboru} naNovy={() => { setRozrobene({ stav, odkaz }); setH(null); }}
          naProjekt={() => stiahni(new Blob([JSON.stringify(stav)], { type: "application/json" }), "moj-web.dnabs.json")} />}
        {karta === "kontrola" && <PanelKontrola nalezy={nalezy} chod={(n) => (n.sekcia ? vyber(n.sekcia) : n.karta && setKarta(n.karta))} />}
      </div>

      <Nahlad stav={stav} vybrana={vybrana} posun={posun} zariadenie={zariadenie} naSpravu={zNahladu} pozastav={pozastav} />
      {!klikol && <p className={s.napoveda}>Klikni na hocičo na webe a zmeň to</p>}

      <input ref={vstupFoto} type="file" accept="image/*" multiple hidden onChange={(e) => {
        const f = [...(e.target.files ?? [])], c = cakaFoto.current; e.target.value = "";
        if (f.length) void vlozFotky(f, c);
      }} />
      {dialog === "zdielat" && <DialogZdielat stav={stav} odkaz={odkaz} naOdkaz={setOdkaz} zavri={() => setDialog("")} />}
      {dialog === "stiahnut" && <DialogStiahnut stav={stav} chyb={chyb} lokalne={lokalne} zavri={() => setDialog("")} naKontrolu={() => { setDialog(""); setKarta("kontrola"); }} />}
      {dialog === "objednat" && <DialogObjednavka cennik={cennik} chyb={chyb} naKontrolu={() => { setDialog(""); setKarta("kontrola"); }} stav={stav} odkaz={odkaz} naOdkaz={setOdkaz} zavri={() => setDialog("")} />}
      {hlaska}
    </div>
  );
}
