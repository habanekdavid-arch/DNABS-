"use client";

import { useState } from "react";
import { AGENTI, sDph, type Agent } from "@/data/agenti";
import { trackLead } from "@/lib/analytics";
import { useLanguage, type Preklad } from "@/lib/i18n";
import type { Lang } from "@/lib/jazyky";
import Reveal from "./Reveal";
import styles from "./Agenti.module.css";

/* ── AGENTI A AUTOMATIZÁCIE ──────────────────────────────────────────
   Hotové veci, ktoré sa dajú kúpiť, nie všeobecný sľub. Jeden riadok
   na agenta: čo to je, čo k tomu treba, koľko to stojí, kúpiť.

   Medzi kliknutím a platbou nie je nič — meno, e-mail, telefón aj
   fakturačné údaje si vypýta Stripe na svojej stránke. Formulár u nás
   by bol len zdržanie.

   Ceny sú v src/data/agenti.ts, tu sa len vypisujú.
   ─────────────────────────────────────────────────────────────────── */

const OBSAH: Record<"label" | "titul" | "sub" | "treba" | "nastavenie" | "mesacne" | "sDph"
  | "kupit" | "otvaram" | "dopyt" | "poznamka" | "suhlas" | "podmienky" | "chyba", Preklad> = {
  label: { sk: "Na predaj", cs: "Na prodej", en: "For sale", hu: "Eladó", de: "Im Angebot" },
  titul: {
    sk: "Práca, ktorú už nemusíte robiť vy",
    cs: "Práce, kterou už nemusíte dělat vy",
    en: "Work you no longer have to do yourself",
    hu: "Munka, amit már nem Önnek kell elvégeznie",
    de: "Arbeit, die Sie nicht mehr selbst machen müssen",
  },
  sub: {
    sk: "Nastavíme vám agenta na mieru a ďalej už len beží. Cenu viete dopredu, kúpite ho na jedno kliknutie.",
    cs: "Nastavíme vám agenta na míru a dál už jen běží. Cenu víte dopředu, koupíte ho na jedno kliknutí.",
    en: "We set an agent up for you and it just runs. You know the price up front and buy in one click.",
    hu: "Testreszabott ügynököt állítunk be, onnantól csak fut. Az árat előre tudja, egy kattintással megveheti.",
    de: "Wir richten Ihnen einen Agenten ein, danach läuft er. Preis vorab bekannt, Kauf mit einem Klick.",
  },
  treba: { sk: "Treba", cs: "Třeba", en: "Needs", hu: "Kell", de: "Nötig" },
  nastavenie: { sk: "jednorazovo", cs: "jednorázově", en: "one-off", hu: "egyszeri", de: "einmalig" },
  mesacne: { sk: "potom mesačne", cs: "potom měsíčně", en: "then monthly", hu: "utána havonta", de: "danach monatlich" },
  sDph: { sk: "s DPH", cs: "s DPH", en: "incl. VAT", hu: "áfával", de: "inkl. MwSt." },
  kupit: { sk: "Kúpiť", cs: "Koupit", en: "Buy", hu: "Megveszem", de: "Kaufen" },
  otvaram: { sk: "Otváram platbu…", cs: "Otevírám platbu…", en: "Opening payment…", hu: "Fizetés megnyitása…", de: "Zahlung wird geöffnet…" },
  dopyt: { sk: "Mám záujem", cs: "Mám zájem", en: "I'm interested", hu: "Érdekel", de: "Ich habe Interesse" },
  poznamka: {
    sk: "Nastavenie je jednorazové, paušál pokrýva prevádzku, dohľad a drobné úpravy. Zrušiť sa dá kedykoľvek k nasledujúcemu mesiacu. Platí sa kartou cez Stripe.",
    cs: "Nastavení je jednorázové, paušál pokrývá provoz, dohled a drobné úpravy. Zrušit lze kdykoli k následujícímu měsíci. Platí se kartou přes Stripe.",
    en: "Setup is one-off; the monthly fee covers running, monitoring and small changes. Cancel any time, effective next month. Paid by card through Stripe.",
    hu: "A beállítás egyszeri, a havidíj az üzemeltetést, felügyeletet és apró módosításokat fedezi. Bármikor felmondható a következő hónaptól. Kártyás fizetés a Stripe-on át.",
    de: "Die Einrichtung ist einmalig, der Monatspreis deckt Betrieb, Überwachung und kleine Änderungen. Jederzeit zum Folgemonat kündbar. Zahlung per Karte über Stripe.",
  },
  suhlas: { sk: "Kliknutím na Kúpiť súhlasíte s ", cs: "Kliknutím na Koupit souhlasíte s ", en: "By clicking Buy you agree to ", hu: "A Megveszem gombra kattintva elfogadja ", de: "Mit Klick auf Kaufen akzeptieren Sie " },
  podmienky: { sk: "obchodnými podmienkami", cs: "obchodními podmínkami", en: "the terms", hu: "az általános feltételeket", de: "die Geschäftsbedingungen" },
  chyba: { sk: "Platbu sa nepodarilo otvoriť. Skúste to znova alebo nám napíšte.", cs: "Platbu se nepodařilo otevřít. Zkuste to znovu nebo nám napište.", en: "Could not open the payment. Try again or write to us.", hu: "A fizetés nem nyílt meg. Próbálja újra, vagy írjon nekünk.", de: "Zahlung konnte nicht geöffnet werden. Bitte erneut versuchen oder schreiben Sie uns." },
};

/** Cena v eurách, bez zbytočných desatinných núl. */
const eura = (n: number, lang: Lang) =>
  new Intl.NumberFormat(lang === "en" ? "en-GB" : "sk-SK",
    { style: "currency", currency: "EUR", minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);

/** Kľúč okna pre jedného agenta. Opakované kliknutie tak nevytvorí
 *  druhú objednávku — server podľa neho nájde tú istú. */
function kluc(id: string): string {
  const k = `dnabs-agent-${id}`;
  try {
    const u = sessionStorage.getItem(k);
    if (u) return u;
    const novy = (globalThis.crypto?.randomUUID?.() ?? `k${Date.now()}${Math.random()}`).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64);
    sessionStorage.setItem(k, novy);
    return novy;
  } catch { return ""; }
}

function Riadok({ a, lang, platby, naDopyt }: { a: Agent; lang: Lang; platby: boolean; naDopyt: (nazov: string) => void }) {
  const [caka, setCaka] = useState(false);
  const [chyba, setChyba] = useState("");
  const nazov = a.nazov[lang];

  const kup = async () => {
    if (caka) return;
    setCaka(true); setChyba("");
    try {
      const r = await fetch("/api/agenti/objednavky", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agent: a.id, kluc: kluc(a.id) }),
      });
      if (!r.ok) throw new Error(((await r.json().catch(() => null)) as { error?: string } | null)?.error ?? OBSAH.chyba[lang]);
      trackLead({ formLocation: "agenti", sluzba: `agent-${a.id}`, leadId: null, email: "", phone: "" });
      window.location.assign(((await r.json()) as { url: string }).url);
    } catch (e) { setChyba((e as Error).message); setCaka(false); }
  };

  return (
    <article className={styles.riadok}>
      <span className={styles.ikona} aria-hidden>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d={a.ikona} />
        </svg>
      </span>

      <div className={styles.text}>
        <h3 className={styles.nazov}>{nazov}</h3>
        <p className={styles.veta}>{a.veta[lang]}</p>
        {/* Čo k tomu potrebujeme, v jednom riadku — aby to človek vedel
            dopredu, ale nezaberalo to pol karty. */}
        <p className={styles.treba}>
          <b>{OBSAH.treba[lang]}:</b> {a.treba.map((x) => x[lang]).join(" · ")}
        </p>
      </div>

      {/* Popis vľavo, číslo vpravo — tak sedia sumy všetkých agentov
          na jednej hrane a cena sa dá porovnať očami. */}
      <div className={styles.cena}>
        <i>{OBSAH.nastavenie[lang]}</i><b>{eura(sDph(a.nastavenie), lang)}</b>
        <i>{OBSAH.mesacne[lang]}</i><b className={styles.mesacne}>{eura(sDph(a.mesacne), lang)}<small>/mes</small></b>
        <span className={styles.sDph}>{OBSAH.sDph[lang]} · {a.spustenie[lang].toLowerCase()}</span>
      </div>

      <div className={styles.akcia}>
        {platby
          ? <button type="button" className={styles.tlacidlo} disabled={caka} onClick={kup}>
              {caka ? OBSAH.otvaram[lang] : OBSAH.kupit[lang]}{!caka && <span aria-hidden>→</span>}
            </button>
          : <a href="#kontakt" className={styles.tlacidlo} onClick={() => naDopyt(nazov)}>
              {OBSAH.dopyt[lang]} <span aria-hidden>→</span>
            </a>}
        {chyba && <p className={styles.zle} role="alert">{chyba}</p>}
      </div>
    </article>
  );
}

export default function Agenti({ platby = false }: { platby?: boolean }) {
  const { lang } = useLanguage();

  /* Keď sa platiť nedá, kliknutie aspoň predvyplní správu v kontaktnom
     formulári — človek nemusí znova písať, o ktorého agenta mu ide. */
  const naDopyt = (nazov: string) => {
    const pole = document.querySelector<HTMLTextAreaElement>("#kontakt textarea");
    if (!pole || pole.value.trim()) return;
    const uvod: Preklad = { sk: "Mám záujem o: ", cs: "Mám zájem o: ", en: "I'm interested in: ", hu: "Érdekel: ", de: "Ich interessiere mich für: " };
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

        <div className={styles.zoznam}>
          {AGENTI.map((a) => (
            <Reveal key={a.id}>
              <Riadok a={a} lang={lang} platby={platby} naDopyt={naDopyt} />
            </Reveal>
          ))}
        </div>

        <p className={styles.poznamka}>
          {OBSAH.poznamka[lang]}
          {platby && <>{" "}{OBSAH.suhlas[lang]}<a href="/obchodne-podmienky" target="_blank" rel="noopener">{OBSAH.podmienky[lang]}</a>.</>}
        </p>
      </div>
    </section>
  );
}
