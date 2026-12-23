import { NAZVY_STAVOV, type Objednavka } from "@/lib/stavitel/objednavky";
import { eura } from "@/lib/stavitel/posta";
import Tlacidlo from "./Tlacidlo";
import { nahodWeb, odovzdaj, ulozAdresu, vymenNavrh, zrus } from "./actions";
import s from "./objednavky.module.css";

const PAUSAL: Record<string, string> = { active: "paušál beží", past_due: "paušál nezaplatený", unpaid: "paušál nezaplatený", canceled: "paušál zrušený" };
const CO_TERAZ: Record<Objednavka["stav"], string> = {
  caka: "Klient nedokončil platbu. Ak neplatí, zavolaj mu.", zaplatena: "Skontroluj návrh, dolaď ho a nahoď.", pracujeme: "Pripoj doménu, vyskúšaj formulár a odovzdaj.",
  online: "Čaká sa na doplatok od klienta.", hotova: "", zrusena: "",
};

export default function Zoznam({ objednavky, sprava, nasadenie }: { objednavky: Objednavka[]; sprava?: string; nasadenie: boolean }) {
  return (
    <>
      {sprava && <p className={s.sprava} role="status">{sprava}</p>}
      {!objednavky.length && <p>Zatiaľ žiadne objednávky.</p>}
      <ul className={s.zoznam}>
        {objednavky.map((o) => (
          <li key={o.id} data-stav={o.stav}>
            <div className={s.hlava}><h2>{o.firma}</h2><b className={s.stav}>{NAZVY_STAVOV[o.stav]}</b></div>
            {CO_TERAZ[o.stav] && <p className={s.teraz}>{CO_TERAZ[o.stav]}</p>}
            <p>{o.meno} · <a href={`mailto:${o.email}`}>{o.email}</a> · <a href={`tel:${o.telefon}`}>{o.telefon}</a>{o.ico ? ` · IČO ${o.ico}` : ""}</p>
            <p>{eura(o.cena)}, z toho záloha {eura(o.zaloha)}{o.mesacne ? `, potom ${eura(o.mesacne)} mesačne` : ""}{o.predplatne_stav ? ` · ${PAUSAL[o.predplatne_stav] ?? o.predplatne_stav}` : ""} · {new Date(o.vytvorene).toLocaleDateString("sk-SK")}</p>
            {o.poznamka && <blockquote>{o.poznamka}</blockquote>}
            <div className={s.akcie}>
              <a href={`/navrh/${o.navrh_id}`} target="_blank">Pozrieť návrh</a>
              <a href={`/stavitel?navrh=${o.navrh_id}`} target="_blank">Doladiť v staviteľovi</a>
              <a href={`/stavitel/objednavka/${o.token}`} target="_blank">Stránka klienta</a>
              {o.web_url && <a href={o.web_url} target="_blank" rel="noopener">Hotový web</a>}
            </div>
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
