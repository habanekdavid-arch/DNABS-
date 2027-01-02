"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import AmbientBlobs from "@/components/AmbientBlobs";
import { Ozdoby } from "@/components/Dekoracie";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import { trackStavitel } from "@/lib/analytics";
import { KONCEPTY_HLAVNE, koncept, vlozVzoroveFotky, zostav } from "@/lib/stavitel/koncepty";
import { ODBORY, odbor } from "@/lib/stavitel/odbory";
import { precitajStart } from "@/lib/stavitel/start";
import { tema } from "@/lib/stavitel/temy";
import type { Stav } from "@/lib/stavitel/typy";
import Nahlad from "./Nahlad";
import WebZPromptu from "@/components/WebZPromptu";
import u from "./Uvod.module.css";

/* ── VÝBER NÁVRHU ────────────────────────────────────────────────────
   Prvá obrazovka staviteľa. Kto prišiel z úvodky, má názov firmy aj
   odbor už vyplnené a rovno vidí tri hotové weby so svojím názvom.
   Kto prišiel priamo, vyplní tie isté dva údaje a potom to isté.

   Po kliknutí na „Chcem tento“ sa hneď otvorí editor — medzi tým nie
   je žiadna ďalšia obrazovka.

   Celý starý úvod staviteľa (štrnásť konceptov, štýly, ciele) nikam
   nezmizol, je pod odkazom „Ukázať všetky návrhy“.
   ─────────────────────────────────────────────────────────────────── */

/** Najčastejšie odbory ako veľké tlačidlá. Zvyšok je pod „Ďalšie odbory“. */
const HLAVNE = ["kadernictvo", "salon", "gastro", "upratovanie", "remeselnik", "autoservis", "fitness", "obchod", "ine"];
const IKONY: Record<string, string> = {
  kadernictvo: "M6 4l10 12M18 4L8 16M6.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM17.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  salon: "M12 20c-4 0-7-3-7-6 2-1 4-.5 5 .5 0-3 1-6 2-8.5 1 2.5 2 5.5 2 8.5 1-1 3-1.5 5-.5 0 3-3 6-7 6z",
  gastro: "M4 7h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 8h2a2 2 0 0 1 0 4h-2M3 21h14",
  upratovanie: "M5 8h14l-1.5 12h-11zM9 8V5.5a3 3 0 0 1 6 0V8M5 12h14",
  remeselnik: "M4 20l8-8M12 12l3-3a4 4 0 1 1 5-5l-3 3 2 2 3-3a4 4 0 0 1-5 5l-3 3",
  autoservis: "M4 16v-3l2-5h12l2 5v3H4zM7 19v-3M17 19v-3M7.5 13h.5M16 13h.5",
  fitness: "M4 9v6M7 6.5v11M17 6.5v11M20 9v6M7 12h10",
  obchod: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2",
  ine: "M6 12h.5M12 12h.5M18 12h.5",
};
/** Keď odbor nemá vlastné koncepty, doplnia sa témy, ktoré sa od seba
 *  na prvý pohľad líšia — nie dve svetlé minimalistické za sebou. */
const ZALOHA = ["cisty", "smely", "nocny", "redakcny", "jemny", "remeselny", "hravy", "technicky"];

/** Tri vzhľady pre daný odbor: najprv jeho hotové koncepty, potom témy. */
function triNavrhy(odborId: string): string[] {
  const vlastne = KONCEPTY_HLAVNE.filter((k) => k.odbor === odborId).map((k) => k.id);
  return [...new Set([...vlastne, odbor(odborId).tema, ...ZALOHA])].slice(0, 3);
}

type Props = {
  naHotovo: (s: Stav) => void;
  naVsetky: () => void;
  rozrobene: string | null;
  naPokracuj: () => void;
};

export default function Vyber({ naHotovo, naVsetky, rozrobene, naPokracuj }: Props) {
  /* Štart z úvodky sa dá prečítať až v prehliadači, preto až v efekte —
     inak by sa prvý render na serveri a v prehliadači rozchádzali. */
  const [nacitane, setNacitane] = useState(false);
  const [nazov, setNazov] = useState("");
  const [odborId, setOdborId] = useState("");
  const [navrhy, setNavrhy] = useState(false);
  const [chyba, setChyba] = useState(false);
  const [ide, setIde] = useState("");
  const pole = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const s = precitajStart();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (s?.nazov) { setNazov(s.nazov); setOdborId(s.odbor || "ine"); setNavrhy(true); }
    setNacitane(true);
    trackStavitel("stavitel_start", { zdroj: s?.nazov ? "uvodka" : "priamo" });
  }, []);

  const trojica = useMemo(() => {
    if (!navrhy) return [];
    const o = odborId || "ine";
    return triNavrhy(o).map((t) => {
      const k = koncept(t);
      return { tema: t, stav: zostav({ odbor: o, nazov, mesto: "", telefon: "", email: "", ciel: k?.ciel ?? odbor(o).ciel, tema: t }) };
    });
  }, [navrhy, odborId, nazov]);

  const ukazNavrhy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nazov.trim()) { setChyba(true); pole.current?.focus(); return; }
    setNavrhy(true);
  };

  const vyber = (t: string, stav: Stav, poradie: number) => {
    setIde(t);
    trackStavitel("stavitel_navrh_vybrany", { navrh: t, poradie, odbor: odborId || "ine" });
    void vlozVzoroveFotky(stav).then(naHotovo, () => naHotovo(stav));
  };

  const pokracovanie = rozrobene !== null && (
    <div className={u.rozrobene}>
      <span><i className="fig-dioda" aria-hidden />Rozrobený web <b>{rozrobene}</b></span>
      <button type="button" className="fig-cta" onClick={naPokracuj}>Pokračovať →</button>
    </div>
  );

  return (
    <div className={u.uvod}>
      <Ozdoby />
      <Nav />
      <main id="top">
        <section className={u.rychly}>
          <AmbientBlobs />
          <div className={u.rychlyVnutro}>
            {!nacitane ? <p className={u.caka} role="status">Pripravujem návrhy…</p>
              : navrhy ? (<>
                <header className={u.rychlyHlava}>
                  <h1>Vyber si, ktorý sa ti páči</h1>
                  <p>Tri hotové weby pre <b>{nazov || "tvoju firmu"}</b>. Po výbere zmeníš čokoľvek — texty, farby aj fotky.</p>
                </header>
                {pokracovanie}
                <ul className={u.pas} aria-label="Návrhy webu">
                  {trojica.map(({ tema: t, stav }, i) => (
                    <li key={t} className={u.navrh}>
                      <div className={u.navrhHlava}><span>{String(i + 1).padStart(2, "0")} / {tema(t).nazov}</span></div>
                      <div className={u.navrhPlatno}><Nahlad stav={stav} zariadenie="pocitac" nehybny /></div>
                      <p className={u.navrhPopis}>{tema(t).popis}</p>
                      <button type="button" className={u.navrhTl} disabled={Boolean(ide)} onClick={() => vyber(t, stav, i + 1)} data-cursor="cta">
                        {ide === t ? "Otváram…" : "Chcem tento"}
                      </button>
                    </li>
                  ))}
                </ul>
                <div className={u.rychlySpodok}>
                  <button type="button" className={u.textovy} onClick={naVsetky}>Ukázať všetky návrhy</button>
                  <button type="button" className={u.textovy} onClick={() => setNavrhy(false)}>Zmeniť názov alebo odbor</button>
                </div>
              </>) : (<>
                <WebZPromptu h1 />
                <header className={u.rychlyHlava}>
                  <h2 id="navrhy">Alebo si vyber z hotových návrhov</h2>
                  <p>Napíš názov firmy a vyber, čomu sa venuješ. Tri hotové návrhy uvidíš hneď. Zadarmo a bez registrácie.</p>
                </header>
                {pokracovanie}
                <form className={u.rychlyFormular} onSubmit={ukazNavrhy}>
                  <label className={u.rychlePole} htmlFor="v-nazov">
                    <span>Názov firmy</span>
                    <input id="v-nazov" ref={pole} value={nazov} maxLength={80} autoComplete="organization" placeholder="Kvety Lipa"
                      aria-describedby={chyba ? "v-chyba" : undefined}
                      onChange={(e) => { setNazov(e.target.value); setChyba(false); }} />
                  </label>
                  {chyba && <p id="v-chyba" className={u.rychlaChyba} role="alert">Napíš názov firmy, nech ho hneď uvidíš na webe.</p>}
                  <fieldset className={u.rychleOdbory}>
                    <legend>Čomu sa venuješ?</legend>
                    <div className={u.rychleDlazdice}>
                      {HLAVNE.map((id) => (
                        <button key={id} type="button" aria-pressed={id === odborId} onClick={() => setOdborId(id)}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={IKONY[id]} /></svg>
                          {odbor(id).nazov}
                        </button>
                      ))}
                    </div>
                    <details className={u.dalsie}>
                      <summary>Ďalšie odbory</summary>
                      <div className={u.rychleStitky}>
                        {ODBORY.filter((o) => !HLAVNE.includes(o.id)).map((o) => (
                          <button key={o.id} type="button" aria-pressed={o.id === odborId} onClick={() => setOdborId(o.id)}>{o.nazov}</button>
                        ))}
                      </div>
                    </details>
                  </fieldset>
                  <button type="submit" className={u.rychleTl} data-cursor="cta">Ukáž mi môj web →</button>
                  <p className={u.rychlaCena}>Web 500 € bez DPH, 615 € s DPH. Platíš, až keď si návrh vyberieš.</p>
                  <button type="button" className={u.textovy} onClick={naVsetky}>Ukázať všetky návrhy</button>
                </form>
              </>)}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
