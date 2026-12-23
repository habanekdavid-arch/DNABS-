import { JAZYKY_WEBU, MOTIVY, POZADIA, TYPY_SEKCII, type Hodnota, type Polozka, type Sekcia, type Stav, type Styl, type TypSekcie } from "./typy";
import { SCHEMA, noveId, type Pole } from "./schema";
import { jeHex } from "./farby";
import { IKONY } from "./ikony";
import { PISMA, tema } from "./temy";

/* Dáta z odkazu, zo súboru alebo z prehliadača môžu byť staré, poškodené
   alebo podvrhnuté. Táto funkcia z nich vždy spraví platný Stav: čo
   nepozná, zahodí, čo chýba, doplní. Beží v prehliadači aj na serveri. */

type O = Record<string, unknown>;
const jeO = (x: unknown): x is O => typeof x === "object" && x !== null && !Array.isArray(x);
const o = (x: unknown): O => (jeO(x) ? x : {});
const txt = (x: unknown, max: number, z = "") => (typeof x === "string" ? x.slice(0, max) : z);
const cis = (x: unknown, min: number, max: number, z: number) => (typeof x === "number" && Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : z);
const jedno = <T extends string>(x: unknown, m: readonly T[], z: T): T => (m.includes(x as T) ? (x as T) : z);
export const OBRAZOK_RE = /^(data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+|https:\/\/[^\s"'<>]+|\/stavitel\/koncepty\/[a-z0-9-]+\.webp)$/;
const obrazok = (x: unknown) => (typeof x === "string" && x.length < 900_000 && OBRAZOK_RE.test(x) ? x : "");

export const PISMO_RE = /^data:font\/(woff2|woff|ttf|otf);base64,[A-Za-z0-9+/=]+$/;
const vlastne = (x: unknown) => { const p = o(x); return typeof p.data === "string" && p.data.length < 700_000 && PISMO_RE.test(p.data) ? { nazov: txt(p.nazov, 60, "Vlastné písmo"), data: p.data } : null; };

function hodnota(p: Pole, x: unknown, z: Hodnota): Hodnota {
  switch (p.typ) {
    case "cislo": return cis(x, p.min ?? 0, p.max ?? 1e6, Number(z));
    case "prepinac": return typeof x === "boolean" ? x : Boolean(z);
    case "obrazok": return obrazok(x);
    case "volba": return jedno(x, p.volby!.map((v) => v[0]), String(z));
    case "ikona": return typeof x === "string" && (x === "" || x in IKONY) ? x : String(z);
    case "dlhy": return txt(x, 4000, String(z));
    default: return txt(x, 300, String(z));
  }
}
const polozka = (polia: Pole[], x: unknown, z: Record<string, Hodnota>): Polozka => Object.fromEntries(polia.map((p) => [p.k, hodnota(p, o(x)[p.k], z[p.k])]));

export function normalizuj(vstup: unknown): Stav | null {
  const v = o(vstup);
  if (v.v !== 1 || !Array.isArray(v.sekcie)) return null;
  const s = o(v.styl), f = o(v.firma), hl = o(v.hlavicka), seo = o(v.seo);
  const zakl = tema(txt(s.tema, 30)).styl;
  const pisma = PISMA.map((p) => p.id);
  const hex = (x: unknown, z: string) => (jeHex(x) ? x.toLowerCase() : z);
  const styl: Styl = {
    tema: zakl.tema, pozadie: hex(s.pozadie, zakl.pozadie), text: hex(s.text, zakl.text), akcent: hex(s.akcent, zakl.akcent), akcent2: hex(s.akcent2, zakl.akcent2),
    pismoNadpis: jedno(s.pismoNadpis, pisma, zakl.pismoNadpis), pismoText: jedno(s.pismoText, pisma, zakl.pismoText),
    vlastneNadpis: vlastne(s.vlastneNadpis), vlastneText: vlastne(s.vlastneText),
    hlava: jedno(s.hlava, ["nad", "vedla", "stred"], zakl.hlava), karty: jedno(s.karty, ["plocha", "ram", "linky"], zakl.karty),
    obraz: jedno(s.obraz, ["rovny", "obly", "obluk"], zakl.obraz), tlacidlo: jedno(s.tlacidlo, ["pilulka", "oble", "hranate"], zakl.tlacidlo),
    zaoblenie: cis(s.zaoblenie, 0, 40, zakl.zaoblenie), hustota: jedno(s.hustota, ["tesna", "bezna", "vzdusna"], zakl.hustota),
    nadpisy: cis(s.nadpisy, 0.7, 1.5, zakl.nadpisy), motiv: jedno(s.motiv, MOTIVY, zakl.motiv),
    znacka: jedno(s.znacka, ["ziadna", "text", "cislo"], zakl.znacka), zvyraznenie: jedno(s.zvyraznenie, ["farba", "obrys", "kurziva", "ciara"], zakl.zvyraznenie),
    verzalky: typeof s.verzalky === "boolean" ? s.verzalky : zakl.verzalky,
    animacie: typeof s.animacie === "boolean" ? s.animacie : true,
  };
  const ids = new Set<string>();
  const sekcie: Sekcia[] = v.sekcie.slice(0, 30).filter((x) => TYPY_SEKCII.includes(o(x).typ as TypSekcie)).map((x) => {
    const q = o(x), typ = q.typ as TypSekcie, sch = SCHEMA[typ];
    let id = typeof q.id === "string" && /^[a-z0-9]{1,24}$/i.test(q.id) ? q.id : noveId();
    if (ids.has(id)) id = noveId();
    ids.add(id);
    return {
      id, typ, variant: jedno(q.variant, sch.varianty.map((w) => w[0]), sch.varianty[0][0]), pozadie: jedno(q.pozadie, POZADIA, sch.pozadie), skryta: q.skryta === true,
      data: polozka(sch.polia, q.data, sch.data),
      zoznamy: Object.fromEntries(sch.zoznamy.map((z) => { const zoz = o(q.zoznamy)[z.k]; return [z.k, (Array.isArray(zoz) ? zoz : []).slice(0, z.max).map((i) => polozka(z.polia, i, z.nova))]; })),
    };
  });
  return {
    v: 1, odbor: txt(v.odbor, 40), jazyk: jedno(v.jazyk, JAZYKY_WEBU, "sk"),
    firma: {
      nazov: txt(f.nazov, 80), mesto: txt(f.mesto, 80), adresa: txt(f.adresa, 160), telefon: txt(f.telefon, 40), email: txt(f.email, 120), logo: obrazok(f.logo), instagram: txt(f.instagram, 200), facebook: txt(f.facebook, 200), dopytyUrl: txt(f.dopytyUrl, 300),
      hodiny: Array.from({ length: 7 }, (_, i) => { const x = Array.isArray(f.hodiny) ? f.hodiny[i] : ""; return typeof x === "string" && /^\d{1,2}:\d{2}-\d{1,2}:\d{2}$/.test(x) ? x : ""; }),
    },
    styl, seo: { titulok: txt(seo.titulok, 120), popis: txt(seo.popis, 320), adresa: txt(seo.adresa, 200) },
    hlavicka: { tlacidlo: txt(hl.tlacidlo, 40), ciel: jedno(hl.ciel, TYPY_SEKCII, "kontakt"), menu: hl.menu !== false },
    sekcie, vlastneCss: txt(v.vlastneCss, 8000),
  };
}
