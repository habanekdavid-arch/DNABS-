"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { prihlasKodom } from "../actions";
import s from "../ucet.module.css";

export default function Potvrd() {
  const [kod, setKod] = useState<string | null>(null);
  const [chyba, setChyba] = useState("");
  const [caka, zacni] = useTransition();
  useEffect(() => {
    /* Kód z adresy hneď zmizne, aby neostal v histórii. */
    const k = window.location.hash.slice(1);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setKod((p) => p || k);
    if (k) window.history.replaceState(null, "", window.location.pathname);
  }, []);
  const zle = chyba || (kod === "" ? "V odkaze chýba kód. Otvor ho priamo z e-mailu." : "");
  return (
    <div className={s.karta}>
      {zle ? <><p className={s.chyba} role="alert">{zle}</p><Link href="/ucet" className={s.hlavne}>Poslať nový odkaz</Link></>
        : <><p>Ešte jedno kliknutie a si vo svojom účte.</p>
          <button type="button" className={s.hlavne} disabled={caka || !kod} onClick={() => zacni(async () => { const r = await prihlasKodom(kod ?? ""); if (r?.chyba) setChyba(r.chyba); })}>{caka ? "Prihlasujem…" : "Prihlásiť sa"}</button></>}
    </div>
  );
}
