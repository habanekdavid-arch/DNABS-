"use server";

import { currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { del } from "@vercel/blob";
import { isAdminEmail } from "@/lib/admin";
import { getSql } from "@/lib/db";
import { LEAD_STATUSES } from "@/lib/leadStatus";
import { spustiMigracie } from "@/lib/migracie";

async function requireAdmin() {
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress;
  if (!isAdminEmail(email)) throw new Error("Unauthorized");
}

export async function setLeadStatus(id: number, status: string) {
  await requireAdmin();

  const isValid = LEAD_STATUSES.some((s) => s.value === status);
  if (!isValid) throw new Error("Invalid status");

  const sql = getSql();
  await sql`UPDATE leads SET status = ${status} WHERE id = ${id}`;
  revalidatePath("/admin");
  revalidatePath(`/admin/leads/${id}`);
}

export async function deleteLead(id: number) {
  await requireAdmin();

  const sql = getSql();
  const rows = (await sql`SELECT attachment_url FROM leads WHERE id = ${id}`) as {
    attachment_url: string | null;
  }[];

  if (rows[0]?.attachment_url) {
    try {
      await del(rows[0].attachment_url);
    } catch (err) {
      console.error("deleteLead: failed to delete attachment blob:", err);
    }
  }

  await sql`DELETE FROM leads WHERE id = ${id}`;
  revalidatePath("/admin");
  redirect("/admin");
}

/** Vytvorí chýbajúce tabuľky a stĺpce priamo z administrácie, nech sa
 *  netreba prihlasovať do Neonu. Všetky migrácie sú písané tak, že sa
 *  dajú spustiť opakovane — existujúce dáta sa nedotkne. */
export async function spustiMigracieAkcia() {
  await requireAdmin();
  try {
    const v = await spustiMigracie();
    const zle = v.filter((x) => x.chyba);
    revalidatePath("/admin");
    revalidatePath("/admin/objednavky");
    revalidatePath("/admin/agenti");
    revalidatePath("/admin/navrhy");
    if (zle.length) return { ok: false, sprava: zle.map((x) => `${x.subor}: ${x.chyba}`).join(" · ") };
    return { ok: true, sprava: `Hotovo. Prešlo ${v.length} ${v.length === 1 ? "migrácia" : v.length < 5 ? "migrácie" : "migrácií"}, spolu ${v.reduce((n, x) => n + x.prikazov, 0)} príkazov.` };
  } catch (e) {
    return { ok: false, sprava: (e as Error).message };
  }
}
