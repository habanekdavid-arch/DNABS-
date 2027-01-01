"use client";

import { useState } from "react";
import { AGENTI, sDph, type Agent } from "@/data/agenti";
import { useLanguage, type Preklad } from "@/lib/i18n";
import type { Lang } from "@/lib/jazyky";
import AgentObjednavka from "./AgentObjednavka";
import Reveal from "./Reveal";
import styles from "./Agenti.module.css";

/* ── AGENTI A AUTOMATIZÁCIE ──────────────────────────────────────────
   Hotové veci, ktoré sa dajú kúpiť, nie všeobecný sľub. Na každej karte
   je rovno cena, čo agent robí a čo k tomu potrebujeme od klienta —
   aby človek vedel, do čoho ide, skôr než napíše.

   Ceny sú v src/data/agenti.ts, tu sa len vypisujú. Kúpiť sa dá rovno
   kartou — nastavenie a prvý mesiac naraz, potom mesačný paušál. Keď
   platby nie sú zapnuté, ostane karte dopyt cez formulár.
   ─────────────────────────────────────────────────────────────────── */

const OBSAH: Record<"label" | "titul" | "sub" | "robi" | "treba" | "nastavenie" | "mesacne"
  | "bezDph" | "sDph" | "cta" | "kupit" | "opytat" | "poznamka", Preklad> = {
  label: { sk: "Agenti", cs: "Agenti", en: "Agents", hu: "Ügynökök", de: "Agenten" },
  titul: {
    sk: "Práca, ktorú už nemusíte robiť vy",
    cs: "Práce, kterou už nemusíte dělat vy",
    en: "Work you no longer have to do yourself",
    hu: "Munka, amit már nem Önnek kell elvégeznie",
    de: "Arbeit, die Sie nicht mehr selbst machen müssen",
  },
  sub: {
    sk: "Nastavíme vám agenta na mieru a ďalej len beží. Cenu aj to, čo k tomu potrebujeme, viete dopredu.",
    cs: "Nastavíme vám agenta na míru a dál už jen běží. Cenu i to, co k tomu potřebujeme, víte dopředu.",
    en: "We set an agent up for you and it just runs. You know the price and what we need up front.",
    hu: "Testreszabott ügynököt állítunk be, onnantól csak fut. Az árat és a szükséges dolgokat előre tudja.",
    de: "Wir richten Ihnen einen Agenten ein, danach läuft er. Preis und Voraussetzungen kennen Sie vorab.",
  },
  robi: { sk: "Čo robí", cs: "Co dělá", en: "What it does", hu: "Mit csinál", de: "Was er tut" },
  treba: { sk: "Čo potrebujeme od vás", cs: "Co potřebujeme od vás", en: "What we need from you", hu: "Mire van szükségünk Öntől", de: "Was wir von Ihnen brauchen" },
  nastavenie: { sk: "Nastavenie", cs: "Nastavení", en: "Setup", hu: "Beállítás", de: "Einrichtung" },
  mesacne: { sk: "Potom mesačne", cs: "Potom měsíčně", en: "Then monthly", hu: "Utána havonta", de: "Danach monatlich" },
  bezDph: { sk: "bez DPH", cs: "bez DPH", en: "excl. VAT", hu: "áfa nélkül", de: "zzgl. MwSt." },
  sDph: { sk: "s DPH", cs: "s DPH", en: "incl. VAT", hu: "áfával", de: "inkl. MwSt." },
  cta: { sk: "Chcem tohto agenta", cs: "Chci tohoto agenta", en: "I want this agent", hu: "Kérem ezt az ügynököt", de: "Diesen Agenten will ich" },
  kupit: { sk: "Objednať a zaplatiť", cs: "Objednat a zaplatit", en: "Order and pay", hu: "Megrendelés és fizetés", de: "Bestellen und zahlen" },
  opytat: { sk: "Najprv sa spýtam", cs: "Nejdřív se zeptám", en: "Ask first", hu: "Előbb kérdezek", de: "Zuerst fragen" },
  poznamka: {
    sk: "Nastavenie je jednorazové, paušál pokrýva prevádzku, dohľad a drobné úpravy. Zrušiť sa dá kedykoľvek k nasledujúcemu mesiacu.",
    cs: "Nastavení je jednorázové, paušál pokrývá provoz, dohled a drobné úpravy. Zrušit lze kdykoli k následujícímu měsíci.",
    en: "Setup is one-off; the monthly fee covers running, monitoring and small changes. Cancel any time, effective next month.",
    hu: "A beállítás egyszeri, a havidíj az üzemeltetést, felügyeletet és apró módosításokat fedezi. Bármikor felmondható a következő hónaptól.",
    de: "Die Einrichtung ist einmalig, der Monatspreis deckt Betrieb, Überwachung und kleine Änderungen. Jederzeit zum Folgemonat kündbar.",
  },
};

/** Cena v eurách, bez zbytočných desatinných núl. */
const eura = (n: number, lang: Lang) =>
  new Intl.NumberFormat(lang === "en" ? "en-GB" : "sk-SK",
    { style: "currency", currency: "EUR", minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);

function Karta({ a, lang, naDopyt, naKupu, platby }: { a: Agent; lang: Lang; naDopyt: (nazov: string) => void; naKupu: (a: Agent) => void; platby: boolean }) {
  const nazov = a.nazov[lang];
  return (
    <article className={styles.karta}>
      <div className={styles.hlava}>
        <span className={styles.ikona} aria-hidden>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d={a.ikona} />
          </svg>
        </span>
        <h3 className={styles.nazov}>{nazov}</h3>
      </div>
      <p className={styles.veta}>{a.veta[lang]}</p>

      <div className={styles.blok}>
        <div className={styles.podnadpis}>{OBSAH.robi[lang]}</div>
        <ul className={styles.zoznam}>
          {a.robi.map((r, i) => <li key={i}>{r[lang]}</li>)}
        </ul>
      </div>

      <div className={styles.blok}>
        <div className={styles.podnadpis}>{OBSAH.treba[lang]}</div>
        <ul className={`${styles.zoznam} ${styles.treba}`}>
          {a.treba.map((r, i) => <li key={i}>{r[lang]}</li>)}
        </ul>
      </div>

      <div className={styles.spodok}>
      <div className={styles.cena}>
        <div className={styles.cenaRiadok}>
          <span className={styles.cenaPopis}>{OBSAH.nastavenie[lang]}</span>
          <span className={styles.cenaSuma}>
            {eura(a.nastavenie, lang)} <i>{OBSAH.bezDph[lang]}</i>
          </span>
        </div>
        <div className={styles.cenaRiadok}>
          <span className={styles.cenaPopis}>{OBSAH.mesacne[lang]}</span>
          <span className={styles.cenaSuma}>
            {eura(a.mesacne, lang)} <i>{OBSAH.bezDph[lang]}</i>
          </span>
        </div>
        <div className={styles.sDph}>
          {eura(sDph(a.nastavenie), lang)} + {eura(sDph(a.mesacne), lang)} {OBSAH.sDph[lang]}
        </div>
      </div>

      {a.strop && <p className={styles.strop}>{a.strop[lang]}</p>}

      <div className={styles.pata}>
        <span className={styles.spustenie}>{a.spustenie[lang]}</span>
        {/* S platbami sa agent kúpi rovno, dopyt ostáva ako tichšia
            druhá možnosť. Bez platieb ostane len dopyt. */}
        {platby ? (<span className={styles.dveTlacidla}>
          <a href="#kontakt" className={styles.odkazTl} onClick={() => naDopyt(nazov)}>{OBSAH.opytat[lang]}</a>
          <button type="button" className={styles.tlacidlo} onClick={() => naKupu(a)}>
            {OBSAH.kupit[lang]} <span aria-hidden>→</span>
          </button>
        </span>) : (
          <a href="#kontakt" className={styles.tlacidlo} onClick={() => naDopyt(nazov)}>
            {OBSAH.cta[lang]} <span aria-hidden>→</span>
          </a>
        )}
      </div>
      </div>
    </article>
  );
}

export default function Agenti({ platby = false }: { platby?: boolean }) {
  const { lang } = useLanguage();
  /* Agent, ktorého si človek práve objednáva. null = okno je zavreté. */
  const [kupuje, setKupuje] = useState<Agent | null>(null);

  /* Kliknutie na kartu predvyplní správu v kontaktnom formulári — človek
     nemusí znova písať, o ktorého agenta mu ide. */
  const naDopyt = (nazov: string) => {
    const pole = document.querySelector<HTMLTextAreaElement>("#kontakt textarea");
    if (!pole || pole.value.trim()) return;
    const uvod: Preklad = {
      sk: "Mám záujem o: ", cs: "Mám zájem o: ", en: "I'm interested in: ",
      hu: "Érdekel: ", de: "Ich interessiere mich für: ",
    };
    pole.value = uvod[lang] + nazov;
    pole.dispatchEvent(new Event("input", { bubbles: true }));
  };

  return (
    <section id="agenti" className={`fig-section ${styles.sekcia}`}>
      <div className="fig-inner">
        <Reveal className={styles.uvod}>
          <div className="fig-label">{OBSAH.label[lang]}</div>
          <h2 className="fig-title">{OBSAH.titul[lang]}</h2>
          <p className="fig-sub">{OBSAH.sub[lang]}</p>
        </Reveal>

        <div className={styles.mriezka}>
          {AGENTI.map((a) => (
            <Reveal key={a.id}>
              <Karta a={a} lang={lang} naDopyt={naDopyt} naKupu={setKupuje} platby={platby} />
            </Reveal>
          ))}
        </div>

        <p className={styles.poznamka}>{OBSAH.poznamka[lang]}</p>
      </div>
      {kupuje && <AgentObjednavka a={kupuje} zavri={() => setKupuje(null)} />}
    </section>
  );
}
