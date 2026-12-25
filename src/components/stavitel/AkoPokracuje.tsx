"use client";

import { useEffect, useRef, useState } from "react";
import Reveal from "@/components/Reveal";
import kroky from "@/components/HowItWorks.module.css";
import { STAVITEL_CENNIK, sDph } from "@/data/stavitelCennik";
import type { Cennik } from "@/lib/stavitel/platby";
import { eura } from "./Dialogy";

/* Ceny v centoch. Vidno ich aj vtedy, keď ešte nie sú zapnuté platby. */
const ZALOHA_BEZ = Math.round(STAVITEL_CENNIK.zaloha * 100);
const DOPLATOK_BEZ = Math.round(STAVITEL_CENNIK.doplatok * 100);
const SPOLU_BEZ = ZALOHA_BEZ + DOPLATOK_BEZ;

/** Cesta od návrhu po web na internete. Vzhľad si berie zo sekcie Ako to
 *  funguje na úvodnej stránke, aby sa menili spolu. */
export default function AkoPokracuje({ cennik }: { cennik: Cennik | null }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  const KROKY: [string, string, string, string, string][] = [
    ["Poskladáš si web", "Texty, fotky, písma aj farby podľa seba. Skúšať môžeš, koľko chceš.", "Zadarmo", "#E24A08", "M4 5h16v14H4zM4 9h16M8 13h5M8 16h8"],
    ["Zaplatíš zálohu", "Jednorazovo kartou. Až vtedy sa púšťame do práce.", `${eura(cennik ? cennik.zaloha : sDph(ZALOHA_BEZ))} s DPH`, "#563387", "M3 6h18v12H3zM3 10h18M7 14.500h4"],
    ["Web nahodíme", "Skontrolujeme ho, pripojíme doménu aj formulár a spustíme.", "O to sa staráme my", "#1E6FA8", "M12 15V4M8 8l4-4 4 4M4 15v4h16v-4"],
    ["Pozrieš a doplatíš", "Doplatok platíš, až keď web uvidíš online. Je to posledná platba.", `${eura(cennik ? cennik.doplatok : sDph(DOPLATOK_BEZ))} s DPH`, "#12A03F", "M4 12.500l5 5L20 6.500"],
  ];
  return (
    <section id="ako-dalej" className="fig-section"><div className="fig-inner">
      <Reveal className="fig-head"><div><div className="fig-label">[ FIG.03 — ako to pokračuje ]</div><h2 className="fig-title" data-fx>Od návrhu na internet</h2></div>
        <p className="fig-sub">Web stojí {eura(SPOLU_BEZ)} bez DPH, {eura(sDph(SPOLU_BEZ))} s DPH. Zaplatíš ho dvakrát: zálohu hneď, doplatok po odovzdaní. Žiadny mesačný poplatok. Kým nezaplatíš zálohu, k ničomu sa nezaväzuješ.</p></Reveal>
      <div ref={ref} className={`${kroky.grid} ${on ? kroky.on : ""}`}>
        <span className={kroky.rail} aria-hidden />
        {KROKY.map(([n, p, d, c, i], x) => (
          <Reveal key={n} as="article" className={kroky.tile} style={{ transitionDelay: `${x * 90}ms`, "--c": c, "--p": `${(x + 1) * 25}%`, "--d": `${300 + x * 140}ms` } as React.CSSProperties}>
            <span className={kroky.uzol} aria-hidden />
            <div className={kroky.tileHead}><span>Krok {String(x + 1).padStart(2, "0")}<span className={kroky.zo}> / 04</span></span><span className={kroky.delta}>{d}</span></div>
            <span className={kroky.icon}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={i} /></svg></span>
            <h3 className={kroky.stepTitle}>{n}</h3><p className={kroky.stepDesc}>{p}</p>
            <span className={kroky.track} aria-hidden><span className={kroky.fill} /></span>
          </Reveal>))}
      </div>
    </div></section>
  );
}
