"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { navratZPlatby, rozrobenaObjednavka, zabudniObjednavku } from "@/lib/stavitel/moje";
import s from "./DokonciObjednavku.module.css";

/* ── NÁVRAT Z NEDOKONČENEJ OBJEDNÁVKY ────────────────────────────────
   1. Kto od platby odíde šípkou späť, skončí rovno na stránke, kde ju
      dokončí, a nie pri vyplnenom formulári.
   2. Kto príde neskôr, uvidí dole pripomienku s odkazom.
   Pamätá si to len tento prehliadač. Či objednávka ešte čaká, sa vždy
   overí na serveri, zaplatená sa už nepripomína.
   ─────────────────────────────────────────────────────────────────── */
export default function DokonciObjednavku() {
  const cesta = usePathname();
  const [token, setToken] = useState("");
  const [zavrete, setZavrete] = useState(false);
  const mimo = cesta.startsWith("/stavitel/objednavka") || cesta.startsWith("/admin") || cesta.startsWith("/ucet");

  useEffect(() => {
    const f = () => {
      const t = navratZPlatby();
      if (t && !window.location.pathname.startsWith("/stavitel/objednavka")) window.location.replace(`/stavitel/objednavka/${encodeURIComponent(t)}?navrat=1`);
    };
    f();
    const g = (e: PageTransitionEvent) => { if (e.persisted) f(); };
    window.addEventListener("pageshow", g);
    return () => window.removeEventListener("pageshow", g);
  }, []);

  useEffect(() => {
    const t = mimo ? "" : rozrobenaObjednavka();
    if (!t) return;
    let plati = true;
    void fetch(`/api/stavitel/objednavky?token=${encodeURIComponent(t)}`).then(async (r) => {
      if (!r.ok || !plati) return;
      if (((await r.json()) as { caka: boolean }).caka) setToken(t); else { zabudniObjednavku(); setToken(""); }
    }).catch(() => {});
    return () => { plati = false; };
  }, [cesta, mimo]);

  if (!token || zavrete || mimo) return null;
  return (
    <aside className={s.pas} aria-label="Nedokončená objednávka">
      <p><b>Máš rozrobenú objednávku webu.</b> Ostáva len zaplatiť zálohu.</p>
      <a href={`/stavitel/objednavka/${token}`}>Dokončiť</a>
      <button type="button" aria-label="Zavrieť" onClick={() => setZavrete(true)}>×</button>
    </aside>
  );
}
