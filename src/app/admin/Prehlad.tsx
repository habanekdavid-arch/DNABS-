import Link from "next/link";
import { agent } from "@/data/agenti";
import { NAZVY_STAVOV as STAVY_AGENTA, type ObjednavkaAgenta } from "@/lib/agenti/objednavky";
import { NAZVY_STAVOV, type Objednavka } from "@/lib/stavitel/objednavky";
import type { PrehladNavrhu } from "@/lib/stavitel/ulozisko";
import Migracie from "./Migracie";
import s from "./Prehlad.module.css";

/* ── PREHĽAD NAVRCHU ADMINA ──────────────────────────────────────────
   Jediná otázka, na ktorú má odpovedať: čo mám robiť teraz?

   Preto je hore zaplatené a nezačaté — to je práca, ktorá čaká — a až
   pod tým všetko ostatné v jednom prúde: objednávky webov, objednávky
   agentov, dopyty a postavené návrhy. Čísla sú odkazy, nie ozdoba.
   ─────────────────────────────────────────────────────────────────── */

const eura = (centy: number) =>
  new Intl.NumberFormat("sk-SK", { style: "currency", currency: "EUR", minimumFractionDigits: 0 }).format(centy / 100);

const datum = (iso: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  const hodin = Math.round((Date.now() - d.getTime()) / 3600000);
  if (hodin < 1) return "pred chvíľou";
  if (hodin < 24) return `pred ${hodin} h`;
  const dni = Math.round(hodin / 24);
  if (dni < 31) return `pred ${dni} d`;
  return d.toLocaleDateString("sk-SK");
};

/** Dopyt z formulára, len to, čo sem treba. */
export type DopytPrehlad = { id: number; created_at: string; name: string; email: string; status: string; agent: boolean };

/** Jeden riadok spoločného prúdu — nech je všetko na jednom mieste. */
type Polozka = {
  kluc: string; typ: "Web" | "Agent" | "Dopyt" | "Návrh";
  nazov: string; detail: string; stav: string; stavKluc: string;
  suma: number | null; kedy: string; kam: string;
};

export default function Prehlad({ objednavky, agenti, dopyty, navrhy }: {
  objednavky: Objednavka[] | null;
  agenti: ObjednavkaAgenta[] | null;
  dopyty: DopytPrehlad[];
  navrhy: PrehladNavrhu[] | null;
}) {
  if (!objednavky) {
    return (
      <div className={s.chyba}>
        <strong>Databáza ešte nie je pripravená.</strong> Chýbajú tabuľky na návrhy, objednávky a agentov,
        takže sa návrh klienta neuloží a objednávka nevznikne. Stlač tlačidlo a dorobím ich —
        existujúcich dát sa to nedotkne.
        <Migracie vyrazne />
      </div>
    );
  }
  const ag = agenti ?? [];

  const v = (stav: Objednavka["stav"]) => objednavky.filter((o) => o.stav === stav);
  const zacat = v("zaplatena");
  const rozrobene = v("pracujeme");
  const naDoplatok = v("online");
  const cakaZaloha = v("caka");
  const novychDopytov = dopyty.filter((d) => d.status === "new").length;
  const agentskychDopytov = dopyty.filter((d) => d.status === "new" && d.agent).length;

  /* Zaplatený agent, ktorý ešte nebeží — rovnaká naliehavosť ako web. */
  const agentiNaPracu = ag.filter((o) => o.stav === "zaplatena" || o.stav === "stavame");
  const agentiBezia = ag.filter((o) => o.stav === "bezi");
  /* Paušál beží každému zaplatenému agentovi, kým ho klient nezruší. */
  const mesacne = ag.filter((o) => o.platba && o.stav !== "zrusena").reduce((n, o) => n + o.mesacne, 0);

  /* Peniaze, ktoré už naozaj prišli, a tie, čo ešte majú prísť. */
  const prislo = objednavky.reduce((n, o) => n + (o.zaloha_zaplatene ? o.zaloha : 0) + (o.doplatok_zaplatene ? o.cena - o.zaloha : 0), 0)
    + ag.reduce((n, o) => n + (o.zaplatene ? o.nastavenie + o.mesacne : 0), 0);
  const caka = naDoplatok.reduce((n, o) => n + (o.cena - o.zaloha), 0);

  const dlazdice = [
    { k: "zacat", nazov: "Weby: začať robiť", n: zacat.length, kam: "/admin/objednavky", dolezite: true, popis: "záloha prišla" },
    { k: "agenti", nazov: "Agenti: začať robiť", n: agentiNaPracu.length, kam: "/admin/agenti", dolezite: true, popis: "zaplatené, nebežia" },
    { k: "rozrobene", nazov: "Rozrobené weby", n: rozrobene.length, kam: "/admin/objednavky", dolezite: false, popis: "pracujeme na nich" },
    { k: "doplatok", nazov: "Čaká na doplatok", n: naDoplatok.length, kam: "/admin/objednavky", dolezite: false, popis: `${eura(caka)} vonku` },
    { k: "zaloha", nazov: "Čaká na zálohu", n: cakaZaloha.length, kam: "/admin/objednavky", dolezite: false, popis: "ešte nezaplatili" },
    { k: "dopyty", nazov: "Nové dopyty", n: novychDopytov, kam: "#dopyty", dolezite: novychDopytov > 0, popis: agentskychDopytov ? `z toho ${agentskychDopytov} na agenta` : "z formulára" },
    { k: "navrhy", nazov: "Postavené weby", n: navrhy?.length ?? 0, kam: "/admin/navrhy", dolezite: false, popis: "ľudia v staviteľovi" },
  ];

  /* Práca, ktorá čaká: zaplatené weby aj zaplatení agenti, v jednom
     zozname a od najstaršieho — to je poradie, v akom sa to má robiť. */
  const teraz: Polozka[] = [
    ...zacat.map((o) => ({
      kluc: `w${o.id}`, typ: "Web" as const, nazov: o.firma || o.meno, detail: `${o.meno} · ${o.email}`,
      stav: "Záloha zaplatená", stavKluc: "zaplatena", suma: o.zaloha, kedy: o.zaloha_zaplatene || o.vytvorene, kam: "/admin/objednavky",
    })),
    ...agentiNaPracu.map((o) => ({
      kluc: `a${o.id}`, typ: "Agent" as const, nazov: `${agent(o.agent)?.nazov.sk ?? o.agent} — ${o.firma || o.meno}`, detail: `${o.meno} · ${o.email}`,
      stav: STAVY_AGENTA[o.stav], stavKluc: o.stav, suma: o.nastavenie + o.mesacne, kedy: o.zaplatene || o.vytvorene, kam: "/admin/agenti",
    })),
  ].sort((a, b) => a.kedy.localeCompare(b.kedy));

  /* Jeden spoločný prúd: kto objednal web, kto kúpil agenta, kto sa
     ozval z formulára a kto si len postavil web v staviteľovi. */
  const vsetko: Polozka[] = [
    ...objednavky.map((o) => ({
      kluc: `w${o.id}`, typ: "Web" as const, nazov: o.firma || o.meno, detail: `${o.meno} · ${o.email}`,
      stav: NAZVY_STAVOV[o.stav], stavKluc: o.stav, suma: o.cena, kedy: o.vytvorene, kam: "/admin/objednavky",
    })),
    ...ag.map((o) => ({
      kluc: `a${o.id}`, typ: "Agent" as const, nazov: `${agent(o.agent)?.nazov.sk ?? o.agent} — ${o.firma || o.meno}`, detail: `${o.meno} · ${o.email}`,
      stav: STAVY_AGENTA[o.stav], stavKluc: o.stav, suma: o.nastavenie + o.mesacne, kedy: o.vytvorene, kam: "/admin/agenti",
    })),
    ...dopyty.slice(0, 40).map((d) => ({
      kluc: `d${d.id}`, typ: "Dopyt" as const, nazov: d.name, detail: d.email,
      stav: d.agent ? "Pýta sa na agenta" : "Dopyt z formulára", stavKluc: d.status === "new" ? "caka" : "", suma: null, kedy: d.created_at, kam: `/admin/leads/${d.id}`,
    })),
    ...(navrhy ?? []).slice(0, 40).map((n) => ({
      kluc: `n${n.id}`, typ: "Návrh" as const, nazov: n.nazov || "Web bez názvu", detail: "postavil si ho sám v staviteľovi",
      stav: "Neobjednané", stavKluc: "", suma: null, kedy: n.upravene, kam: "/admin/navrhy",
    })),
  ].sort((a, b) => b.kedy.localeCompare(a.kedy)).slice(0, 14);

  return (
    <section className={s.prehlad}>
      <div className={s.dlazdice}>
        {dlazdice.map((d) => (
          <Link key={d.k} href={d.kam} className={`${s.dlazdica} ${d.dolezite && d.n > 0 ? s.dolezita : ""}`}>
            <span className={s.cislo}>{d.n}</span>
            <span className={s.nazov}>{d.nazov}</span>
            <span className={s.popis}>{d.popis}</span>
          </Link>
        ))}
        <Link href="/admin/agenti" className={`${s.dlazdica} ${s.peniaze}`}>
          <span className={s.cislo}>{eura(mesacne)}</span>
          <span className={s.nazov}>Mesačne z agentov</span>
          <span className={s.popis}>{agentiBezia.length} beží · paušály s DPH</span>
        </Link>
        <div className={`${s.dlazdica} ${s.peniaze}`}>
          <span className={s.cislo}>{eura(prislo)}</span>
          <span className={s.nazov}>Zaplatené spolu</span>
          <span className={s.popis}>weby aj agenti</span>
        </div>
      </div>

      {agenti === null && (
        <div className={s.chyba}>
          <strong>Tabuľka agentov ešte neexistuje.</strong> Agent sa dovtedy nedá kúpiť kartou.
          <Migracie vyrazne />
        </div>
      )}

      {teraz.length > 0 && (
        <div className={s.teraz}>
          <div className={s.terazNadpis}>Zaplatené a nezačaté — toto je práca, ktorá čaká</div>
          <ul className={s.zoznam}>
            {teraz.map((p) => (
              <li key={p.kluc}>
                <Link href={p.kam} className={s.polozka}>
                  <span className={s.firma}><span className={s.typ} data-typ={p.typ}>{p.typ}</span>{p.nazov}</span>
                  <span className={s.detail}>{p.detail}</span>
                  <span className={s.suma}>{p.suma === null ? "" : `${eura(p.suma)} zaplatené`}</span>
                  <span className={s.kedy}>{datum(p.kedy)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {vsetko.length > 0 && (
        <div className={s.posledne}>
          <div className={s.terazNadpis}>Všetko naposledy — objednávky, agenti, dopyty aj postavené weby</div>
          <ul className={s.zoznam}>
            {vsetko.map((p) => (
              <li key={p.kluc}>
                <Link href={p.kam} className={s.polozka}>
                  <span className={s.firma}><span className={s.typ} data-typ={p.typ}>{p.typ}</span>{p.nazov}</span>
                  <span className={`${s.stav} ${p.stavKluc ? s["stav_" + p.stavKluc] : ""}`}>{p.stav}</span>
                  <span className={s.suma}>{p.suma === null ? "" : eura(p.suma)}</span>
                  <span className={s.kedy}>{datum(p.kedy)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {/* Keď pribudne nová migrácia, dorobí sa tým istým tlačidlom. */}
      <details className={s.databaza}>
        <summary>Databáza</summary>
        <p>Dorobí chýbajúce tabuľky a stĺpce. Dá sa stlačiť koľkokrát chceš, nič neprepíše.</p>
        <Migracie />
      </details>
    </section>
  );
}
