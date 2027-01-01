import Link from "next/link";
import { NAZVY_STAVOV, type Objednavka } from "@/lib/stavitel/objednavky";
import s from "./Prehlad.module.css";

/* ── PREHĽAD NAVRCHU ADMINA ──────────────────────────────────────────
   Jediná otázka, na ktorú má odpovedať: čo mám robiť teraz?

   Preto je hore zaplatené a nezačaté — to je práca, ktorá čaká — a až
   pod tým zvyšok. Čísla sú odkazy, nie ozdoba: kliknutím sa človek
   dostane na zoznam.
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

export default function Prehlad({ objednavky, novychDopytov, agentskychDopytov }: {
  objednavky: Objednavka[] | null;
  novychDopytov: number;
  agentskychDopytov: number;
}) {
  if (!objednavky) {
    return (
      <div className={s.chyba}>
        <strong>Tabuľky objednávok ešte neexistujú.</strong> Spusti v Neone{" "}
        <code>migracie/002-navrhy.sql</code>, <code>003-objednavky.sql</code> a <code>004-fakturacne-udaje.sql</code>.
        Dovtedy sa návrh klienta neuloží a objednávka nevznikne.
      </div>
    );
  }

  const v = (stav: Objednavka["stav"]) => objednavky.filter((o) => o.stav === stav);
  const zacat = v("zaplatena");
  const rozrobene = v("pracujeme");
  const naDoplatok = v("online");
  const cakaZaloha = v("caka");

  /* Peniaze, ktoré už naozaj prišli, a tie, čo ešte majú prísť. */
  const prislo = objednavky.reduce((n, o) => n + (o.zaloha_zaplatene ? o.zaloha : 0) + (o.doplatok_zaplatene ? o.cena - o.zaloha : 0), 0);
  const caka = naDoplatok.reduce((n, o) => n + (o.cena - o.zaloha), 0);

  const dlazdice = [
    { k: "zacat", nazov: "Začať robiť", n: zacat.length, kam: "/admin/objednavky", dolezite: true, popis: "záloha prišla" },
    { k: "rozrobene", nazov: "Rozrobené", n: rozrobene.length, kam: "/admin/objednavky", dolezite: false, popis: "pracujeme na nich" },
    { k: "doplatok", nazov: "Čaká na doplatok", n: naDoplatok.length, kam: "/admin/objednavky", dolezite: false, popis: eura(caka) + " vonku" },
    { k: "zaloha", nazov: "Čaká na zálohu", n: cakaZaloha.length, kam: "/admin/objednavky", dolezite: false, popis: "ešte nezaplatili" },
    { k: "dopyty", nazov: "Nové dopyty", n: novychDopytov, kam: "#dopyty", dolezite: novychDopytov > 0, popis: agentskychDopytov ? `z toho ${agentskychDopytov} na agenta` : "z formulára" },
  ];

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
        <div className={`${s.dlazdica} ${s.peniaze}`}>
          <span className={s.cislo}>{eura(prislo)}</span>
          <span className={s.nazov}>Zaplatené</span>
          <span className={s.popis}>zálohy aj doplatky</span>
        </div>
      </div>

      {zacat.length > 0 && (
        <div className={s.teraz}>
          <div className={s.terazNadpis}>Zaplatené a nezačaté — toto je práca, ktorá čaká</div>
          <ul className={s.zoznam}>
            {zacat.map((o) => (
              <li key={o.id}>
                <Link href="/admin/objednavky" className={s.polozka}>
                  <span className={s.firma}>{o.firma || o.meno}</span>
                  <span className={s.detail}>{o.meno} · {o.email}</span>
                  <span className={s.suma}>{eura(o.zaloha)} zaplatené</span>
                  <span className={s.kedy}>{datum(o.zaloha_zaplatene || o.vytvorene)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {objednavky.length > 0 && (
        <div className={s.posledne}>
          <div className={s.terazNadpis}>Posledné objednávky</div>
          <ul className={s.zoznam}>
            {objednavky.slice(0, 6).map((o) => (
              <li key={o.id}>
                <Link href="/admin/objednavky" className={s.polozka}>
                  <span className={s.firma}>{o.firma || o.meno}</span>
                  <span className={`${s.stav} ${s["stav_" + o.stav]}`}>{NAZVY_STAVOV[o.stav]}</span>
                  <span className={s.suma}>{eura(o.cena)}</span>
                  <span className={s.kedy}>{datum(o.vytvorene)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
