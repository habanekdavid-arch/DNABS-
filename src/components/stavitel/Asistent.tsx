"use client";

import { useState } from "react";
import type { Rada } from "@/lib/stavitel/asistent";
import { trackStavitel } from "@/lib/analytics";
import s from "./Stavitel.module.css";

/* ── ASISTENT ────────────────────────────────────────────────────────
   Sedí navrchu panela a vedie laika za ruku: pri každom kroku povie
   jednou vetou, načo ten krok je, vypíše čo tu ešte chýba a keď je
   krok hotový, sám ponúkne ďalší. Na konci pošle na objednávku.

   Zámerne nič nezakazuje. Krok sa dá preskočiť, objednať sa dá
   kedykoľvek a asistenta sa dá schovať — voľba ostane aj po návrate.
   ─────────────────────────────────────────────────────────────────── */

const KLUC = "dnabs-asistent-skryty";

type Props = {
  rady: Rada[];
  krok: number;
  nazvy: readonly string[];
  naKrok: (k: number) => void;
  objednaj: () => void;
};

export default function Asistent({ rady, krok, nazvy, naKrok, objednaj }: Props) {
  /* Voľba „schovať“ prežije zatvorenie editora. Asistent sa ukáže až
     vtedy, keď je web otvorený v editore — na serveri sa nevykresľuje,
     takže sa dá čítať z prehliadača rovno pri prvom vykreslení. */
  const [skryty, setSkryty] = useState(() => {
    try { return localStorage.getItem(KLUC) === "1"; } catch { return false; }
  });
  const schovaj = (ano: boolean) => {
    setSkryty(ano);
    try { localStorage.setItem(KLUC, ano ? "1" : "0"); } catch { /* súkromné okno */ }
    trackStavitel(ano ? "stavitel_asistent_skryty" : "stavitel_asistent_spat", { krok });
  };

  const r = rady[krok - 1];
  const hotovych = rady.filter((x) => x.hotovo).length;
  const vsetko = hotovych === rady.length;
  /* Prvý krok, ktorý ešte nie je hotový — kam poslať z posledného kroku. */
  const chybajuci = rady.findIndex((x) => !x.hotovo) + 1;
  /* Zoznam ukazujeme, kým je čo odškrtnúť — aj keď je to len rada navyše. */
  const ostava = r.ulohy.some((u) => !u.hotovo);

  if (skryty) return (
    <p className={s.rada}>
      <button type="button" className={s.odkaz} onClick={() => schovaj(false)}>Zapnúť asistenta</button>
    </p>
  );

  /* Kliknutie na úlohu posunie kurzor rovno do poľa, ktoré sa jej týka. */
  const doPola = (pole?: string) => {
    if (!pole) return;
    const el = document.getElementById(pole);
    if (!el) return;
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    (el as HTMLInputElement).focus({ preventScroll: true });
  };

  return (
    <aside className={s.asistent} aria-label="Asistent">
      <div className={s.asistentHlava}>
        <b>Asistent</b>
        <span>{hotovych} z {rady.length} hotových</span>
        <button type="button" className={s.asistentSkry} aria-label="Schovať asistenta" onClick={() => schovaj(true)}>✕</button>
      </div>

      <p className={s.asistentVeta} role="status">
        {vsetko ? "Web máš hotový. Môžeš ho objednať." : ostava ? r.veta : "Tento krok máš hotový."}
      </p>

      {ostava && (
        <ul className={s.asistentUlohy}>
          {r.ulohy.map((u) => (
            <li key={u.text} data-hotovo={u.hotovo ? "" : undefined}>
              <i aria-hidden>{u.hotovo ? "✓" : ""}</i>
              {u.pole && !u.hotovo
                ? <button type="button" className={s.odkaz} onClick={() => doPola(u.pole)}>{u.text}</button>
                : <span>{u.text}{u.nepovinne && !u.hotovo ? " (nemusíš)" : ""}</span>}
            </li>
          ))}
        </ul>
      )}

      {vsetko
        ? <button type="button" className={s.asistentTl} onClick={objednaj}>Objednať web</button>
        : r.hotovo && krok < rady.length
          ? <button type="button" className={s.asistentTl} onClick={() => naKrok(krok + 1)}>Ďalej: {nazvy[krok]}</button>
          : r.hotovo && chybajuci > 0
            ? <button type="button" className={s.asistentTl} onClick={() => naKrok(chybajuci)}>Chýba ešte: {nazvy[chybajuci - 1]}</button>
            : null}
    </aside>
  );
}
