"use client";

import { useState, useTransition } from "react";
import { spustiMigracieAkcia } from "./actions";
import s from "./Prehlad.module.css";

/* Tlačidlo, ktoré dorobí chýbajúce tabuľky a stĺpce v databáze.
   Migrácie sú písané tak, že sa dajú spustiť opakovane — nič
   neprepíšu a existujúcich dát sa nedotknú. */
export default function Migracie({ vyrazne }: { vyrazne?: boolean }) {
  const [caka, start] = useTransition();
  const [odpoved, setOdpoved] = useState<{ ok: boolean; sprava: string } | null>(null);

  const spusti = () => start(async () => setOdpoved(await spustiMigracieAkcia()));

  return (
    <div className={s.migracie}>
      <button type="button" className={vyrazne ? s.tlacidloVyrazne : s.tlacidlo} disabled={caka} onClick={spusti}>
        {caka ? "Pripravujem databázu…" : "Pripraviť databázu"}
      </button>
      {odpoved && (
        <p className={odpoved.ok ? s.ok : s.zle} role="status">
          {odpoved.sprava}
          {odpoved.ok && " Obnov stránku."}
        </p>
      )}
    </div>
  );
}
