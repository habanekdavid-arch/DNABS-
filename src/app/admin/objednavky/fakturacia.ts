import { bezDph } from "@/data/stavitelCennik";
import type { Objednavka } from "@/lib/stavitel/objednavky";

/* ── PODKLADY NA FAKTÚRU ─────────────────────────────────────────────
   Faktúry vystavuje externá firma, tu len pripravujeme údaje:
   skopírovať k jednej objednávke alebo stiahnuť CSV za mesiac.
   Sumy sú v centoch, bez DPH aj s DPH.
   ─────────────────────────────────────────────────────────────────── */
export type Polozka = {
  co: "zaloha" | "doplatok";
  odberatel: string; adresa: string; ico: string; dic: string; icDph: string;
  polozka: string; bez: number; dph: number; sDph: number;
  /** ISO dátum platby, prázdne = ešte nezaplatené. */
  datum: string;
  /** Číslo platby v Stripe (id Checkout Session). */
  platba: string;
};

const datumSK = (iso: string) => (iso ? new Date(iso).toLocaleDateString("sk-SK") : "");
const suma = (centy: number) => (centy / 100).toLocaleString("sk-SK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Dve položky objednávky: záloha a doplatok. Ceny sú tie, s ktorými objednávka vznikla. */
export function polozky(o: Objednavka): Polozka[] {
  const odberatel = o.na_firmu ? o.fa_firma || o.firma : o.meno;
  const spolocne = { odberatel, adresa: o.fa_adresa, ico: o.ico, dic: o.dic, icDph: o.ic_dph };
  const riadok = (co: Polozka["co"], nazov: string, sDphCenty: number, datum: string, platba: string): Polozka => {
    const bez = bezDph(sDphCenty);
    return { co, ...spolocne, polozka: nazov, bez, dph: sDphCenty - bez, sDph: sDphCenty, datum, platba };
  };
  return [
    riadok("zaloha", `Web na mieru pre ${o.firma} — záloha`, o.zaloha, o.zaloha_zaplatene, o.zaloha_platba),
    riadok("doplatok", `Web na mieru pre ${o.firma} — doplatok`, o.cena - o.zaloha, o.doplatok_zaplatene, o.doplatok_platba),
  ];
}

/** Text do schránky: všetko, čo potrebuje ten, kto faktúru vystavuje. */
export function textNaFakturu(o: Objednavka): string {
  const p = polozky(o);
  const r = [
    `Odberateľ: ${p[0].odberatel}`,
    `Adresa: ${o.fa_adresa || "—"}`,
    `IČO: ${o.ico || "—"}`,
    `DIČ: ${o.dic || "—"}`,
    `IČ DPH: ${o.ic_dph || "—"}`,
    `Kontakt: ${o.meno}, ${o.email}, ${o.telefon}`,
    o.na_firmu ? "" : "Nekupuje na firmu (fyzická osoba).",
  ].filter(Boolean);
  r.push("");
  for (const x of p) {
    r.push(
      `Položka: ${x.polozka}`,
      `Suma bez DPH: ${suma(x.bez)} €`,
      `DPH: ${suma(x.dph)} €`,
      `Suma s DPH: ${suma(x.sDph)} €`,
      `Dátum platby: ${datumSK(x.datum) || "nezaplatené"}`,
      `Číslo platby v Stripe: ${x.platba || "—"}`,
      "",
    );
  }
  r.push(`Objednávka: ${o.id}`);
  return r.join("\n");
}

/** Hodnota, ktorú Excel nespustí ako vzorec. */
export function bezpecnaBunka(h: string): string {
  const v = h.replace(/[\r\n]+/g, " ");
  return /^[=+\-@\t]/.test(v) ? `'${v}` : v;
}
const bunka = (h: string) => `"${bezpecnaBunka(h).replace(/"/g, '""')}"`;

const HLAVICKA = ["Odberateľ", "Adresa", "IČO", "DIČ", "IČ DPH", "Položka", "Suma bez DPH", "DPH", "Suma s DPH", "Dátum platby", "Číslo platby v Stripe", "Objednávka"];

/** CSV so zaplatenými platbami za zvolený mesiac, napr. „2026-01“.
 *  Oddeľovač je bodkočiarka a čísla majú desatinnú čiarku, aby sa to
 *  v slovenskom Exceli otvorilo správne. Prvý znak je BOM kvôli diakritike. */
export function csvZaMesiac(objednavky: Objednavka[], mesiac: string): string {
  const riadky = objednavky
    .flatMap((o) => polozky(o).map((p) => [p, o] as const))
    .filter(([p]) => p.datum && p.platba && p.datum.slice(0, 7) === mesiac)
    .sort(([a], [b]) => a.datum.localeCompare(b.datum))
    .map(([p, o]) => [p.odberatel, p.adresa, p.ico, p.dic, p.icDph, p.polozka, suma(p.bez), suma(p.dph), suma(p.sDph), datumSK(p.datum), p.platba, o.id].map(bunka).join(";"));
  return `\uFEFF${[HLAVICKA.map(bunka).join(";"), ...riadky].join("\r\n")}\r\n`;
}

/** Mesiace, v ktorých naozaj niečo prišlo — najnovší prvý. */
export function mesiacePlatieb(objednavky: Objednavka[]): string[] {
  const m = new Set<string>();
  for (const o of objednavky) for (const p of polozky(o)) if (p.datum && p.platba) m.add(p.datum.slice(0, 7));
  return [...m].sort().reverse();
}
