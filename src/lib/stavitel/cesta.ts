import type { Hodnota, Stav } from "./typy";

/** Zmení jednu hodnotu podľa cesty z náhľadu, napr.
 *  "firma.nazov" alebo "s12.zoznamy.polozky.0.nazov". Neznáma cesta
 *  nespraví nič — správy z náhľadu sa neberú ako dôveryhodné. */
export function nastav(stav: Stav, cesta: string, h: Hodnota): Stav {
  const c = cesta.split(".");
  if (c[0] === "firma" && c.length === 2) return typeof stav.firma[c[1] as "nazov"] === "string" ? { ...stav, firma: { ...stav.firma, [c[1]]: String(h) } } : stav;
  if (cesta === "hlavicka.tlacidlo") return { ...stav, hlavicka: { ...stav.hlavicka, tlacidlo: String(h) } };
  return {
    ...stav,
    sekcie: stav.sekcie.map((s) => {
      if (s.id !== c[0]) return s;
      if (c[1] === "data" && Object.hasOwn(s.data, c[2])) return { ...s, data: { ...s.data, [c[2]]: h } };
      if (c[1] === "zoznamy" && Object.hasOwn(s.zoznamy, c[2])) {
        const i = Number(c[3]);
        return { ...s, zoznamy: { ...s.zoznamy, [c[2]]: s.zoznamy[c[2]].map((p, j) => (j === i && Object.hasOwn(p, c[4]) ? { ...p, [c[4]]: h } : p)) } };
      }
      return s;
    }),
  };
}
