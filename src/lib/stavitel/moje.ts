/* ── ČO SI PAMÄTÁ TENTO PREHLIADAČ ───────────────────────────────────
   Uložené návrhy s tajným kľúčom na úpravu a rozrobená objednávka.
   Vďaka tomu autor upravuje svoj web, nie jeho kópiu, po prihlásení si
   ho pridá do účtu a k nedokončenej platbe sa vie vrátiť.
   ─────────────────────────────────────────────────────────────────── */
export type MojNavrh = { id: string; kluc: string };
const NAVRHY = "dnabs-navrhy", OBJEDNAVKA = "dnabs-objednavka", PLATBA = "dnabs-platba";

const citaj = (u: () => Storage, k: string) => { try { return u().getItem(k) ?? ""; } catch { return ""; } };
const pis = (u: () => Storage, k: string, v: string) => { try { if (v) u().setItem(k, v); else u().removeItem(k); } catch { /* Súkromné okno bez úložiska. */ } };
const trvale = () => window.localStorage, karta = () => window.sessionStorage;

export function mojeNavrhy(): MojNavrh[] {
  try {
    const x = JSON.parse(citaj(trvale, NAVRHY) || "[]") as unknown;
    return Array.isArray(x) ? x.filter((n): n is MojNavrh => typeof n?.id === "string" && typeof n?.kluc === "string") : [];
  } catch { return []; }
}
export const mojNavrh = (id: string) => mojeNavrhy().find((n) => n.id === id) ?? null;
export function zapamatajNavrh(n: MojNavrh) {
  /* Prihlásený majiteľ kľúč nemá, a teda ani nie je čo pamätať. */
  if (n.kluc) pis(trvale, NAVRHY, JSON.stringify([n, ...mojeNavrhy().filter((x) => x.id !== n.id)].slice(0, 30)));
}

/** Objednávka, pri ktorej sa práve otvára platba. */
export function zapamatajObjednavku(token: string) { pis(trvale, OBJEDNAVKA, token); pis(karta, PLATBA, token); }
export const rozrobenaObjednavka = () => citaj(trvale, OBJEDNAVKA);
export const zabudniObjednavku = () => { pis(trvale, OBJEDNAVKA, ""); pis(karta, PLATBA, ""); };
/** Kto sa z platby vrátil šípkou späť, má tu token. Prečíta sa len raz. */
export function navratZPlatby(): string { const t = citaj(karta, PLATBA); if (t) pis(karta, PLATBA, ""); return t; }
