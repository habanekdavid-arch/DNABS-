"use client";

import { citatelne, kontrast } from "@/lib/stavitel/farby";
import { PALETY, tema } from "@/lib/stavitel/temy";
import type { Styl } from "@/lib/stavitel/typy";
import { Farba } from "./Prvky";
import s from "./Stavitel.module.css";

/* ── FARBY WEBU ──────────────────────────────────────────────────────
   Jedno miesto pre krok Vzhľad, kartu Štýl aj rýchlu zmenu farieb na
   ukážke. Hore hotové kombinácie, pod nimi štyri vlastné farby.

   Keď niekto zmení pozadie tak, že by sa text stratil, text sa zmení
   s ním. Vlastnú farbu textu mu ale neprepisujeme, len ho upozorníme
   a ponúkneme opravu.
   ─────────────────────────────────────────────────────────────────── */
export default function Farebnost({ styl, zmen }: { styl: Styl; zmen: (k: Partial<Styl>, kluc?: string) => void }) {
  const { pozadie, text, akcent, akcent2 } = styl, p = tema(styl.tema).styl;
  const oprava = citatelne({ pozadie, text, akcent, akcent2 });
  const povodne = p.pozadie === pozadie && p.text === text && p.akcent === akcent && p.akcent2 === akcent2;
  return (<>
    <div className={s.kombinacie}>
      {PALETY.map(([n, a, b, c]) => (
        <button key={n} type="button" aria-label={`Farby ${n}`} aria-pressed={a === pozadie && b === text && c === akcent}
          style={{ background: a, color: b }} onClick={() => zmen({ pozadie: a, text: b, akcent: c, akcent2: c })}>
          <span>{n}</span><i style={{ background: c }} />
        </button>
      ))}
    </div>
    <div className={s.vlastne}>
      <b>Alebo si namiešaj vlastné</b>
      <Farba nazov="Hlavná farba" hodnota={akcent} zmen={(h) => zmen(akcent2 === akcent ? { akcent: h, akcent2: h } : { akcent: h }, "akcent")} />
      <Farba nazov="Druhá farba" hodnota={akcent2} zmen={(h) => zmen({ akcent2: h }, "akcent2")} />
      <Farba nazov="Pozadie" hodnota={pozadie} zmen={(h) => zmen({ pozadie: h, text: citatelne({ pozadie: h, text, akcent, akcent2 }).text }, "pozadie")} />
      <Farba nazov="Text" hodnota={text} zmen={(h) => zmen({ text: h }, "text")} />
      {kontrast(text, pozadie) < 4.5 && <p className={s.zle} role="status">Text sa na tomto pozadí zle číta. <button type="button" className={s.odkaz} onClick={() => zmen({ text: oprava.text })}>Opraviť</button></p>}
      {!povodne && <button type="button" className={s.odkaz} onClick={() => zmen({ pozadie: p.pozadie, text: p.text, akcent: p.akcent, akcent2: p.akcent2 })}>Vrátiť pôvodné farby vzhľadu</button>}
    </div>
  </>);
}
