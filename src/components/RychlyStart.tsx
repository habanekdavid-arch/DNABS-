"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage, type DictKey } from "@/lib/i18n";
import { KLUC_STARTU } from "@/lib/stavitel/start";
import styles from "./RychlyStart.module.css";

/* ── RÝCHLY ŠTART ────────────────────────────────────────────────────
   Jediná úloha tohto bloku: návštevník napíše názov firmy, ťukne na
   svoj odbor a do pätnástich sekúnd je v staviteľovi pri troch hotových
   návrhoch so svojím názvom.

   Odbory sú tu len tie najčastejšie (osem a „Iné“). Celý zoznam je
   v staviteľovi — tu by z neho bola stena tlačidiel.

   Údaje idú na /stavitel cez sessionStorage, nie cez adresu: názov
   firmy nemá čo robiť v odkaze, ktorý si človek pošle alebo uloží.
   ─────────────────────────────────────────────────────────────────── */

type Odbor = { id: string; kluc: DictKey; ikona: string };

const ODBORY: Odbor[] = [
  { id: "kadernictvo", kluc: "rs_o_kadernictvo", ikona: "M6 4l10 12M18 4L8 16M6.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM17.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" },
  { id: "salon", kluc: "rs_o_salon", ikona: "M12 20c-4 0-7-3-7-6 2-1 4-.5 5 .5 0-3 1-6 2-8.5 1 2.5 2 5.5 2 8.5 1-1 3-1.5 5-.5 0 3-3 6-7 6z" },
  { id: "gastro", kluc: "rs_o_gastro", ikona: "M4 7h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 8h2a2 2 0 0 1 0 4h-2M3 21h14" },
  { id: "upratovanie", kluc: "rs_o_upratovanie", ikona: "M5 8h14l-1.5 12h-11zM9 8V5.5a3 3 0 0 1 6 0V8M5 12h14" },
  { id: "remeselnik", kluc: "rs_o_remeselnik", ikona: "M4 20l8-8M12 12l3-3a4 4 0 1 1 5-5l-3 3 2 2 3-3a4 4 0 0 1-5 5l-3 3" },
  { id: "autoservis", kluc: "rs_o_autoservis", ikona: "M4 16v-3l2-5h12l2 5v3H4zM7 19v-3M17 19v-3M7.5 13h.5M16 13h.5" },
  { id: "fitness", kluc: "rs_o_fitness", ikona: "M4 9v6M7 6.5v11M17 6.5v11M20 9v6M7 12h10" },
  { id: "obchod", kluc: "rs_o_obchod", ikona: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2" },
  { id: "ine", kluc: "rs_o_ine", ikona: "M6 12h.5M12 12h.5M18 12h.5" },
];

export default function RychlyStart() {
  const { t, tPh } = useLanguage();
  const router = useRouter();
  const [nazov, setNazov] = useState("");
  const [odbor, setOdbor] = useState("");
  const [chyba, setChyba] = useState(false);
  const [ide, setIde] = useState(false);
  const pole = useRef<HTMLInputElement>(null);

  const posli = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nazov.trim()) {
      setChyba(true);
      pole.current?.focus();
      return;
    }
    setIde(true);
    try {
      window.sessionStorage.setItem(KLUC_STARTU, JSON.stringify({ nazov: nazov.trim().slice(0, 80), odbor: odbor || "ine" }));
    } catch {
      /* Súkromné okno bez úložiska — staviteľ sa spýta znova. */
    }
    router.push("/stavitel");
  };

  return (
    <section id="rychly-start" className={`fig-section ${styles.sekcia}`}>
      <div className="fig-inner">
        {/* Ručne kreslená šípka nad kartou. Jediná úloha: aby si človek
            pri scrollovaní všimol, že si web môže postaviť sám. */}
        <div className={styles.navnada} aria-hidden>
          <span className={styles.navnadaText}>{t("rs_sipka")}</span>
          <svg className={styles.sipka} viewBox="0 0 120 86" fill="none">
            <path d="M6 6c34 2 62 16 76 38c7 11 9 23 7 34" stroke="currentColor" strokeWidth="3.2"
                  strokeLinecap="round" strokeDasharray="0.1 9" />
            <path d="M74 70l15 10l6-17" stroke="currentColor" strokeWidth="3.2"
                  strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <form className={styles.karta} onSubmit={posli}>
          <div className="fig-label">{t("rs_label")}</div>
          <h2 className={`fig-title ${styles.nadpis}`}>{t("rs_title")}</h2>
          <p className={styles.sub}>{t("rs_sub")}</p>

          <label className={styles.pole} htmlFor="rs-nazov">
            <span>{t("rs_nazov")}</span>
            <input
              id="rs-nazov"
              ref={pole}
              value={nazov}
              onChange={(e) => { setNazov(e.target.value); setChyba(false); }}
              maxLength={80}
              autoComplete="organization"
              placeholder={tPh("ph_firma")}
              aria-describedby={chyba ? "rs-chyba" : undefined}
            />
          </label>
          {chyba && <p id="rs-chyba" className={styles.chyba} role="alert">{t("rs_chyba")}</p>}

          <fieldset className={styles.odbory}>
            <legend>{t("rs_odbor")}</legend>
            <div className={styles.dlazdice}>
              {ODBORY.map((o) => (
                <button key={o.id} type="button" aria-pressed={o.id === odbor} onClick={() => setOdbor(o.id)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d={o.ikona} />
                  </svg>
                  {t(o.kluc)}
                </button>
              ))}
            </div>
          </fieldset>

          <button type="submit" className={styles.hlavne} disabled={ide} data-cursor="cta">
            {t("rs_cta")}
          </button>
          <p className={styles.cena}>{t("rs_cena")}</p>
          <p className={styles.inak}>
            {t("rs_inak")} <a href="#kontakt">{t("rs_inak_odkaz")}</a>
          </p>
        </form>
      </div>
    </section>
  );
}
