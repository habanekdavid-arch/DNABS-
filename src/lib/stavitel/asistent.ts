import { kontrast } from "./farby";
import { koncept, zostav } from "./koncepty";
import { odbor } from "./odbory";
import { SCHEMA } from "./schema";
import type { Sekcia, Stav } from "./typy";

/* ── ASISTENT ────────────────────────────────────────────────────────
   Laik nevie, kedy je web hotový. Asistent mu to povie: pri každom
   kroku jednou vetou, čo tu má spraviť, a čo z toho ešte chýba.
   Nič nevypisuje ako chybu — je to zoznam, ktorý sa odškrtáva.

   Povinná úloha drží krok neodškrtnutý. Nepovinná je len rada, krok
   ide ďalej aj bez nej — fotky ani iné farby nikto mať nemusí.
   ─────────────────────────────────────────────────────────────────── */

export type Uloha = {
  /** Čo má klient spraviť. Jedna veta, bez odborných slov. */
  text: string;
  hotovo: boolean;
  /** Rada, nie podmienka: krok je hotový, aj keď ju nesplní. */
  nepovinne?: boolean;
  /** id poľa v paneli, na ktoré kliknutie skočí. */
  pole?: string;
};

export type Rada = {
  /** Načo je tento krok. Jedna veta. */
  veta: string;
  ulohy: Uloha[];
  /** Všetky povinné úlohy kroku sú splnené. */
  hotovo: boolean;
};

const prazdne = (h: unknown) => !String(h ?? "").trim();
const maEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());
const maTelefon = (t: string) => {
  const c = t.replace(/\D/g, "");
  return c.length >= 9 && c.length <= 15 && !/[a-záäčďéíĺľňóôŕšťúýž]/i.test(t);
};

/** Kde na webe je ponuka. Rovnaké poradie ako v Kroky.tsx. */
function ponuka(stav: Stav) {
  return stav.sekcie.find((q) => !q.skryta && (q.typ === "sluzby" || q.typ === "cennik" || q.typ === "kalkulacka" || q.typ === "rezervacia")) ?? null;
}

/** Každé miesto na webe, kam patrí obrázok — má tam klient svoju fotku? */
function maFotku(stav: Stav): boolean {
  for (const x of stav.sekcie) {
    if (x.skryta) continue;
    const sch = SCHEMA[x.typ];
    if (sch.polia.some((p) => p.typ === "obrazok" && !prazdne(x.data[p.k]))) return true;
    for (const z of sch.zoznamy) {
      const pole = z.polia.find((p) => p.typ === "obrazok");
      if (pole && (x.zoznamy[z.k] ?? []).some((p) => !prazdne(p[pole.k]))) return true;
    }
  }
  return false;
}

/** Rady pre všetkých päť krokov naraz. Vzor sa zostaví len raz. */
export function rady(stav: Stav): Rada[] {
  const o = odbor(stav.odbor);
  const k = koncept(stav.styl.tema);
  /* Vzorové texty konceptu — podľa nich vieme, čo klient ešte neprepísal. */
  const vzor: Sekcia[] = k ? zostav({ odbor: k.odbor, nazov: "", mesto: "", telefon: "", email: "", ciel: k.ciel, tema: k.id }).sekcie : [];
  const vzorHero = vzor.find((x) => x.typ === "hero");
  const jeVzorovy = (pole: "nadpis" | "podnadpis", h: string) => h === o[pole] || h === String(vzorHero?.data[pole] ?? "\u0000");

  const hotovo = (u: Uloha[]) => u.every((x) => x.hotovo || x.nepovinne);
  const zRad = (veta: string, ulohy: Uloha[]): Rada => ({ veta, ulohy, hotovo: hotovo(ulohy) });

  /* 1. Úvod */
  const hero = stav.sekcie.find((x) => x.typ === "hero");
  const nadpis = String(hero?.data.nadpis ?? ""), pod = String(hero?.data.podnadpis ?? "");
  const uvod: Uloha[] = [
    { text: "Napíš názov svojej firmy.", pole: "k-nazov", hotovo: Boolean(stav.firma.nazov.trim()) && stav.firma.nazov.trim() !== "Názov firmy" },
  ];
  if (hero) uvod.push(
    { text: "Prepíš hlavný nadpis na svoj — jedna veta o tom, čo robíš.", pole: "k-nadpis", hotovo: !prazdne(nadpis) && !jeVzorovy("nadpis", nadpis) },
    { text: "Napíš vetu pod nadpis: komu a kde to robíš.", pole: "k-pod", hotovo: !prazdne(pod) && !jeVzorovy("podnadpis", pod) },
  );

  /* 2. Ponuka */
  const p = ponuka(stav);
  let ponukaRada: Rada;
  if (!p) ponukaRada = zRad("Tento web zatiaľ nemá časť s ponukou. Pridať ju môžeš vo Viac možností.", []);
  else {
    const kluc = p.typ === "kalkulacka" ? "typy" : "polozky";
    const polozky = p.zoznamy[kluc] ?? [];
    const vzorSekcia = vzor.find((q) => q.typ === p.typ);
    const vzorovaCena = polozky.some((q) => (
      o.sluzby.some(([, m, , c]) => c && q.nazov === m && q.cena === c)
      || (vzorSekcia?.zoznamy[kluc] ?? []).some((r) => r.nazov === q.nazov && String(r.cena ?? "") === String(q.cena ?? ""))
    ));
    const maCeny = p.typ !== "rezervacia";
    const u: Uloha[] = [
      { text: polozky.length ? "Nechaj tu len to, čo naozaj ponúkaš, a prepíš to svojimi slovami." : "Pridaj aspoň jednu vec, ktorú ponúkaš.", hotovo: polozky.length > 0 && polozky.every((q) => !prazdne(q.nazov)) },
    ];
    /* Nežiadame cenu pri každom riadku — niečo býva „dohodou“. Ide o to,
       aby na webe neostali cudzie, vzorové sumy. */
    if (maCeny) u.push({ text: "Prepíš ceny na svoje. Vzorové ceny by zákazníka mrzeli.", hotovo: polozky.length > 0 && !vzorovaCena });
    ponukaRada = zRad(`${SCHEMA[p.typ].nazov}: napíš, čo ponúkaš a za koľko.`, u);
  }

  /* 3. Obrázky */
  const obrazky = zRad("Fotky nie sú povinné. Kým nemáš svoje, web ukazuje kresby v tvojich farbách.", [
    { text: "Pridaj aspoň jednu svoju fotku — vlastné fotky predávajú najlepšie.", nepovinne: true, hotovo: maFotku(stav) },
  ]);

  /* 4. Vzhľad */
  const vzhlad = zRad("Vyber farby a písmo, ktoré sedia tvojej firme. Zmenu vidíš hneď v náhľade.", [
    { text: "Zvoľ farby, na ktorých sa text dá prečítať.", hotovo: kontrast(stav.styl.text, stav.styl.pozadie) >= 4.5 },
  ]);

  /* 5. Kontakt */
  const f = stav.firma;
  const maRezervaciu = stav.sekcie.some((x) => !x.skryta && x.typ === "rezervacia");
  const kontakt: Uloha[] = [
    { text: "Napíš telefón, na ktorý ti zákazník zavolá.", pole: "k-tel", hotovo: Boolean(f.telefon.trim()) && maTelefon(f.telefon) },
    { text: "Napíš e-mail. Chodia naň správy z formulára.", pole: "k-mail", hotovo: maEmail(f.email) },
    { text: "Napíš mesto, aby ťa ľudia našli aj na Googli.", pole: "k-mesto", hotovo: !prazdne(f.mesto) },
  ];
  if (maRezervaciu) kontakt.push({ text: "Vyplň otváracie hodiny, inak rezervácia nemá čo ponúknuť.", hotovo: f.hodiny.some(Boolean) });

  return [
    zRad("Toto uvidí návštevník ako prvé. Povedz mu, kto si a čo robíš.", uvod),
    ponukaRada,
    obrazky,
    vzhlad,
    zRad("Bez kontaktu sa ti zákazník nemá ako ozvať.", kontakt),
  ];
}
