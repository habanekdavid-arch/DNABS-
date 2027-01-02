/** Počítanie s farbami — aby si človek vybral ľubovoľnú farbu a web
 *  ostal čitateľný. Text na tlačidlách a šedé odtiene sa dopočítajú. */

export const jeHex = (h: unknown): h is string => typeof h === "string" && /^#[0-9a-f]{6}$/i.test(h);

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hex = (c: number[]) => `#${c.map((x) => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, "0")).join("")}`;

/** Zmieša dve farby; pomer 0 = prvá, 1 = druhá. */
export function zmiesaj(a: string, b: string, pomer: number): string {
  const [x, y] = [rgb(a), rgb(b)];
  return hex(x.map((c, i) => c + (y[i] - c) * pomer));
}

function jas(h: string): number {
  const [r, g, b] = rgb(h).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Kontrast podľa WCAG, 1 – 21. */
export function kontrast(a: string, b: string): number {
  const [x, y] = [jas(a), jas(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Čitateľnejšia z dvoch farieb na danom podklade. */
export const naPodklad = (podklad: string, a = "#ffffff", b = "#111111") =>
  kontrast(podklad, a) >= kontrast(podklad, b) ? a : b;

/** Tlmený text: čo najsvetlejší, ale stále aspoň 4,6 : 1. */
export function tlmeny(text: string, pozadie: string): string {
  for (let p = 0.42; p > 0; p -= 0.04) {
    const c = zmiesaj(text, pozadie, p);
    if (kontrast(c, pozadie) >= 4.6) return c;
  }
  return text;
}

/** Akcent použitý ako text. Keď nie je čitateľný, posunie sa k farbe textu. */
export function akcentAkoText(akcent: string, pozadie: string, text: string): string {
  for (let p = 0; p <= 1; p += 0.08) {
    const c = zmiesaj(akcent, text, p);
    if (kontrast(c, pozadie) >= 4.5) return c;
  }
  return text;
}

export type Farby = { pozadie: string; text: string; akcent: string; akcent2: string };

/** Keď sa text na pozadí nedá prečítať, vymení ho za čitateľný.
 *  Akcent, ktorý by s pozadím splynul, posunie na opačnú stranu. */
export function citatelne(f: Farby): Farby {
  const text = kontrast(f.text, f.pozadie) >= 4.5 ? f.text : naPodklad(f.pozadie, "#f7f5f1", "#17171a");
  const a = (x: string) => (kontrast(x, f.pozadie) >= 1.35 ? x : text);
  return { ...f, text, akcent: a(f.akcent), akcent2: a(f.akcent2) };
}
