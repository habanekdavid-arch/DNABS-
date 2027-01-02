"use client";

import Image from "next/image";
import { HLAVNE, IKONY } from "@/data/odboryRychle";
import { KONFIGURATOR } from "@/data/webZPromptu";
import { useLanguage } from "@/lib/i18n";
import { ulozStart } from "@/lib/stavitel/start";
import s from "./Konfigurator.module.css";

/* Druhá cesta k webu hneď pod poľom na pár viet. Klik na odbor otvorí
   staviteľa rovno s tromi návrhmi, nič sa nevypĺňa. */
export default function Konfigurator() {
  const { lang, t } = useLanguage();
  const k = KONFIGURATOR[lang];
  const odloz = (odbor: string) => () => ulozStart({ nazov: "", odbor });
  return (
    <section id="konfigurator" className={`fig-section ${s.sekcia}`}>
      <div className="fig-inner">
        <p className="fig-alebo"><span>{k.alebo}</span></p>
        <div className={s.hlava}>
          <h2 className={`fig-title ${s.nadpis}`}>{k.nadpis}</h2>
          <p>{k.sub}</p>
        </div>
        <nav className={s.odbory} aria-label={k.odbor}>
          {HLAVNE.map((id) => (
            <a key={id} href="/stavitel" onClick={odloz(id)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={IKONY[id]} /></svg>
              {t(`rs_o_${id}`)}
            </a>
          ))}
        </nav>
        <a href="/stavitel" onClick={odloz("ine")} className={s.ukazka} data-cursor="cta">
          <Image src="/stavitel/konfigurator.webp" alt={k.obrazok} width={1800} height={1000} sizes="(max-width:1100px) 100vw, 1080px" />
          <span className={s.tlacidlo}>{k.tlacidlo} <i aria-hidden>→</i></span>
        </a>
        <p className={s.cena}>{t("rs_cena")}</p>
      </div>
    </section>
  );
}
