"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PRIKLADY, TEXTY, VZOR } from "@/data/webZPromptu";
import { trackStavitel } from "@/lib/analytics";
import { useLanguage } from "@/lib/i18n";
import { zapamatajNavrh } from "@/lib/stavitel/moje";
import type { Stav } from "@/lib/stavitel/typy";
import type { Obsah } from "@/lib/stavitel/zPromptu";
import s from "./WebZPromptu.module.css";

/* ── WEB Z PÁR VIET ──────────────────────────────────────────────────
   Jedno veľké pole. Človek napíše, čo robí, pridá fotky a logo a dostane
   sa rovno na náhľad svojho webu (/navrh/[id]), kde ho môže kúpiť.

   Fotky sa zmenšia a vložia do webu tu v prehliadači, na generovanie
   odchádza len text. Nástroje staviteľa sa načítajú až pri písaní, aby
   úvodná stránka neťahala kód, ktorý väčšina návštevníkov nepotrebuje.
   ─────────────────────────────────────────────────────────────────── */
const NAJVIAC = 8;
const MAX_JSON = 3_800_000;
const nastroje = () => import("@/lib/stavitel/zPromptu");
type Fotka = { subor: File; url: string };
class Chyba extends Error {}

export default function WebZPromptu({ h1 = false }: { h1?: boolean }) {
  const { lang } = useLanguage();
  const t = TEXTY[lang];
  const router = useRouter();
  const [text, setText] = useState("");
  const [obsah, setObsah] = useState<Obsah | null>(null);
  const [fotky, setFotky] = useState<Fotka[]>([]);
  const [logo, setLogo] = useState<Fotka | null>(null);
  const [nazov, setNazov] = useState("");
  const [pytaNazov, setPytaNazov] = useState(false);
  const [nad, setNad] = useState(false);
  const [krok, setKrok] = useState(0);
  const [chyba, setChyba] = useState("");
  const pole = useRef<HTMLTextAreaElement>(null), poleNazov = useRef<HTMLInputElement>(null);
  const vFotky = useRef<HTMLInputElement>(null), vLogo = useRef<HTMLInputElement>(null);
  const bezi = useRef(false);

  /* Čo sme z textu pochopili. Svetielka pod poľom tým napovedajú, čo
     ešte doplniť. */
  useEffect(() => {
    let plati = true;
    const c = setTimeout(() => {
      if (!text.trim()) { setObsah(null); return; }
      void nastroje().then((m) => { if (plati) setObsah(m.precitajPrompt(text)); }, () => {});
    }, 350);
    return () => { plati = false; clearTimeout(c); };
  }, [text]);

  /* Návrat šípkou späť: prehliadač môže vrátiť stránku aj s bežiacim stavom. */
  useEffect(() => {
    const f = (e: PageTransitionEvent) => { if (e.persisted) { bezi.current = false; setKrok(0); } };
    window.addEventListener("pageshow", f);
    return () => window.removeEventListener("pageshow", f);
  }, []);

  const ma = [Boolean(obsah?.nazov || nazov.trim()), Boolean(obsah?.mesto), Boolean(obsah?.sluzby.length), Boolean(obsah?.telefon || obsah?.email || obsah?.instagram), Boolean(obsah?.farby)];
  const vloz = (x: string) => { setText(x); setChyba(""); setPytaNazov(false); pole.current?.focus(); };
  const vlozVzor = () => {
    vloz(VZOR);
    /* Prvé miesto na vyplnenie sa rovno označí, stačí písať. */
    requestAnimationFrame(() => { const i = VZOR.indexOf("["); pole.current?.setSelectionRange(i, VZOR.indexOf("]") + 1); });
  };
  const pridaj = (subory: File[]) => {
    const obr = subory.filter((f) => f.type.startsWith("image/")), miesto = NAJVIAC - fotky.length;
    setChyba(obr.length > miesto ? t.limit : "");
    setFotky((p) => [...p, ...obr.slice(0, Math.max(0, miesto)).map((subor) => ({ subor, url: URL.createObjectURL(subor) }))]);
  };

  const vytvor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bezi.current) return;
    if (text.replace(/\[[^\]]*\]/g, "").trim().length < 10) { setChyba(t.kratke); pole.current?.focus(); return; }
    bezi.current = true; setChyba(""); setKrok(1);
    try {
      const m = await nastroje();
      if (!m.precitajPrompt(text).nazov && !nazov.trim()) {
        setPytaNazov(true); setKrok(0); bezi.current = false;
        requestAnimationFrame(() => poleNazov.current?.focus());
        return;
      }
      trackStavitel("stavitel_prompt", { fotky: fotky.length, logo: logo ? 1 : 0 });
      const posli = async (url: string, telo: string) => {
        const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: telo });
        const d = (await r.json().catch(() => null)) as Record<string, unknown> | null;
        if (!r.ok || !d) throw new Chyba(typeof d?.error === "string" ? d.error : t.chyba);
        return d;
      };
      const d = await posli("/api/stavitel/generuj", JSON.stringify({ prompt: text, nazov: nazov.trim() }));
      setKrok(2);
      const [{ zmensi }, { vlozVzoroveFotky }] = await Promise.all([import("@/lib/stavitel/lokalne"), import("@/lib/stavitel/koncepty")]);
      const zaklad = d.stav as Stav;
      let telo = "";
      /* Keď sú fotky spolu priveľké, zmenšia sa ešte raz. */
      for (const strana of [1300, 900]) {
        const [obrazky, l] = await Promise.all([
          Promise.all(fotky.map((f) => zmensi(f.subor, strana).catch((x: Error) => { throw new Chyba(`${f.subor.name}: ${x.message}`); }))),
          logo ? zmensi(logo.subor, 480).catch((x: Error) => { throw new Chyba(`${logo.subor.name}: ${x.message}`); }) : "",
        ]);
        const stav = m.vlozFotky(zaklad, obrazky, l);
        telo = JSON.stringify({ stav: await vlozVzoroveFotky(stav).catch(() => stav) });
        if (telo.length < MAX_JSON) break;
      }
      if (telo.length >= MAX_JSON) throw new Chyba(t.velkeFotky);
      setKrok(3);
      const n = (await posli("/api/stavitel/navrhy", telo)) as { id: string; kluc: string };
      zapamatajNavrh(n);
      trackStavitel("stavitel_prompt_hotovo", { odbor: zaklad.odbor, ai: d.ai ? 1 : 0 });
      router.push(`/navrh/${n.id}`);
    } catch (x) { setChyba(x instanceof Chyba ? x.message : t.chyba); setKrok(0); bezi.current = false; }
  };

  const H = h1 ? "h1" : "h2";
  return (
    <section id="web-z-textu" className={`${h1 ? "" : "fig-section"} ${s.sekcia}`} data-samostatne={h1 || undefined}>
      <div className={h1 ? undefined : "fig-inner"}>
        <div className={s.hlava}>
          <p className="fig-label">{t.stitok}</p>
          <H className={`fig-title ${s.nadpis}`}>{t.nadpis}</H>
          <p className={s.sub}>{t.sub}</p>
        </div>

        <form className={s.karta} onSubmit={vytvor} data-nad={nad || undefined} aria-busy={krok > 0}
          onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setNad(true); } }} onDragLeave={() => setNad(false)}
          onDrop={(e) => { if (!e.dataTransfer.files.length) return; e.preventDefault(); setNad(false); pridaj([...e.dataTransfer.files]); }}>
          <fieldset disabled={krok > 0} className={s.obsah}>
            <div className={s.priklady}>
              <button type="button" className={s.vzor} onClick={vlozVzor}>{t.vzor}</button>
              <span>{t.priklady}</span>
              {PRIKLADY.map(([n, x]) => <button key={n} type="button" onClick={() => vloz(x)}>{n}</button>)}
            </div>
            <label htmlFor="wp-text" className={s.skryte}>{t.pole}</label>
            <textarea id="wp-text" ref={pole} value={text} maxLength={3000} rows={6} placeholder={PRIKLADY[0][1]}
              aria-describedby={chyba ? "wp-chyba" : "wp-napoveda"} onChange={(e) => { setText(e.target.value); setChyba(""); }} />

            <ul className={s.ma} id="wp-napoveda" aria-label={t.napoveda}>
              {t.ma.map((n, i) => <li key={n} data-je={ma[i] || undefined}><i aria-hidden />{n}</li>)}
              <li className={s.rada}>{t.napoveda}</li>
            </ul>

            {(fotky.length > 0 || logo) && <div className={s.nahlady}>
              {logo && <figure className={s.jeLogo}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logo.url} alt="Logo" /><button type="button" aria-label={`${t.odober}: logo`} onClick={() => { URL.revokeObjectURL(logo.url); setLogo(null); }}>×</button></figure>}
              {fotky.map((f, i) => <figure key={f.url}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.url} alt={f.subor.name} /><button type="button" aria-label={`${t.odober}: ${f.subor.name}`} onClick={() => { URL.revokeObjectURL(f.url); setFotky((p) => p.filter((_, k) => k !== i)); }}>×</button></figure>)}
            </div>}

            {pytaNazov && <label className={s.nazov}>{t.nazov}
              <input ref={poleNazov} value={nazov} maxLength={80} autoComplete="organization" required onChange={(e) => setNazov(e.target.value)} /><small>{t.nazovPomoc}</small></label>}

            <div className={s.spodok}>
              <div className={s.subory}>
                <button type="button" onClick={() => vFotky.current?.click()} title={t.fotkyPopis}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9h.1" /></svg>
                  {t.fotky}{fotky.length > 0 && <b>{fotky.length}</b>}</button>
                <button type="button" onClick={() => vLogo.current?.click()}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 8v8M8 12h8" /></svg>
                  {t.logo}</button>
                <small>{t.fotkyPopis}</small>
              </div>
              <button type="submit" className={s.hlavne} data-cursor="cta">{krok ? `${t.kroky[krok - 1]}…` : t.tlacidlo}</button>
            </div>
            {krok > 0 && <ol className={s.priebeh} role="status">{t.kroky.map((k, i) => <li key={k} data-stav={i + 1 < krok ? "hotovo" : i + 1 === krok ? "teraz" : undefined}>{k}</li>)}</ol>}
            {chyba && <p id="wp-chyba" className={s.chyba} role="alert">{chyba}</p>}
          </fieldset>
          <input ref={vFotky} type="file" accept="image/*" multiple hidden onChange={(e) => { pridaj([...(e.target.files ?? [])]); e.target.value = ""; }} />
          <input ref={vLogo} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) setLogo({ subor: f, url: URL.createObjectURL(f) }); }} />
        </form>
        <p className={s.pod}>{t.cena}{!h1 && <> {t.inak} <a href="/stavitel#navrhy">{t.inakOdkaz}</a></>}</p>
      </div>
    </section>
  );
}
