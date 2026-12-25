"use client";

import { useEffect, useRef, useState } from "react";
import Laptop from "@/components/hero/Laptop";
import { KONCEPTY_HLAVNE } from "@/lib/stavitel/koncepty";
import { tema } from "@/lib/stavitel/temy";
import s from "./Uvod.module.css";

const SIRKA = 1000;

/** Koláž v úvode: koncept na notebooku aj na mobile. Strieda sa sama, kým
 *  ju človek nechytí do rúk. */
export default function Vitrina({ naVyber }: { naVyber: (id: string) => void }) {
  const [i, setI] = useState(0);
  const [drzi, setDrzi] = useState(false);
  const [mierka, setMierka] = useState(0);
  const obal = useRef<HTMLDivElement>(null);
  const k = KONCEPTY_HLAVNE[i], st = tema(k.id).styl;

  useEffect(() => {
    const el = obal.current!;
    const ro = new ResizeObserver(() => setMierka(el.clientWidth / SIRKA));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (drzi || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => { if (!document.hidden) setI((x) => (x + 1) % KONCEPTY_HLAVNE.length); }, 3600);
    return () => clearInterval(t);
  }, [drzi]);
  const posun = (o: number) => { setDrzi(true); setI((x) => (x + o + KONCEPTY_HLAVNE.length) % KONCEPTY_HLAVNE.length); };
  const dalsi = KONCEPTY_HLAVNE[(i + 1) % KONCEPTY_HLAVNE.length];

  return (
    <div className={s.vitrina}>
      <div ref={obal} className={s.scena} onPointerEnter={() => setDrzi(true)} onPointerLeave={() => setDrzi(false)}>
        <div className={s.plocha} style={{ transform: `scale(${mierka})`, visibility: mierka ? undefined : "hidden" }}>
          <div className={s.panel} style={{ background: st.pozadie, color: st.text }}>
            <span className={s.stitok}>{k.nazov}</span>
            <span className={s.vzorky} aria-hidden>{[st.akcent, st.akcent2, st.text].map((f, n) => <i key={n} style={{ background: f }} />)}</span>
          </div>
          <button type="button" className={s.notebook} onClick={() => naVyber(k.id)} aria-label={`Vybrať koncept ${k.nazov}`} data-cursor="cta">
            <Laptop screenshot={`/stavitel/koncepty/${k.id}.webp`} alt="" />
          </button>
          <div className={s.mobil}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/stavitel/koncepty/${k.id}-mobil.webp`} alt="" />
          </div>
        </div>
        {/* Ďalší obrázok sa načíta vopred, aby výmena nepreblikla. */}
        <link rel="preload" as="image" href={`/stavitel/koncepty/${dalsi.id}.webp`} />
      </div>
      <div className={s.ovladanie}>
        <button type="button" onClick={() => posun(-1)} aria-label="Predošlý koncept">←</button>
        <span aria-live={drzi ? "polite" : "off"}>{String(i + 1).padStart(2, "0")} / {KONCEPTY_HLAVNE.length}<b>{tema(k.id).nazov}</b></span>
        <button type="button" onClick={() => posun(1)} aria-label="Ďalší koncept">→</button>
      </div>
    </div>
  );
}
