import type { Stav } from "./typy";

/* Rozrobený návrh v prehliadači. IndexedDB a nie localStorage, lebo ten
   má strop okolo 5 MB a pár fotiek by ho naplnilo. */
const otvor = () => new Promise<IDBDatabase>((ok, zle) => {
  const r = indexedDB.open("dnabs-stavitel", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("navrh");
  r.onsuccess = () => ok(r.result);
  r.onerror = () => zle(r.error);
});
async function praca<T>(rezim: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | null> {
  try {
    const db = await otvor();
    return await new Promise((ok, zle) => { const r = f(db.transaction("navrh", rezim).objectStore("navrh")); r.onsuccess = () => ok(r.result); r.onerror = () => zle(r.error); });
  } catch { return null; /* Súkromné okno — návrh platí do zatvorenia karty. */ }
}
export type Rozrobene = { stav: Stav; odkaz: { id: string; kluc: string } | null };
export const nacitajRozrobene = () => praca<unknown>("readonly", (s) => s.get("posledny"));
export const ulozRozrobene = async (r: Rozrobene) => (await praca("readwrite", (s) => s.put(r, "posledny"))) !== null;

/** Zmenší fotku na rozumnú veľkosť priamo v prehliadači. */
export async function zmensi(subor: File, strana = 1600): Promise<string> {
  if (!/^image\//.test(subor.type)) throw new Error("Toto nie je obrázok.");
  const url = URL.createObjectURL(subor);
  try {
    const img = new Image();
    await new Promise<void>((ok, zle) => { img.onload = () => ok(); img.onerror = () => zle(new Error("Obrázok sa nedá otvoriť. Skús JPG alebo PNG.")); img.src = url; });
    const sirka = img.naturalWidth || 800, vyska = img.naturalHeight || 600;
    const c = document.createElement("canvas");
    let mierka = Math.min(1, strana / Math.max(sirka, vyska));
    for (let i = 0; ; i++) {
      c.width = Math.max(1, Math.round(sirka * mierka)); c.height = Math.max(1, Math.round(vyska * mierka));
      const x = c.getContext("2d")!;
      const priehladny = /png|svg|webp|gif/.test(subor.type);
      x.drawImage(img, 0, 0, c.width, c.height);
      let u = c.toDataURL("image/webp", 0.8);
      /* Staršie Safari WebP nevie a vráti obrovské PNG. */
      if (!u.startsWith("data:image/webp") && !(priehladny && u.length < 300_000)) u = c.toDataURL("image/jpeg", 0.8);
      if (u.length < 420_000 || i >= 5) return u;
      mierka *= 0.78;
    }
  } finally { URL.revokeObjectURL(url); }
}

/** Prečíta súbor s písmom. Druh určí podľa obsahu, nie podľa prípony. */
export async function nacitajPismo(subor: File): Promise<{ nazov: string; data: string }> {
  if (subor.size > 480_000) throw new Error("Písmo má viac než 480 kB. Skús súbor WOFF2, býva najmenší.");
  const b = new Uint8Array(await subor.arrayBuffer());
  const z = String.fromCharCode(...b.slice(0, 4));
  const druh = z === "wOF2" ? "woff2" : z === "wOFF" ? "woff" : z === "OTTO" ? "otf" : z === "true" || z === "\0\u0001\0\0" ? "ttf" : "";
  if (!druh) throw new Error("Toto nie je písmo. Vyber súbor WOFF2, WOFF, TTF alebo OTF.");
  let t = "";
  for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.slice(i, i + 8192));
  return { nazov: subor.name.replace(/\.[^.]+$/, "").slice(0, 60), data: `data:font/${druh};base64,${btoa(t)}` };
}

export function stiahni(obsah: Blob, meno: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(obsah); a.download = meno;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
