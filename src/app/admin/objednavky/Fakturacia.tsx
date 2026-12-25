"use client";

import { useState, useTransition } from "react";
import { csvPlatieb } from "./actions";
import s from "./objednavky.module.css";

/** Skopíruje podklady na faktúru. Faktúru vystavuje externá firma. */
export function KopirovatFakturu({ text }: { text: string }) {
  const [hotovo, setHotovo] = useState<"" | "ok" | "zle">("");
  return (
    <button type="button" className={s.vedlajsie} onClick={() => {
      navigator.clipboard?.writeText(text).then(() => setHotovo("ok"), () => setHotovo("zle"));
      setTimeout(() => setHotovo(""), 4000);
    }}>{hotovo === "ok" ? "Skopírované" : hotovo === "zle" ? "Nejde, označ a skopíruj ručne" : "Kopírovať údaje na faktúru"}</button>
  );
}

const nazovMesiaca = (m: string) => new Date(`${m}-01T12:00:00Z`).toLocaleDateString("sk-SK", { month: "long", year: "numeric" });

/** Stiahne CSV so zaplatenými platbami za zvolený mesiac. */
export function StiahnutCsv({ mesiace }: { mesiace: string[] }) {
  const [mesiac, setMesiac] = useState(mesiace[0] ?? "");
  const [chyba, setChyba] = useState("");
  const [caka, zacni] = useTransition();
  const stiahni = () => zacni(async () => {
    setChyba("");
    const v = await csvPlatieb(mesiac).catch(() => ({ chyba: "Nepodarilo sa to. Skús to znova." }));
    if ("chyba" in v) { setChyba(v.chyba); return; }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([v.obsah], { type: "text/csv;charset=utf-8" }));
    a.download = v.nazov;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  });
  return (
    <div className={s.fakturacia}>
      <label>Podklady na faktúry za mesiac
        {mesiace.length
          ? <select value={mesiac} onChange={(e) => setMesiac(e.target.value)}>{mesiace.map((m) => <option key={m} value={m}>{nazovMesiaca(m)}</option>)}</select>
          : <input type="month" value={mesiac} onChange={(e) => setMesiac(e.target.value)} />}
      </label>
      <button type="button" className={s.vedlajsie} disabled={caka || !mesiac} onClick={stiahni}>{caka ? "Pripravujem…" : "Stiahnuť CSV"}</button>
      {chyba ? <small role="alert">{chyba}</small> : <small>Len zaplatené platby. Faktúry z nich vystavuje externá firma.</small>}
    </div>
  );
}
