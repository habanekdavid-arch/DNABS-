import { agent, DPH } from "@/data/agenti";
import { CO_TERAZ, NAZVY_STAVOV, type ObjednavkaAgenta } from "@/lib/agenti/objednavky";
import { eura } from "@/lib/stavitel/posta";
import Tlacidlo from "../objednavky/Tlacidlo";
import { spusti, ulozPoznamku, zacniStavat, zrusAgenta } from "./actions";
import s from "../objednavky/objednavky.module.css";

const den = (iso: string) => (iso ? new Date(iso).toLocaleDateString("sk-SK") : "");
const bezDphCentov = (c: number) => Math.round(c / (1 + DPH));

export default function Zoznam({ objednavky, sprava }: { objednavky: ObjednavkaAgenta[]; sprava?: string }) {
  return (
    <>
      {sprava && <p className={s.sprava} role="status">{sprava}</p>}
      {!objednavky.length && <p>Zatiaľ nikto agenta neobjednal.</p>}
      <ul className={s.zoznam}>
        {objednavky.map((o) => {
          const a = agent(o.agent);
          return (
            <li key={o.id} data-stav={o.stav}>
              <div className={s.hlava}>
                <h2>{a?.nazov.sk ?? o.agent} — {o.firma || o.meno}</h2>
                <b className={s.stav}>{NAZVY_STAVOV[o.stav]}</b>
              </div>
              {CO_TERAZ[o.stav] && <p className={s.teraz}>{CO_TERAZ[o.stav]}</p>}
              <p>{o.meno} · <a href={`mailto:${o.email}`}>{o.email}</a> · <a href={`tel:${o.telefon}`}>{o.telefon}</a></p>
              {o.na_firmu
                ? <p>Na firmu: {o.fa_firma}{o.fa_adresa ? `, ${o.fa_adresa}` : ""}{o.ico ? ` · IČO ${o.ico}` : ""}{o.dic ? ` · DIČ ${o.dic}` : ""}{o.ic_dph ? ` · IČ DPH ${o.ic_dph}` : ""}</p>
                : <p>Nekupuje na firmu.</p>}

              <div className={s.platby}>
                <span>Objednané {den(o.vytvorene)}</span>
                <span>Nastavenie {eura(o.nastavenie)} s DPH ({eura(bezDphCentov(o.nastavenie))} bez DPH) — {o.platba ? <>zaplatené {den(o.zaplatene)} · <code>{o.platba}</code></> : "nezaplatené"}</span>
                <span>Mesačne {eura(o.mesacne)} s DPH ({eura(bezDphCentov(o.mesacne))} bez DPH) — {o.predplatne ? <>predplatné <code>{o.predplatne}</code>{o.predplatne_stav ? ` · ${o.predplatne_stav}` : ""}</> : "ešte nebeží"}</span>
                {o.spustene && <span>Spustené {den(o.spustene)}</span>}
              </div>

              {/* Čo od klienta potrebujeme, nech to netreba hľadať v cenníku. */}
              {a && <div className={s.platby}><span>Potrebujeme od klienta: {a.treba.map((t) => t.sk).join(" · ")}</span></div>}

              {o.poznamka && <blockquote>{o.poznamka}</blockquote>}

              <div className={s.akcie}>
                <a href={`/agenti/objednavka/${o.token}`} target="_blank">Stránka klienta</a>
                <a href={`mailto:${o.email}?subject=${encodeURIComponent(`${a?.nazov.sk ?? o.agent}: prístupy`)}`}>Napísať klientovi</a>
              </div>

              {o.stav !== "zrusena" && (
                <div className={s.praca}>
                  {o.stav === "caka" && <form action={zrusAgenta.bind(null, o.id)}><Tlacidlo vedlajsie>Zrušiť objednávku</Tlacidlo></form>}
                  {o.stav === "zaplatena" && <form action={zacniStavat.bind(null, o.id)}><Tlacidlo>Začal som na tom robiť</Tlacidlo></form>}
                  {(o.stav === "zaplatena" || o.stav === "stavame") && <form action={spusti.bind(null, o.id)}><Tlacidlo>Spustiť a dať klientovi vedieť</Tlacidlo></form>}
                  <details><summary>Poznámka</summary>
                    <form action={ulozPoznamku.bind(null, o.id)}>
                      <label>Čo sme dohodli, čo ešte chýba<input name="poznamka" defaultValue={o.poznamka} maxLength={2000} /></label>
                      <Tlacidlo vedlajsie>Uložiť poznámku</Tlacidlo>
                    </form>
                  </details>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
