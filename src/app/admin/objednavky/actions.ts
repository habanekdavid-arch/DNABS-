"use server";

import { currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdminEmail } from "@/lib/admin";
import { nasad } from "@/lib/stavitel/nasadenie";
import { normalizuj } from "@/lib/stavitel/normalizuj";
import { objednavkaPodlaId, vsetkyObjednavky, zmenObjednavku } from "@/lib/stavitel/objednavky";
import { postaOdovzdanie } from "@/lib/stavitel/posta";
import { zoZaskrtnutych } from "@/lib/stavitel/kroky";
import { nacitajNavrh, ulozNavrh } from "@/lib/stavitel/ulozisko";
import { vykresliDokument } from "@/lib/stavitel/vykresli";
import { csvZaMesiac } from "./fakturacia";

async function lenAdmin() {
  const user = await currentUser();
  if (!isAdminEmail(user?.primaryEmailAddress?.emailAddress)) throw new Error("Unauthorized");
}
const spat = (sprava: string): never => { revalidatePath("/admin/objednavky"); redirect(`/admin/objednavky?sprava=${encodeURIComponent(sprava)}`); };

export async function nahodWeb(id: string) {
  await lenAdmin();
  const o = await objednavkaPodlaId(id);
  if (!o) return spat("Objednávka sa nenašla.");
  if (o.stav === "caka" || o.stav === "zrusena") return spat("Najprv musí prísť záloha.");
  const z = await nacitajNavrh(o.navrh_id), stav = z && normalizuj(z.data);
  if (!stav) return spat("Návrh sa nenašiel.");
  let von: string;
  try {
    const url = await nasad(o, vykresliDokument(stav, "hotovy"));
    await zmenObjednavku(id, { web_url: url, ...(o.stav === "zaplatena" ? { stav: "pracujeme" as const } : {}) }, ["zaplatena", "pracujeme", "online", "hotova"]);
    von = `Nahodené: ${url}`;
  } catch (e) { von = (e as Error).message; }
  return spat(von);
}

/** Doladený návrh zo staviteľa nahradí ten, čo klient objednal. */
export async function vymenNavrh(id: string, f: FormData) {
  await lenAdmin();
  const n = /([A-Za-z0-9_-]{12})\/?$/.exec(String(f.get("navrh") ?? "").trim())?.[1] ?? "";
  const z = await nacitajNavrh(n), stav = z && normalizuj(z.data);
  if (!stav) return spat("Takýto návrh neexistuje. Vlož odkaz z tlačidla Zdieľať.");
  await zmenObjednavku(id, { navrh_id: (await ulozNavrh(stav)).id });
  return spat("Návrh je vymenený. Aby sa zmena ukázala na webe, nahoď ho znova.");
}

export async function ulozAdresu(id: string, f: FormData) {
  await lenAdmin();
  const u = String(f.get("web") ?? "").trim();
  if (!/^https:\/\/[^\s"'<>]+\.[^\s"'<>]+$/.test(u)) return spat("Adresa musí začínať https://");
  await zmenObjednavku(id, { web_url: u });
  return spat("Adresa webu je uložená.");
}

export async function odovzdaj(id: string) {
  await lenAdmin();
  const o = await objednavkaPodlaId(id);
  if (!o?.web_url) return spat("Najprv web nahoď alebo doplň jeho adresu.");
  const po = await zmenObjednavku(id, { stav: "online" }, ["zaplatena", "pracujeme"]);
  if (!po) return spat("Túto objednávku sa v tomto stave odovzdať nedá.");
  await postaOdovzdanie(po);
  return spat("Odovzdané. Klient dostal e-mail s odkazom na web a doplatok.");
}

/** Kontrolný zoznam: čo je na objednávke hotové. Posielajú sa všetky
 *  zaškrtnuté naraz, takže odškrtnutie funguje rovnako ako zaškrtnutie. */
export async function ulozKroky(id: string, f: FormData) {
  await lenAdmin();
  await zmenObjednavku(id, { kroky: zoZaskrtnutych(f.getAll("krok").map(String)) });
  return spat("Kontrolný zoznam je uložený.");
}

export async function zrus(id: string) {
  await lenAdmin();
  const po = await zmenObjednavku(id, { stav: "zrusena" }, ["caka"]);
  return spat(po ? "Objednávka je zrušená." : "Zaplatenú objednávku takto zrušiť nejde. Najprv vráť peniaze v Stripe.");
}

/** Podklady na faktúry za zvolený mesiac. Faktúry vystavuje externá firma,
 *  my len odovzdáme zoznam zaplatených platieb. */
export async function csvPlatieb(mesiac: string): Promise<{ nazov: string; obsah: string } | { chyba: string }> {
  await lenAdmin();
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mesiac)) return { chyba: "Vyber mesiac." };
  const o = await vsetkyObjednavky().catch((e) => { console.error("admin csv:", e); return null; });
  if (!o) return { chyba: "Objednávky sa nepodarilo načítať." };
  const obsah = csvZaMesiac(o, mesiac);
  if (obsah.split("\r\n").length <= 2) return { chyba: `Za ${mesiac} neprišla žiadna platba.` };
  return { nazov: `dnabs-platby-${mesiac}.csv`, obsah };
}
