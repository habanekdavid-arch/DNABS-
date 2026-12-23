import "server-only";
import type { Objednavka } from "./objednavky";

/* Nahodenie hotového webu na Vercel jedným tlačidlom z administrácie.
   Každý klient má vlastný projekt, takže sa mu dá pripojiť jeho doména. */
export const daSaNasadit = () => Boolean(process.env.VERCEL_NASADENIE_TOKEN);

export function nazovProjektu(o: Objednavka): string {
  const zaklad = o.firma.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "") || "web";
  return `${zaklad}-${o.id.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 6)}`;
}

export async function nasad(o: Objednavka, html: string): Promise<string> {
  const token = process.env.VERCEL_NASADENIE_TOKEN;
  if (!token) throw new Error("Chýba VERCEL_NASADENIE_TOKEN.");
  const tim = process.env.VERCEL_NASADENIE_TEAM;
  const hlavicky = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  const q = tim ? `teamId=${encodeURIComponent(tim)}` : "";
  const konfig = { headers: [{ source: "/(.*)", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }] }] };
  const r = await fetch(`https://api.vercel.com/v13/deployments?skipAutoDetectionConfirmation=1${q && `&${q}`}`, {
    method: "POST", headers: hlavicky,
    body: JSON.stringify({ name: nazovProjektu(o), target: "production", projectSettings: { framework: null }, files: [{ file: "index.html", data: html }, { file: "vercel.json", data: JSON.stringify(konfig) }] }),
  });
  type D = { id: string; url: string; alias?: string[]; readyState?: string; error?: { message?: string } };
  let d = (await r.json()) as D;
  if (!r.ok) throw new Error(`Vercel ${r.status}: ${d.error?.message ?? "neznáma chyba"}`);
  for (let i = 0; i < 20 && !["READY", "ERROR", "CANCELED"].includes(d.readyState ?? ""); i++) {
    await new Promise((x) => setTimeout(x, 1500));
    const s = await fetch(`https://api.vercel.com/v13/deployments/${d.id}?${q}`, { headers: hlavicky, cache: "no-store" });
    if (s.ok) d = (await s.json()) as D;
  }
  if (d.readyState !== "READY") throw new Error(d.readyState === "ERROR" ? "Vercel web nepostavil. Pozri si chybu vo Verceli." : "Vercel ešte nedokončil nahodenie. Skús to o chvíľu znova.");
  const adresa = [...(d.alias ?? [])].sort((a, b) => a.length - b.length)[0] ?? d.url;
  return `https://${adresa}`;
}
