"use server";

import { currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdminEmail } from "@/lib/admin";
import { agentPodlaId, zmenAgenta } from "@/lib/agenti/objednavky";
import { postaSpustenie } from "@/lib/agenti/platby";

async function lenAdmin() {
  const user = await currentUser();
  if (!isAdminEmail(user?.primaryEmailAddress?.emailAddress)) throw new Error("Unauthorized");
}
const spat = (sprava: string): never => { revalidatePath("/admin/agenti"); redirect(`/admin/agenti?sprava=${encodeURIComponent(sprava)}`); };

/** Zaplatené → staviame. Potvrdenie, že sme sa do toho pustili. */
export async function zacniStavat(id: string) {
  await lenAdmin();
  const po = await zmenAgenta(id, { stav: "stavame" }, ["zaplatena"]);
  return spat(po ? "Označené ako rozrobené." : "V tomto stave sa to nedá.");
}

/** Staviame → beží. Klientovi odíde e-mail, že agent robí. */
export async function spusti(id: string) {
  await lenAdmin();
  const po = await zmenAgenta(id, { stav: "bezi" }, ["zaplatena", "stavame"]);
  if (!po) return spat("Spustiť sa dá až zaplatený agent.");
  await postaSpustenie(po);
  return spat("Agent je spustený. Klient dostal e-mail.");
}

/** Nezaplatenú objednávku zmažeme zo zoznamu. Zaplatenú nie — tam sa
 *  najprv ruší predplatné a vracajú peniaze v Stripe. */
export async function zrusAgenta(id: string) {
  await lenAdmin();
  const o = await agentPodlaId(id);
  if (o?.platba) return spat("Zaplatenú objednávku zruš najprv v Stripe — zastav predplatné a prípadne vráť peniaze.");
  const po = await zmenAgenta(id, { stav: "zrusena" }, ["caka"]);
  return spat(po ? "Objednávka je zrušená." : "V tomto stave sa to nedá.");
}

/** Vlastná poznámka k objednávke — čo sme dohodli, čo ešte chýba. */
export async function ulozPoznamku(id: string, f: FormData) {
  await lenAdmin();
  await zmenAgenta(id, { poznamka: String(f.get("poznamka") ?? "").trim().slice(0, 2000) });
  return spat("Poznámka je uložená.");
}
