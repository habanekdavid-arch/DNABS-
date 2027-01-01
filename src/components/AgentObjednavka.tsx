"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { sDph, type Agent } from "@/data/agenti";
import { trackLead } from "@/lib/analytics";
import { useLanguage, type Preklad } from "@/lib/i18n";
import type { Lang } from "@/lib/jazyky";
import s from "./AgentObjednavka.module.css";

/* ── OBJEDNÁVKA AGENTA ───────────────────────────────────────────────
   Jedno okno: čo kupuješ, koľko to stojí dnes, koľko mesačne, a
   formulár. Z neho ide človek rovno na platbu cez Stripe.

   Suma sa tu len ukazuje. Koľko sa naozaj strhne, počíta server
   z cenníka — z prehliadača ide len id agenta.
   ─────────────────────────────────────────────────────────────────── */

const T: Record<string, Preklad> = {
  objednat: { sk: "Objednať", cs: "Objednat", en: "Order", hu: "Megrendelés", de: "Bestellen" },
  zavri: { sk: "Zavrieť", cs: "Zavřít", en: "Close", hu: "Bezárás", de: "Schließen" },
  dnes: { sk: "Dnes zaplatíte", cs: "Dnes zaplatíte", en: "You pay today", hu: "Ma fizetendő", de: "Heute zahlen Sie" },
  dnesPopis: {
    sk: "Jednorazové nastavenie a prvý mesiac naraz.",
    cs: "Jednorázové nastavení a první měsíc najednou.",
    en: "One-off setup and the first month together.",
    hu: "Az egyszeri beállítás és az első hónap egyben.",
    de: "Einmalige Einrichtung und erster Monat zusammen.",
  },
  potom: { sk: "Potom každý mesiac", cs: "Potom každý měsíc", en: "Then every month", hu: "Utána havonta", de: "Danach jeden Monat" },
  potomPopis: {
    sk: "Strhne sa kartou. Zrušiť sa dá kedykoľvek k nasledujúcemu mesiacu.",
    cs: "Strhne se kartou. Zrušit lze kdykoli k následujícímu měsíci.",
    en: "Charged to your card. Cancel any time, effective next month.",
    hu: "A kártyáról terheljük. Bármikor felmondható a következő hónaptól.",
    de: "Wird von der Karte abgebucht. Jederzeit zum Folgemonat kündbar.",
  },
  sDph: { sk: "s DPH", cs: "s DPH", en: "incl. VAT", hu: "áfával", de: "inkl. MwSt." },
  bezDph: { sk: "bez DPH", cs: "bez DPH", en: "excl. VAT", hu: "áfa nélkül", de: "zzgl. MwSt." },
  potrebujeme: { sk: "Aby sme mohli začať, budeme potrebovať", cs: "Abychom mohli začít, budeme potřebovat", en: "To get started we will need", hu: "A kezdéshez szükségünk lesz", de: "Zum Start brauchen wir" },
  meno: { sk: "Meno", cs: "Jméno", en: "Name", hu: "Név", de: "Name" },
  email: { sk: "E-mail", cs: "E-mail", en: "Email", hu: "E-mail", de: "E-Mail" },
  telefon: { sk: "Telefón", cs: "Telefon", en: "Phone", hu: "Telefon", de: "Telefon" },
  firma: { sk: "Firma", cs: "Firma", en: "Company", hu: "Cég", de: "Firma" },
  naFirmu: { sk: "Kupujem na firmu", cs: "Kupuji na firmu", en: "Buying as a company", hu: "Cégre vásárolok", de: "Kauf auf Firma" },
  nazovFirmy: { sk: "Názov firmy", cs: "Název firmy", en: "Company name", hu: "Cégnév", de: "Firmenname" },
  adresa: { sk: "Fakturačná adresa", cs: "Fakturační adresa", en: "Billing address", hu: "Számlázási cím", de: "Rechnungsadresse" },
  icDph: { sk: "IČ DPH, ak ste platiteľ", cs: "DIČ DPH, pokud jste plátce", en: "VAT ID, if registered", hu: "Közösségi adószám, ha van", de: "USt-IdNr., falls vorhanden" },
  poznamka: { sk: "Čo ešte potrebujeme vedieť?", cs: "Co ještě potřebujeme vědět?", en: "Anything else we should know?", hu: "Mit érdemes még tudnunk?", de: "Was sollten wir noch wissen?" },
  /* Súhlas je rozdelený na tri kusy, aby sa odkaz dal vložiť doprostred
     vety v každom jazyku zvlášť. */
  suhlasPred: { sk: "Súhlasím s ", cs: "Souhlasím s ", en: "I agree to ", hu: "Elfogadom ", de: "Ich stimme " },
  podmienky: { sk: "obchodnými podmienkami", cs: "obchodními podmínkami", en: "the terms", hu: "az általános feltételeket", de: "den Geschäftsbedingungen" },
  suhlasPo: { sk: " a so spracovaním údajov kvôli objednávke.", cs: " a se zpracováním údajů kvůli objednávce.", en: " and to my data being processed for this order.", hu: " és az adataim kezelését a megrendeléshez.", de: " und der Datenverarbeitung für diese Bestellung zu." },
  zaplatit: { sk: "Objednať a zaplatiť", cs: "Objednat a zaplatit", en: "Order and pay", hu: "Megrendelés és fizetés", de: "Bestellen und zahlen" },
  otvaram: { sk: "Otváram platbu…", cs: "Otevírám platbu…", en: "Opening payment…", hu: "Fizetés megnyitása…", de: "Zahlung wird geöffnet…" },
  stripe: { sk: "Platí sa kartou cez Stripe. Údaje o karte nevidíme.", cs: "Platí se kartou přes Stripe. Údaje o kartě nevidíme.", en: "Paid by card through Stripe. We never see your card details.", hu: "Kártyás fizetés a Stripe-on keresztül. A kártyaadatokat nem látjuk.", de: "Zahlung per Karte über Stripe. Wir sehen Ihre Kartendaten nie." },
  radsejOtazka: { sk: "Radšej sa najprv spýtam", cs: "Raději se nejdřív zeptám", en: "I'd rather ask first", hu: "Inkább előbb kérdezek", de: "Ich frage lieber zuerst" },
  chyba: { sk: "Niečo sa pokazilo. Skús to znova.", cs: "Něco se pokazilo. Zkus to znovu.", en: "Something went wrong. Please try again.", hu: "Valami hiba történt. Próbáld újra.", de: "Etwas ist schiefgelaufen. Bitte erneut versuchen." },
  spojenie: { sk: "Nepodarilo sa spojiť so serverom. Skontroluj internet a skús to znova.", cs: "Nepodařilo se spojit se serverem. Zkontroluj internet a zkus to znovu.", en: "Could not reach the server. Check your connection and try again.", hu: "Nem sikerült elérni a szervert. Ellenőrizd a kapcsolatot.", de: "Server nicht erreichbar. Verbindung prüfen und erneut versuchen." },
};

const eura = (n: number, lang: Lang) =>
  new Intl.NumberFormat(lang === "en" ? "en-GB" : "sk-SK",
    { style: "currency", currency: "EUR", minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);

/** Náhodný kľúč okna. Opakované odoslanie toho istého okna (dvojklik,
 *  pomalá sieť) vytvorí na serveri stále tú istú objednávku a platbu. */
const novyKluc = () => (globalThis.crypto?.randomUUID?.() ?? `k${Date.now()}${Math.random()}`).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64);

export default function AgentObjednavka({ a, zavri }: { a: Agent; zavri: () => void }) {
  const { lang } = useLanguage();
  const r = useRef<HTMLDialogElement>(null);
  const bezi = useRef(false);
  const [kluc] = useState(novyKluc);
  const [naFirmu, setNaFirmu] = useState(false);
  const [caka, setCaka] = useState(false);
  const [chyba, setChyba] = useState("");

  useEffect(() => { const d = r.current; d?.showModal(); return () => d?.close(); }, []);

  const dnes = sDph(a.nastavenie) + sDph(a.mesacne);

  const odosli = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (bezi.current) return;
    bezi.current = true;
    const d = new FormData(e.currentTarget), t = (k: string) => String(d.get(k) ?? "").trim();
    setCaka(true); setChyba("");
    try {
      let odpoved: Response;
      try {
        odpoved = await fetch("/api/agenti/objednavky", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kluc, agent: a.id, meno: t("meno"), email: t("email"), telefon: t("telefon"),
            firma: t("firma"), poznamka: t("poznamka"), website: t("website"), suhlas: d.get("suhlas") === "on",
            naFirmu, firmaNazov: naFirmu ? t("firmaNazov") : "", firmaAdresa: naFirmu ? t("firmaAdresa") : "",
            ico: naFirmu ? t("ico") : "", dic: naFirmu ? t("dic") : "", icDph: naFirmu ? t("icDph") : "",
          }),
        });
      } catch { throw new Error(T.spojenie[lang]); }
      if (!odpoved.ok) throw new Error(((await odpoved.json().catch(() => null)) as { error?: string } | null)?.error ?? T.chyba[lang]);
      trackLead({ formLocation: "agenti", sluzba: `agent-${a.id}`, leadId: null, email: t("email"), phone: t("telefon") });
      window.location.assign(((await odpoved.json()) as { url: string }).url);
    } catch (x) { setChyba((x as Error).message); setCaka(false); bezi.current = false; }
  };

  return (
    <dialog ref={r} className={s.dialog} aria-label={`${T.objednat[lang]}: ${a.nazov[lang]}`}
      onCancel={(e) => { e.preventDefault(); zavri(); }} onClick={(e) => { if (e.target === r.current) zavri(); }}>
      <div className={s.telo}>
        <div className={s.hlava}>
          <h2>{a.nazov[lang]}</h2>
          <button type="button" className={s.krizik} aria-label={T.zavri[lang]} onClick={zavri}>✕</button>
        </div>

        <div className={s.suhrn}>
          <div className={s.riadok}>
            <span>{T.dnes[lang]}<small>{T.dnesPopis[lang]}</small></span>
            <b>{eura(dnes, lang)}<i>{T.sDph[lang]}</i></b>
          </div>
          <div className={s.riadok}>
            <span>{T.potom[lang]}<small>{T.potomPopis[lang]}</small></span>
            <b>{eura(sDph(a.mesacne), lang)}<i>{T.sDph[lang]}</i></b>
          </div>
          <p className={s.bez}>
            {eura(a.nastavenie, lang)} + {eura(a.mesacne, lang)} {T.bezDph[lang]}
          </p>
        </div>

        <div className={s.treba}>
          <div className={s.podnadpis}>{T.potrebujeme[lang]}</div>
          <ul>{a.treba.map((x, i) => <li key={i}>{x[lang]}</li>)}</ul>
          {a.strop && <p className={s.strop}>{a.strop[lang]}</p>}
        </div>

        <form onSubmit={odosli} className={s.formular}>
          <div className={s.dvojpole}>
            <label>{T.meno[lang]}<input name="meno" required minLength={2} autoComplete="name" /></label>
            <label>{T.email[lang]}<input name="email" type="email" required autoComplete="email" /></label>
            <label>{T.telefon[lang]}<input name="telefon" type="tel" required autoComplete="tel" /></label>
            <label>{T.firma[lang]}<input name="firma" maxLength={160} autoComplete="organization" /></label>
          </div>
          <label className={s.prepinac}>
            <input type="checkbox" checked={naFirmu} onChange={(e) => setNaFirmu(e.target.checked)} />
            <span>{T.naFirmu[lang]}</span>
          </label>
          {naFirmu && <>
            <label>{T.nazovFirmy[lang]}<input name="firmaNazov" required maxLength={160} autoComplete="organization" /></label>
            <label>{T.adresa[lang]}<input name="firmaAdresa" required maxLength={240} autoComplete="street-address" /></label>
            <div className={s.dvojpole}>
              <label>IČO<input name="ico" required inputMode="numeric" maxLength={20} /></label>
              <label>DIČ<input name="dic" maxLength={20} /></label>
              <label>{T.icDph[lang]}<input name="icDph" maxLength={20} placeholder="SK…" /></label>
            </div>
          </>}
          <label>{T.poznamka[lang]}<textarea name="poznamka" rows={3} maxLength={2000} /></label>
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className={s.skryte} />
          <label className={s.prepinac}>
            <input name="suhlas" type="checkbox" required />
            <span>{T.suhlasPred[lang]}<a href="/obchodne-podmienky" target="_blank" rel="noopener">{T.podmienky[lang]}</a>{T.suhlasPo[lang]}</span>
          </label>
          <button className={s.hlavne} disabled={caka}>
            {caka ? T.otvaram[lang] : `${T.zaplatit[lang]} ${eura(dnes, lang)}`}
          </button>
        </form>

        <p className={s.drobne}>{T.stripe[lang]}</p>
        <a className={s.odkaz} href="#kontakt" onClick={zavri}>{T.radsejOtazka[lang]}</a>
        {chyba && <p className={s.zle} role="alert">{chyba}</p>}
      </div>
    </dialog>
  );
}
