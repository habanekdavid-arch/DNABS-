import { bezDph } from "@/data/stavitelCennik";
import { hotoveKroky, KROKY_OBJEDNAVKY, postupKrokov } from "@/lib/stavitel/kroky";
import { NAZVY_STAVOV, type Objednavka } from "@/lib/stavitel/objednavky";
import { eura } from "@/lib/stavitel/posta";
import Tlacidlo from "./Tlacidlo";
import { nahodWeb, odovzdaj, ulozAdresu, ulozKroky, vymenNavrh, zrus } from "./actions";
import { KopirovatFakturu, StiahnutCsv } from "./Fakturacia";
import { mesiacePlatieb, textNaFakturu } from "./fakturacia";
import s from "./objednavky.module.css";

const den = (iso: string) => (iso ? new Date(iso).toLocaleDateString("sk-SK") : "");
const CO_TERAZ: Record<Objednavka["stav"], string> = {
  caka: "Klient nedokončil platbu. Ak neplatí, zavolaj mu.", zaplatena: "Skontroluj návrh, dolaď ho a nahoď.", pracujeme: "Pripoj doménu, vyskúšaj formulár a odovzdaj.",
  online: "Čaká sa na doplatok od klienta.", hotova: "", zrusena: "",
};

export default function Zoznam({ objednavky, sprava, nasadenie }: { objednavky: Objednavka[]; sprava?: string; nasadenie: boolean }) {
  return (
    <>
      {sprava && <p className={s.sprava} role="status">{sprava}</p>}
      <StiahnutCsv mesiace={mesiacePlatieb(objednavky)} />
      {!objednavky.length && <p>Zatiaľ žiadne objednávky.</p>}
      <ul className={s.zoznam}>
        {objednavky.map((o) => (
          <li key={o.id} data-stav={o.stav}>
            <div className={s.hlava}><h2>{o.firma}</h2><b className={s.stav}>{NAZVY_STAVOV[o.stav]}</b></div>
            {CO_TERAZ[o.stav] && <p className={s.teraz}>{CO_TERAZ[o.stav]}</p>}
            <p>{o.meno} · <a href={`mailto:${o.email}`}>{o.email}</a> · <a href={`tel:${o.telefon}`}>{o.telefon}</a></p>
            {o.na_firmu
              ? <p>Na firmu: {o.fa_firma}{o.fa_adresa ? `, ${o.fa_adresa}` : ""}{o.ico ? ` · IČO ${o.ico}` : ""}{o.dic ? ` · DIČ ${o.dic}` : ""}{o.ic_dph ? ` · IČ DPH ${o.ic_dph}` : ""}</p>
              : <p>Nekupuje na firmu.</p>}
            <div className={s.platby}>
              <span>Objednané {den(o.vytvorene)} · spolu {eura(o.cena)} s DPH, {eura(bezDph(o.cena))} bez DPH</span>
              <span>Záloha {eura(o.zaloha)} s DPH ({eura(bezDph(o.zaloha))} bez DPH) — {o.zaloha_platba ? <>zaplatená {den(o.zaloha_zaplatene)} · <code>{o.zaloha_platba}</code></> : "nezaplatená"}</span>
              <span>Doplatok {eura(o.cena - o.zaloha)} s DPH ({eura(bezDph(o.cena - o.zaloha))} bez DPH) — {o.doplatok_platba ? <>zaplatený {den(o.doplatok_zaplatene)} · <code>{o.doplatok_platba}</code></> : o.stav === "online" ? "čaká sa naň" : "platí sa až po odovzdaní"}</span>
            </div>
            {o.poznamka && <blockquote>{o.poznamka}</blockquote>}
            <div className={s.akcie}>
              <a href={`/navrh/${o.navrh_id}`} target="_blank">Pozrieť návrh</a>
              <a href={`/stavitel?navrh=${o.navrh_id}`} target="_blank">Doladiť v staviteľovi</a>
              <a href={`/stavitel/objednavka/${o.token}`} target="_blank">Stránka klienta</a>
              {o.web_url && <a href={o.web_url} target="_blank" rel="noopener">Hotový web</a>}
              <KopirovatFakturu text={textNaFakturu(o)} />
            </div>
            {/* Kontrolný zoznam: aby sa web neodovzdal bez domény alebo
                s formulárom, ktorý nikam neposiela. */}
            {o.stav !== "caka" && o.stav !== "zrusena" && <KontrolnyZoznam o={o} />}
            {o.stav === "caka" && <form action={zrus.bind(null, o.id)}><Tlacidlo vedlajsie>Zrušiť objednávku</Tlacidlo></form>}
            {o.stav !== "caka" && o.stav !== "zrusena" && (
              <div className={s.praca}>
                <form action={nahodWeb.bind(null, o.id)}><Tlacidlo caka="Nahadzujem, chvíľu trvá…" vypnute={!nasadenie}>{o.web_url ? "Nahodiť znova" : "Nahodiť na Vercel"}</Tlacidlo></form>
                {(o.stav === "zaplatena" || o.stav === "pracujeme") && o.web_url && <form action={odovzdaj.bind(null, o.id)}><Tlacidlo>Odovzdať klientovi a vypýtať doplatok</Tlacidlo></form>}
                <details><summary>Ďalšie možnosti</summary>
                  <form action={vymenNavrh.bind(null, o.id)}><label>Odkaz na doladený návrh<input name="navrh" required placeholder="https://dnabs.online/navrh/…" /></label><Tlacidlo vedlajsie>Vymeniť návrh</Tlacidlo></form>
                  <form action={ulozAdresu.bind(null, o.id)}><label>Adresa hotového webu<input name="web" type="url" required defaultValue={o.web_url} placeholder="https://" /></label><Tlacidlo vedlajsie>Uložiť adresu</Tlacidlo></form>
                </details>
                {!nasadenie && <small>Tlačidlo sa zapne, keď vo Verceli doplníš VERCEL_NASADENIE_TOKEN. Dovtedy web nahoď ručne a vlož jeho adresu.</small>}
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

/** Osem vecí, na ktoré sa nesmie zabudnúť. Dve si systém odškrtne sám
 *  podľa stavu objednávky, ostatné odškrtáva človek. */
function KontrolnyZoznam({ o }: { o: Objednavka }) {
  const hotove = hotoveKroky(o);
  const { hotovo, spolu } = postupKrokov(o);
  return (
    <details className={s.kontrola} open={hotovo < spolu}>
      <summary>Kontrolný zoznam — {hotovo} z {spolu} hotových</summary>
      <form action={ulozKroky.bind(null, o.id)}>
        <ul>
          {KROKY_OBJEDNAVKY.map((k) => (
            <li key={k.id}>
              <label>
                <input type="checkbox" name="krok" value={k.id} defaultChecked={hotove.has(k.id)} disabled={k.sam} />
                <span>{k.text}{k.sam && <i> — odškrtne sa samo</i>}</span>
              </label>
            </li>
          ))}
        </ul>
        <Tlacidlo vedlajsie>Uložiť zoznam</Tlacidlo>
      </form>
    </details>
  );
}
