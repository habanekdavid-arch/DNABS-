"use client";

import { useEffect, useRef, useState } from "react";
import type { Stav } from "@/lib/stavitel/typy";
import { css } from "@/lib/stavitel/css";
import { konfig, pismaUrl, triedaTela, vykresliDokument, vykresliTelo } from "@/lib/stavitel/vykresli";
import s from "./Stavitel.module.css";

export type SpravaNahladu = { typ: "vyber" | "text" | "obrazok" | "dopisane" | "klaves" | "sekcia" | "karta" | "subory" | "bezfotky"; akcia?: string; karta?: string; subory?: File[]; id?: string; cesta?: string; hodnota?: string; spat?: boolean };
export type Zariadenie = "pocitac" | "tablet" | "mobil";
const SIRKA: Record<Zariadenie, number> = { pocitac: 1280, tablet: 820, mobil: 390 };

/**
 * Živý náhľad v izolovanom ráme (sandbox bez allow-same-origin), takže
 * obsah webu sa nedostane k dnabs.online. Po prvom načítaní sa už rám
 * neobnovuje, len dostáva nový obsah správou — nebliká a drží posun.
 */
export default function Nahlad({ stav, vybrana, posun, zariadenie, naSpravu, pozastav, nehybny, bezNastrojov }: {
  stav: Stav; vybrana?: string; posun?: number; zariadenie: Zariadenie; naSpravu?: (m: SpravaNahladu) => void;
  /** Kým človek píše priamo do náhľadu, obsah sa mu neprekresľuje. */
  pozastav?: () => boolean; nehybny?: boolean;
  /** „Pozrieť ako zákazník“: náhľad bez lišt a bez písania do textu. */
  bezNastrojov?: boolean;
}) {
  const ram = useRef<HTMLIFrameElement>(null);
  const obal = useRef<HTMLDivElement>(null);
  /* Rám vznikne až v prehliadači. Keby prišiel už zo servera, načítal by
     sa skôr, než začneme počúvať, a jeho správa „pripravený“ by sa stratila. */
  const [prvy, setPrvy] = useState("");
  const [hotovo, setHotovo] = useState(false);
  const [miesto, setMiesto] = useState({ w: 0, h: 0 });
  const spracuj = useRef(naSpravu);
  useEffect(() => { spracuj.current = naSpravu; });

  useEffect(() => {
    const f = (e: MessageEvent) => {
      if (e.source !== ram.current?.contentWindow || e.data?.zdroj !== "dnabs-nahlad") return;
      if (e.data.typ === "pripraveny") setHotovo(true); else spracuj.current?.(e.data as SpravaNahladu);
    };
    window.addEventListener("message", f);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPrvy(vykresliDokument(stav, "editor"));
    return () => window.removeEventListener("message", f);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- prvý obsah stačí raz, ďalej chodia správy
  }, []);

  useEffect(() => {
    const el = obal.current!;
    const ro = new ResizeObserver(() => setMiesto({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!hotovo || pozastav?.()) return;
    const id = requestAnimationFrame(() => ram.current?.contentWindow?.postMessage({ ciel: "dnabs-nahlad", typ: "obnov", css: css(stav), telo: vykresliTelo(stav, "editor"), trieda: triedaTela(stav.styl) + (nehybny || bezNastrojov ? " e-ticho" : ""), pisma: pismaUrl(stav.styl), k: konfig(stav, "editor") }, "*"));
    return () => cancelAnimationFrame(id);
  }, [stav, hotovo, pozastav, nehybny, bezNastrojov]);

  useEffect(() => {
    if (hotovo) ram.current?.contentWindow?.postMessage({ ciel: "dnabs-nahlad", typ: "vyber", id: vybrana ?? "", posun: Boolean(posun) }, "*");
  }, [vybrana, posun, hotovo]);

  /* Pri prezeraní „ako zákazník“ sa do webu nedá písať ani ťahať fotky. */
  useEffect(() => {
    if (hotovo) ram.current?.contentWindow?.postMessage({ ciel: "dnabs-nahlad", typ: "nastroje", vypni: Boolean(nehybny || bezNastrojov) }, "*");
  }, [nehybny, bezNastrojov, hotovo]);

  /* Web sa kreslí v skutočnej šírke zariadenia a celý sa zmenší, aby
     úzke okno editora neukazovalo mobilnú verziu namiesto počítačovej. */
  const w = zariadenie === "pocitac" ? Math.max(SIRKA.pocitac, miesto.w) : SIRKA[zariadenie];
  const m = miesto.w ? Math.min(1, miesto.w / w) : 0;
  return (
    <div ref={obal} className={s.platno} data-z={zariadenie}>
      {prvy && <iframe ref={ram} title="Náhľad tvojho webu" sandbox="allow-scripts" srcDoc={prvy} tabIndex={nehybny ? -1 : 0} aria-hidden={nehybny}
        style={{ width: w, height: m ? miesto.h / m : 0, transform: `translateX(${(miesto.w - w * m) / 2}px) scale(${m})`, pointerEvents: nehybny ? "none" : undefined }} />}
    </div>
  );
}
