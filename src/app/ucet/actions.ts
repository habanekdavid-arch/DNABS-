"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { privela } from "@/lib/stavitel/ulozisko";
import { odhlas, posliOdkaz, prihlas, upravEmail } from "@/lib/ucty";

export type StavPrihlasenia = { stav: "" | "poslane" | "chyba"; text: string; url?: string };

export async function poziadajOdkaz(_: StavPrihlasenia, d: FormData): Promise<StavPrihlasenia> {
  const email = upravEmail(d.get("email"));
  if (!email) return { stav: "chyba", text: "Skontroluj e-mail, niečo v ňom chýba." };
  if (privela({ headers: await headers() }, "prihlasenie", 6)) return { stav: "chyba", text: "Priveľa pokusov. Skús to o desať minút." };
  try {
    const { ok, url } = await posliOdkaz(email);
    if (ok) return { stav: "poslane", text: email, url };
  } catch (e) { console.error("ucet: odkaz sa nevytvoril:", (e as Error).name); }
  return { stav: "chyba", text: "E-mail sa nepodarilo poslať. Skús to o chvíľu znova." };
}

/** Prihlási až po kliknutí. Programy, ktoré odkazy v e-mailoch vopred
 *  otvárajú, by inak jednorazový odkaz minuli skôr než človek. */
export async function prihlasKodom(kod: string): Promise<{ chyba: string }> {
  const u = await prihlas(kod).catch((e: Error) => { console.error("ucet: prihlásenie zlyhalo:", e.name); return null; });
  if (u) redirect("/ucet");
  return { chyba: "Odkaz už neplatí alebo sa použil. Nechaj si poslať nový." };
}

export async function odhlasMa() { await odhlas(); redirect("/ucet"); }
