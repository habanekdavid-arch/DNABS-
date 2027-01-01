"use client";

import { useMemo, useState } from "react";
import { rady as radyKrokov } from "@/lib/stavitel/asistent";
import { nastav } from "@/lib/stavitel/cesta";
import { kontrast } from "@/lib/stavitel/farby";
import { SCHEMA } from "@/lib/stavitel/schema";
import { PALETY, PISMA, pismo } from "@/lib/stavitel/temy";
import { MOTIVY, type Sekcia, type Stav, type Styl } from "@/lib/stavitel/typy";
import Asistent from "./Asistent";
import { Farba, Ik, Posuvnik, Riadok, VyberPisma, chybaEmailu, chybaTelefonu } from "./Prvky";
import { PanelHodiny, type Uprav } from "./Panely";
import s from "./Stavitel.module.css";

/* ── PÄŤ KROKOV K HOTOVÉMU WEBU ──────────────────────────────────────
   Laik nemá hľadať v kartách, čo kde je. Prejde päť krátkych krokov a
   pri každom vidí svoj web. Každý krok sa dá preskočiť a objednať sa
   dá kedykoľvek, aj keď web nie je hotový.

   Všetko ostatné — poradie častí, rozloženia, kalkulačka, Google,
   jazyky, sťahovanie — ostalo, len je pod jedným tlačidlom
   „Viac možností“ v päte panela.
   ─────────────────────────────────────────────────────────────────── */

export const POCET_KROKOV = 5;
export const NAZVY_KROKOV = ["Úvod", "Ponuka", "Obrázky", "Vzhľad", "Kontakt"] as const;

/** Časť webu, na ktorú sa má náhľad pri tomto kroku posunúť. */
export function sekciaKroku(stav: Stav, krok: number): string {
  const najdi = (...typy: Sekcia["typ"][]) => stav.sekcie.find((x) => typy.includes(x.typ) && !x.skryta)?.id ?? "";
  if (krok === 2) return najdi("sluzby", "cennik", "kalkulacka", "rezervacia");
  if (krok === 3) return obrazky(stav)[0]?.sekcia ?? najdi("galeria", "onas");
  if (krok === 5) return najdi("kontakt");
  return najdi("hero");
}

/* ── Miesta na fotku ─────────────────────────────────────────────── */
type Miesto = { cesta: string; sekcia: string; nazov: string; hodnota: string };

/** Všetky miesta, kam na webe patrí obrázok. Zo zoznamov berieme prvé
 *  tri — galériu s dvadsiatimi fotkami nemá zmysel vypisovať do panela,
 *  tie sa menia kliknutím priamo vo webe. */
function obrazky(stav: Stav): Miesto[] {
  const von: Miesto[] = [];
  for (const x of stav.sekcie) {
    if (x.skryta) continue;
    const sch = SCHEMA[x.typ];
    for (const p of sch.polia) {
      if (p.typ !== "obrazok") continue;
      von.push({ cesta: `${x.id}.data.${p.k}`, sekcia: x.id, nazov: `${sch.nazov}: ${p.nazov.toLowerCase()}`, hodnota: String(x.data[p.k] ?? "") });
    }
    for (const z of sch.zoznamy) {
      const pole = z.polia.find((p) => p.typ === "obrazok");
      if (!pole) continue;
      x.zoznamy[z.k].slice(0, 3).forEach((p, i) => {
        von.push({ cesta: `${x.id}.zoznamy.${z.k}.${i}.${pole.k}`, sekcia: x.id, nazov: `${sch.nazov}: ${String(p.nazov || p.popis || i + 1)}`, hodnota: String(p[pole.k] ?? "") });
      });
    }
  }
  return von.slice(0, 12);
}

type Props = {
  stav: Stav;
  uprav: Uprav;
  krok: number;
  naKrok: (k: number) => void;
  foto: (cesta: string) => void;
  objednaj: () => void;
  /** Po nevratne vyzerajúcej zmene: ponúkne „Vrátiť späť“ namiesto otázky „Naozaj?“. */
  poZmazani: (text: string) => void;
  naViac: () => void;
  /** Počet vecí, ktoré kontrola označila ako chybu. */
  chyb: number;
  naKontrolu: () => void;
};

export default function Kroky({ stav, uprav, krok, naKrok, foto, objednaj, poZmazani, naViac, chyb, naKontrolu }: Props) {
  /* Čo v ktorom kroku ešte chýba. Z toho žije asistent aj fajky v bodkách. */
  const rady = useMemo(() => radyKrokov(stav), [stav]);
  return (
    <section className={s.sprievodca} aria-label="Krok za krokom">
      <div className={s.krokyHlava}>
        <h2>{NAZVY_KROKOV[krok - 1]}</h2>
        <span>Krok {krok} z {POCET_KROKOV}</span>
      </div>
      <nav className={s.bodky} aria-label="Kroky">
        {NAZVY_KROKOV.map((n, i) => (
          <button key={n} type="button" data-hotovo={rady[i].hotovo ? "" : undefined} aria-current={i + 1 === krok ? "step" : undefined}
            aria-label={`Krok ${i + 1} z ${POCET_KROKOV}: ${n}${rady[i].hotovo ? ", hotový" : ""}`} onClick={() => naKrok(i + 1)}>
            <i aria-hidden>{rady[i].hotovo ? "✓" : i + 1}</i><span>{n}</span>
          </button>
        ))}
      </nav>
      <Asistent rady={rady} krok={krok} nazvy={NAZVY_KROKOV} naKrok={naKrok} objednaj={objednaj} />

      <div className={s.krokTelo}>
        {krok === 1 && <KrokUvod stav={stav} uprav={uprav} />}
        {krok === 2 && <KrokPonuka stav={stav} uprav={uprav} poZmazani={poZmazani} naViac={naViac} />}
        {krok === 3 && <KrokObrazky stav={stav} uprav={uprav} foto={foto} poZmazani={poZmazani} />}
        {krok === 4 && <KrokVzhlad stav={stav} uprav={uprav} />}
        {krok === 5 && <KrokKontakt stav={stav} uprav={uprav} />}
        {krok === 5 && chyb > 0 && (
          <p className={s.rada}>Na webe sú ešte vzorové údaje ({chyb}). <button type="button" className={s.odkaz} onClick={naKontrolu}>Pozrieť, čo to je</button> — alebo ich doplníme spolu po objednaní.</p>
        )}
      </div>

      <div className={s.krokNoha}>
        <button type="button" className={s.vedlajsie} disabled={krok === 1} onClick={() => naKrok(krok - 1)}>← Späť</button>
        {krok < POCET_KROKOV
          ? <button type="button" className={s.hlavne} onClick={() => naKrok(krok + 1)}>Ďalej</button>
          : <button type="button" className={s.hlavne} onClick={objednaj}>Objednať web</button>}
      </div>
      {krok < POCET_KROKOV && <p className={s.rada}>Nič tu nemusíš vypĺňať — krok sa dá preskočiť a vrátiť sa kedykoľvek.</p>}
    </section>
  );
}

/* ── 1. Úvod ───────────────────────────────────────────────────────── */
function KrokUvod({ stav, uprav }: { stav: Stav; uprav: Uprav }) {
  const hero = stav.sekcie.find((x) => x.typ === "hero");
  const zmenHero = (k: string, h: string) => uprav((x) => nastav(x, `${hero!.id}.data.${k}`, h), `${hero!.id}.${k}`);
  return (<>
    <p className={s.rada}>Toto uvidí návštevník ako prvé.</p>
    <Riadok nazov="Názov firmy" id="k-nazov">
      <input id="k-nazov" value={stav.firma.nazov} maxLength={120} autoComplete="organization"
        onChange={(e) => uprav((x) => ({ ...x, firma: { ...x.firma, nazov: e.target.value } }), "firma.nazov")} />
    </Riadok>
    {hero && <>
      <Riadok nazov="Hlavný nadpis" pomoc="Slovo medzi *hviezdičkami* sa zvýrazní." id="k-nadpis">
        <textarea id="k-nadpis" rows={2} value={String(hero.data.nadpis ?? "")} onChange={(e) => zmenHero("nadpis", e.target.value)} />
      </Riadok>
      <Riadok nazov="Krátky text pod nadpisom" id="k-pod">
        <textarea id="k-pod" rows={3} value={String(hero.data.podnadpis ?? "")} onChange={(e) => zmenHero("podnadpis", e.target.value)} />
      </Riadok>
    </>}
  </>);
}

/* ── 2. Ponuka ─────────────────────────────────────────────────────── */
/** Kde na webe je ponuka: služby, cenník, kalkulačka alebo rezervácia. */
function ponuka(stav: Stav) {
  const x = stav.sekcie.find((q) => !q.skryta && (q.typ === "sluzby" || q.typ === "cennik" || q.typ === "kalkulacka" || q.typ === "rezervacia"));
  if (!x) return null;
  if (x.typ === "kalkulacka") return { x, kluc: "typy", cena: "cislo" as const, popis: "" };
  if (x.typ === "rezervacia") return { x, kluc: "polozky", cena: "" as const, popis: "" };
  return { x, kluc: "polozky", cena: "text" as const, popis: "text" };
}

function KrokPonuka({ stav, uprav, poZmazani, naViac }: { stav: Stav; uprav: Uprav; poZmazani: (t: string) => void; naViac: () => void }) {
  const [otvoreny, setOtvoreny] = useState<number | null>(null);
  const p = ponuka(stav);
  if (!p) return (<>
    <p className={s.rada}>Tento web zatiaľ nemá časť s ponukou. Pridáš ju vo Viac možností, v časti Časti webu.</p>
    <button type="button" className={s.vedlajsie} onClick={naViac}>Viac možností</button>
  </>);
  const { x, kluc, cena, popis } = p;
  const polozky = x.zoznamy[kluc] ?? [];
  const sch = SCHEMA[x.typ].zoznamy.find((z) => z.k === kluc)!;
  const zmen = (nove: typeof polozky, kl?: string) => uprav((st) => ({ ...st, sekcie: st.sekcie.map((q) => (q.id === x.id ? { ...q, zoznamy: { ...q.zoznamy, [kluc]: nove } } : q)) }), kl);
  const uprav1 = (i: number, k: string, h: string | number) => zmen(polozky.map((q, j) => (j === i ? { ...q, [k]: h } : q)), `${x.id}.${kluc}.${i}.${k}`);
  const presun = (i: number, kam: number) => { if (kam < 0 || kam >= polozky.length) return; const n = [...polozky]; n.splice(kam, 0, n.splice(i, 1)[0]); zmen(n); setOtvoreny(null); };

  return (<>
    <p className={s.rada}>{SCHEMA[x.typ].nazov}: napíš, čo ponúkaš a za koľko. Vzorové riadky len prepíš.</p>
    <ul className={s.ponuka}>
      {polozky.map((q, i) => (
        <li key={i}>
          <div className={s.ponukaRad}>
            <input aria-label={`${i + 1}. názov`} value={String(q.nazov ?? "")} maxLength={120} onChange={(e) => uprav1(i, "nazov", e.target.value)} />
            {cena === "text" && <input aria-label={`${i + 1}. cena`} className={s.ponukaCena} value={String(q.cena ?? "")} maxLength={40} placeholder="od 30 €" onChange={(e) => uprav1(i, "cena", e.target.value)} />}
            {cena === "cislo" && <input aria-label={`${i + 1}. cena`} className={s.ponukaCena} inputMode="decimal" value={String(q.cena ?? 0).replace(".", ",")} onChange={(e) => { const n = Number(e.target.value.replace(",", ".")); if (e.target.value.trim() === "" || Number.isFinite(n)) uprav1(i, "cena", Number.isFinite(n) ? n : 0); }} />}
          </div>
          <div className={s.ponukaNastroje}>
            {popis && <button type="button" className={s.odkaz} aria-expanded={otvoreny === i} onClick={() => setOtvoreny(otvoreny === i ? null : i)}>{String(q[popis] ?? "").trim() ? "Upraviť popis" : "Pridať popis"}</button>}
            <span>
              <button type="button" className={s.ik} aria-label={`${i + 1}. posunúť vyššie`} disabled={i === 0} onClick={() => presun(i, i - 1)}><Ik n="hore" /></button>
              <button type="button" className={s.ik} aria-label={`${i + 1}. posunúť nižšie`} disabled={i === polozky.length - 1} onClick={() => presun(i, i + 1)}><Ik n="dole" /></button>
              <button type="button" className={s.ik} aria-label={`Zmazať ${String(q.nazov ?? i + 1)}`} onClick={() => { zmen(polozky.filter((_, j) => j !== i)); setOtvoreny(null); poZmazani("Riadok je preč."); }}><Ik n="kos" /></button>
            </span>
          </div>
          {popis && otvoreny === i && <textarea className={s.ponukaPopis} aria-label={`${i + 1}. popis`} rows={2} value={String(q[popis] ?? "")} onChange={(e) => uprav1(i, popis, e.target.value)} />}
        </li>
      ))}
    </ul>
    <button type="button" className={s.vedlajsie} disabled={polozky.length >= sch.max} onClick={() => { zmen([...polozky, { ...sch.nova }]); setOtvoreny(polozky.length); }}>Pridať {sch.jedna}</button>
  </>);
}

/* ── 3. Obrázky ────────────────────────────────────────────────────── */
function KrokObrazky({ stav, uprav, foto, poZmazani }: { stav: Stav; uprav: Uprav; foto: (c: string) => void; poZmazani: (t: string) => void }) {
  const [hotove, setHotove] = useState<string[]>([]);
  const miesta = obrazky(stav);
  const inyObrazok = (m: Miesto) => {
    if (m.hodnota) { uprav((x) => nastav(x, m.cesta, "")); poZmazani("Fotka je preč, na jej mieste je kresba."); return; }
    uprav((x) => ({ ...x, styl: { ...x.styl, motiv: MOTIVY[(MOTIVY.indexOf(x.styl.motiv) + 1) % MOTIVY.length] } }));
  };
  if (!miesta.length) return <p className={s.rada}>Tento web zatiaľ nemá miesto na fotku. Pridáš ho vo Viac možností — napríklad časťou Galéria.</p>;
  return (<>
    <p className={s.rada}>Kým nevložíš vlastné fotky, web ukazuje kresby vo svojich farbách. Vyzerá hotovo aj bez nich.</p>
    <ul className={s.fotky}>
      {miesta.map((m) => (
        <li key={m.cesta}>
          <div className={s.fotkaNahlad}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {m.hodnota ? <img src={m.hodnota} alt="" /> : <span>kresba</span>}
          </div>
          <div>
            <b>{m.nazov}</b>
            <div className={s.fotkaTl}>
              <button type="button" aria-pressed={hotove.includes(m.cesta)} onClick={() => setHotove((z) => (z.includes(m.cesta) ? z : [...z, m.cesta]))}>Nechať tento</button>
              <button type="button" onClick={() => inyObrazok(m)}>Iný obrázok</button>
              <button type="button" onClick={() => foto(m.cesta)}>Moja fotka</button>
            </div>
          </div>
        </li>
      ))}
    </ul>
    <p className={s.rada}>Ďalšie fotky zmeníš tak, že na ne klikneš priamo vo webe.</p>
  </>);
}

/* ── 4. Vzhľad ─────────────────────────────────────────────────────── */
/** Štyri dvojice písiem. Ukazujú sa napísané názvom klientovej firmy. */
const DVOJICE: [string, string, string][] = [
  ["manrope", "public-sans", "Moderné a čisté"],
  ["fraunces", "source-serif-4", "Knižné a pokojné"],
  ["archivo", "archivo", "Silné a výrazné"],
  ["cormorant-garamond", "jost", "Jemné a elegantné"],
];

function KrokVzhlad({ stav, uprav }: { stav: Stav; uprav: Uprav }) {
  const st = stav.styl;
  const zmen = (k: Partial<Styl>, kluc?: string) => uprav((x) => ({ ...x, styl: { ...x.styl, ...k } }), kluc);
  const k = kontrast(st.text, st.pozadie);
  const ukazka = stav.firma.nazov.trim() || "Tvoja firma";
  return (<>
    <h3>Farby</h3>
    <div className={s.kombinacie}>
      {PALETY.slice(0, 6).map(([n, pozadie, text, akcent]) => (
        <button key={n} type="button" aria-label={`Farby ${n}`} aria-pressed={pozadie === st.pozadie && text === st.text && akcent === st.akcent}
          style={{ background: pozadie, color: text }} onClick={() => zmen({ pozadie, text, akcent, akcent2: akcent })}>
          <span>{n}</span><i style={{ background: akcent }} />
        </button>
      ))}
    </div>
    <details className={s.skupina}>
      <summary>Vlastná farba</summary>
      <Farba nazov="Hlavná farba" hodnota={st.akcent} zmen={(h) => zmen({ akcent: h }, "akcent")} />
      <Farba nazov="Pozadie" hodnota={st.pozadie} zmen={(h) => zmen({ pozadie: h }, "pozadie")} />
      <Farba nazov="Text" hodnota={st.text} zmen={(h) => zmen({ text: h }, "text")} />
      {k < 4.5 && <p className={s.zle} role="status">Text sa na tomto pozadí zle číta. Daj tmavší text alebo svetlejšie pozadie.</p>}
    </details>

    <h3>Písmo</h3>
    <div className={s.dvojice}>
      {DVOJICE.map(([nadpis, text, popis]) => {
        const a = pismo(nadpis), b = pismo(text);
        return (
          <button key={nadpis + text} type="button" aria-pressed={!st.vlastneNadpis && !st.vlastneText && st.pismoNadpis === nadpis && st.pismoText === text}
            onClick={() => zmen({ pismoNadpis: nadpis, pismoText: text, vlastneNadpis: null, vlastneText: null })}>
            <b style={{ fontFamily: a.rodina, fontWeight: a.vaha }}>{ukazka}</b>
            <span style={{ fontFamily: b.rodina }}>{popis}</span>
          </button>
        );
      })}
    </div>
    <details className={s.skupina}>
      <summary>Viac možností</summary>
      <VyberPisma nazov="Nadpisy" vybrane={st.pismoNadpis} vlastne={st.vlastneNadpis} pisma={PISMA.filter((p) => p.druh !== "text")} zmen={(id) => zmen({ pismoNadpis: id, vlastneNadpis: null })} nahraj={(p) => zmen({ vlastneNadpis: p })} />
      <VyberPisma nazov="Bežný text" vybrane={st.pismoText} vlastne={st.vlastneText} pisma={PISMA.filter((p) => p.druh !== "nadpis")} zmen={(id) => zmen({ pismoText: id, vlastneText: null })} nahraj={(p) => zmen({ vlastneText: p })} />
      <Posuvnik nazov="Veľkosť nadpisov" hodnota={Math.round(st.nadpisy * 100)} min={70} max={150} krok={5} jednotka=" %" zmen={(n) => zmen({ nadpisy: n / 100 }, "nadpisy")} />
    </details>
  </>);
}

/* ── 5. Kontakt ────────────────────────────────────────────────────── */
function KrokKontakt({ stav, uprav }: { stav: Stav; uprav: Uprav }) {
  const f = stav.firma;
  const zmen = (k: string, h: string) => uprav((x) => ({ ...x, firma: { ...x.firma, [k]: h } }), `firma.${k}`);
  const chT = chybaTelefonu(f.telefon), chE = chybaEmailu(f.email);
  return (<>
    <p className={s.rada}>Toto potrebuje zákazník, aby sa ti ozval.</p>
    <Riadok nazov="Telefón" id="k-tel" pomoc={chT || undefined}>
      <input id="k-tel" type="tel" autoComplete="tel" value={f.telefon} maxLength={40} aria-invalid={Boolean(chT)} placeholder="+421 900 000 000" onChange={(e) => zmen("telefon", e.target.value)} />
    </Riadok>
    <Riadok nazov="E-mail" id="k-mail" pomoc={chE || "Sem chodia správy z formulára."}>
      <input id="k-mail" type="email" autoComplete="email" value={f.email} maxLength={120} aria-invalid={Boolean(chE)} placeholder="ahoj@firma.sk" onChange={(e) => zmen("email", e.target.value)} />
    </Riadok>
    <Riadok nazov="Mesto" id="k-mesto"><input id="k-mesto" value={f.mesto} maxLength={120} autoComplete="address-level2" onChange={(e) => zmen("mesto", e.target.value)} /></Riadok>
    <Riadok nazov="Ulica a číslo" id="k-adresa"><input id="k-adresa" value={f.adresa} maxLength={160} autoComplete="street-address" onChange={(e) => zmen("adresa", e.target.value)} /></Riadok>
    <PanelHodiny stav={stav} uprav={uprav} />
  </>);
}
