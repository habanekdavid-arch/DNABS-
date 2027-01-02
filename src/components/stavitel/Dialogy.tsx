"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { trackLead } from "@/lib/analytics";
import { zdrojDoFormulara } from "@/lib/zdroj";
import { odbor } from "@/lib/stavitel/odbory";
import { SCHEMA } from "@/lib/stavitel/schema";
import { stiahni, type Rozrobene } from "@/lib/stavitel/lokalne";
import { zapamatajNavrh, zapamatajObjednavku } from "@/lib/stavitel/moje";
import { bezDph } from "@/data/stavitelCennik";
import type { Cennik } from "@/lib/stavitel/platby";
import type { Stav } from "@/lib/stavitel/typy";
import Nahlad from "./Nahlad";
import { Tl } from "./Prvky";
import s from "./Stavitel.module.css";

type Odkaz = Rozrobene["odkaz"];

function Dialog({ nazov, zavri, children, siroky }: { nazov: string; zavri: () => void; children: ReactNode; siroky?: boolean }) {
  const r = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = r.current; d?.showModal(); return () => d?.close(); }, []);
  return <dialog ref={r} className={`${s.dialog} ${siroky ? s.siroky : ""}`} aria-label={nazov} onCancel={(e) => { e.preventDefault(); zavri(); }} onClick={(e) => { if (e.target === r.current) zavri(); }}><div><div className={s.dialogHlava}><h2>{nazov}</h2><Tl n="krizik" popis="Zavrieť" onClick={zavri} /></div>{children}</div></dialog>;
}

async function posli(url: string, telo: unknown): Promise<Response> {
  const json = JSON.stringify(telo);
  if (json.length > 3_900_000) throw new Error("Fotky sú spolu príliš veľké. Uber niektorú z galérie a skús to znova.");
  let r: Response;
  try { r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: json }); } catch { throw new Error("Nepodarilo sa spojiť so serverom. Skontroluj internet a skús to znova."); }
  if (!r.ok) throw new Error(((await r.json().catch(() => null)) as { error?: string } | null)?.error ?? "Niečo sa pokazilo. Skús to znova.");
  return r;
}
export async function uloz(stav: Stav, o: Odkaz) {
  const n = (await (await posli("/api/stavitel/navrhy", { stav, ...o })).json()) as NonNullable<Odkaz>;
  zapamatajNavrh(n);
  return n;
}
const adresaNavrhu = (id: string) => `${window.location.origin}/navrh/${id}`;

export function DialogZdielat({ stav, odkaz, naOdkaz, zavri }: { stav: Stav; odkaz: Odkaz; naOdkaz: (o: Odkaz) => void; zavri: () => void }) {
  const [url, setUrl] = useState(""); const [chyba, setChyba] = useState(""); const [kopia, setKopia] = useState(false); const [caka, setCaka] = useState(false);
  const vytvor = async () => {
    setCaka(true); setChyba("");
    try { const o = await uloz(stav, odkaz); naOdkaz(o); setUrl(adresaNavrhu(o.id)); } catch (e) { setChyba((e as Error).message); }
    setCaka(false);
  };
  return (
    <Dialog nazov="Zdieľať návrh" zavri={zavri}>
      <p>Vytvorí sa odkaz, na ktorom si web pozrie ktokoľvek, komu ho pošleš. Upraviť ho nemôže, len si spraviť vlastnú kópiu. V Googli sa neukáže.</p>
      {url ? (<div className={s.odkazRad}><input readOnly value={url} aria-label="Odkaz na návrh" onFocus={(e) => e.target.select()} /><button type="button" className={s.hlavne} onClick={() => { navigator.clipboard?.writeText(url).then(() => setKopia(true), () => setChyba("Označ odkaz a skopíruj ho ručne.")); }}>{kopia ? "Skopírované" : "Kopírovať"}</button></div>)
        : <button type="button" className={s.hlavne} disabled={caka} onClick={vytvor}>{caka ? "Ukladám…" : odkaz ? "Obnoviť odkaz aktuálnou verziou" : "Vytvoriť odkaz"}</button>}
      {url && <a className={s.odkaz} href={url} target="_blank" rel="noopener">Otvoriť v novom okne</a>}
      {chyba && <p className={s.zle} role="alert">{chyba}</p>}
    </Dialog>
  );
}

export function DialogStiahnut({ stav, chyb, lokalne, zavri, naKontrolu }: { stav: Stav; chyb: number; lokalne: boolean; zavri: () => void; naKontrolu: () => void }) {
  const [kod, setKod] = useState(""); const [chyba, setChyba] = useState(""); const [ok, setOk] = useState(false); const [caka, setCaka] = useState(false);
  const hotovo = async (e: FormEvent) => {
    e.preventDefault(); setCaka(true); setChyba("");
    try { stiahni(await (await posli("/api/stavitel/export", { stav, kod })).blob(), "index.html"); setOk(true); } catch (x) { setChyba((x as Error).message); }
    setCaka(false);
  };
  return (
    <Dialog nazov="Stiahnuť web" zavri={zavri}>
      <p>Dostaneš jeden súbor <b>index.html</b> s celým webom aj fotkami. Nahráš ho na ľubovoľný hosting a funguje.</p>
      {chyb > 0 && <p className={s.zle}>Kontrola našla {chyb === 1 ? "1 vec" : `${chyb} ${chyb < 5 ? "veci" : "vecí"}`} na opravu. <button type="button" className={s.odkaz} onClick={naKontrolu}>Pozrieť</button></p>}
      <form onSubmit={hotovo}>
        {!lokalne && <label>Kód na stiahnutie<input value={kod} onChange={(e) => setKod(e.target.value)} required autoComplete="off" /><small>Súbor je pre tých, čo si web nahodia sami. Ak ho máme nahodiť my, klikni na „Chcem tento web“.</small></label>}
        <button className={s.hlavne} disabled={caka}>{caka ? "Pripravujem…" : "Stiahnuť index.html"}</button>
      </form>
      {ok && <p role="status">Stiahnuté. Ako web zverejniť, nájdeš v <a className={s.odkaz} href="/stavitel/navod#zverejnenie" target="_blank">návode</a>.</p>}
      {chyba && <p className={s.zle} role="alert">{chyba}</p>}
    </Dialog>
  );
}

/** Farby krokov, zosvetlené na tmavý panel. */
const FARBY = ["#FF8A5C", "#6FC0F2"];
export const eura = (c: number) => `${(c / 100).toLocaleString("sk-SK", { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 })} €`;
type PropsObjednavky = { stav: Stav; odkaz: Odkaz; naOdkaz: (o: Odkaz) => void; zavri: () => void; cennik: Cennik | null; chyb: number; naKontrolu: () => void };

/** S cenníkom sa platí záloha, bez neho sa pošle len dopyt. */
export function DialogObjednavka(p: PropsObjednavky) {
  return p.cennik ? <ObjednavkaSoZalohou {...p} cennik={p.cennik} /> : <DialogDopyt {...p} />;
}

/** Náhodný kľúč okna. Opakované odoslanie toho istého okna (dvojklik,
 *  pomalá sieť) vytvorí na serveri stále tú istú objednávku a platbu. */
const novyKluc = () => (globalThis.crypto?.randomUUID?.() ?? `k${Date.now()}${Math.random()}`).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64);

/** Objednávka na jednej obrazovke: náhľad webu, súhrn dvoch platieb a
 *  formulár. Obe platby sú jednorazové, mesačný paušál tu nie je. */
function ObjednavkaSoZalohou({ stav, odkaz, naOdkaz, zavri, cennik, chyb, naKontrolu }: PropsObjednavky & { cennik: Cennik }) {
  const [chyba, setChyba] = useState(""); const [caka, setCaka] = useState(false); const [naFirmu, setNaFirmu] = useState(false);
  const [kluc] = useState(novyKluc);
  const bezi = useRef(false);
  const odosli = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (bezi.current) return;
    bezi.current = true;
    const d = new FormData(e.currentTarget), t = (k: string) => String(d.get(k) ?? "").trim();
    setCaka(true); setChyba("");
    try {
      const o = await uloz(stav, odkaz); naOdkaz(o);
      const r = await posli("/api/stavitel/objednavky", {
        kluc, navrh: o.id, meno: t("name"), email: t("email"), telefon: t("phone"), poznamka: t("message"), website: t("website"),
        suhlas: d.get("suhlas") === "on",
        naFirmu, firmaNazov: naFirmu ? t("firmaNazov") : "", firmaAdresa: naFirmu ? t("firmaAdresa") : "",
        ico: naFirmu ? t("ico") : "", dic: naFirmu ? t("dic") : "", icDph: naFirmu ? t("icDph") : "",
      });
      trackLead({ formLocation: "stavitel", sluzba: "web", leadId: null, email: t("email"), phone: t("phone") });
      const { url, token } = (await r.json()) as { url: string; token?: string };
      if (token) zapamatajObjednavku(token);
      window.location.assign(url);
    } catch (x) { setChyba((x as Error).message); setCaka(false); bezi.current = false; }
  };
  const kroky: [string, number, string][] = [
    ["Dnes", cennik.zaloha, "Záloha kartou. Až potom sa púšťame do práce."],
    ["Po odovzdaní webu", cennik.doplatok, "Doplatíš, až keď web uvidíš na internete. Posledná platba."],
  ];
  return (
    <Dialog nazov="Chcem tento web" zavri={zavri} siroky><div className={s.objednavka}><div>
      <div className={s.nahladDialog}>
        <Nahlad stav={stav} zariadenie="pocitac" nehybny />
      </div>
      <ol className={s.cesta}>{kroky.map(([kedy, suma, popis], i) => (
        <li key={kedy} style={{ "--c": FARBY[i], "--p": `${((i + 1) / kroky.length) * 100}%` } as React.CSSProperties}>
          <i>{kedy}</i><b>{eura(suma)}<small>s DPH · {eura(bezDph(suma))} bez DPH</small></b><span>{popis}</span>
        </li>))}
      </ol>
      <p className={s.rada}>Spolu {eura(cennik.cena)} s DPH, {eura(cennik.cenaBez)} bez DPH. Dve platby a nič viac — žiadny mesačný poplatok.</p>
      {chyb > 0 && <p className={s.rada}>Čo si nestihol, doplníme spolu. Ak chceš, môžeš si to <button type="button" className={s.odkaz} onClick={naKontrolu}>pozrieť ešte teraz</button>.</p>}
      </div><div><form onSubmit={odosli}><div className={s.dvojpole}>
        <label>Meno<input name="name" required minLength={2} autoComplete="name" /></label>
        <label>E-mail<input name="email" type="email" required autoComplete="email" defaultValue={stav.firma.email} /></label>
        <label>Telefón<input name="phone" type="tel" required autoComplete="tel" defaultValue={stav.firma.telefon} /></label></div>
        <label className={s.prepinac}><input type="checkbox" checked={naFirmu} onChange={(e) => setNaFirmu(e.target.checked)} /><span>Kupujem na firmu</span></label>
        {naFirmu && <>
          <label>Názov firmy<input name="firmaNazov" required maxLength={160} autoComplete="organization" defaultValue={stav.firma.nazov} /></label>
          <label>Fakturačná adresa<input name="firmaAdresa" required maxLength={240} autoComplete="street-address" defaultValue={[stav.firma.adresa, stav.firma.mesto].filter(Boolean).join(", ")} /></label>
          <div className={s.dvojpole}>
            <label>IČO<input name="ico" required inputMode="numeric" maxLength={20} /></label>
            <label>DIČ<input name="dic" maxLength={20} /></label>
            <label>IČ DPH, ak si platiteľ<input name="icDph" maxLength={20} placeholder="SK…" /></label></div>
        </>}
        <label>Čo ešte potrebuješ?<textarea name="message" rows={3} placeholder="Napr. doménu mojafirma.sk" /></label>
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className={s.skryte} />
        <label className={s.prepinac}><input name="suhlas" type="checkbox" required /><span>Súhlasím s <a href="/obchodne-podmienky" target="_blank">obchodnými podmienkami</a> a spracovaním údajov kvôli objednávke.</span></label>
        <button className={s.hlavne} disabled={caka}>{caka ? "Otváram platbu…" : `Objednať a zaplatiť ${eura(cennik.zaloha)}`}</button>
      </form>
      <small>Platí sa kartou cez Stripe. Údaje o karte nevidíme.{cennik.poznamka ? ` ${cennik.poznamka}` : ""}</small>
      {chyba && <p className={s.zle} role="alert">{chyba}</p>}</div></div>
    </Dialog>
  );
}

function DialogDopyt({ stav, odkaz, naOdkaz, zavri }: Pick<PropsObjednavky, "stav" | "odkaz" | "naOdkaz" | "zavri">) {
  const [chyba, setChyba] = useState(""); const [stavOdoslania, setS] = useState<"" | "caka" | "ok">("");
  const odosli = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget), t = (k: string) => String(d.get(k) ?? "").trim();
    if (t("website")) { setS("ok"); return; }
    if (t("phone").replace(/\D/g, "").length < 6) { setChyba("Doplň telefónne číslo."); return; }
    setS("caka"); setChyba("");
    try {
      const o = await uloz(stav, odkaz); naOdkaz(o);
      const sekcie = stav.sekcie.filter((x) => !x.skryta).map((x) => SCHEMA[x.typ].nazov).join(", ");
      const r = await posli("/api/contact", {
        name: t("name"), email: t("email"), phone: t("phone"), company: stav.firma.nazov, projectType: "web", siteOrSocial: adresaNavrhu(o.id), website: "", source: "/stavitel",
        message: [`Návrh zo staviteľa: ${adresaNavrhu(o.id)}`, `Odbor: ${odbor(stav.odbor).nazov}`, `Sekcie: ${sekcie}`, "", t("message") || "(bez poznámky)"].join("\n"), ...zdrojDoFormulara(),
      });
      const { leadId } = (await r.json().catch(() => ({}))) as { leadId?: number };
      trackLead({ formLocation: "stavitel", sluzba: "web", leadId: leadId ?? null, email: t("email"), phone: t("phone") });
      setS("ok");
    } catch (x) { setChyba((x as Error).message); setS(""); }
  };
  if (stavOdoslania === "ok") return <Dialog nazov="Návrh je u nás" zavri={zavri}><p>Ozveme sa ti a dohodneme, ako web dokončíme a spustíme. Svoj návrh môžeš medzitým ďalej upravovať.</p><button type="button" className={s.hlavne} onClick={zavri}>Späť do editora</button></Dialog>;
  return (
    <Dialog nazov="Chcem tento web" zavri={zavri}>
      <p>Pošli nám návrh. Doladíme ho, pripojíme doménu a formuláre a web spustíme. Cenu ti povieme vopred.</p>
      <form onSubmit={odosli}>
        <label>Meno<input name="name" required minLength={2} autoComplete="name" /></label>
        <label>E-mail<input name="email" type="email" required autoComplete="email" defaultValue={stav.firma.email} /></label>
        <label>Telefón<input name="phone" type="tel" required autoComplete="tel" defaultValue={stav.firma.telefon} /></label>
        <label>Čo ešte potrebuješ?<textarea name="message" rows={3} /></label>
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className={s.skryte} />
        <label className={s.prepinac}><input type="checkbox" required /><span>Súhlasím so spracovaním údajov kvôli tomuto dopytu.</span></label>
        <button className={s.hlavne} disabled={stavOdoslania === "caka"}>{stavOdoslania === "caka" ? "Posielam…" : "Poslať návrh"}</button>
      </form>
      {chyba && <p className={s.zle} role="alert">{chyba}</p>}
    </Dialog>
  );
}
