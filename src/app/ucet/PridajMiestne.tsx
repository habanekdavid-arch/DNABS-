"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { mojeNavrhy } from "@/lib/stavitel/moje";

/** Návrhy, ktoré človek spravil v tomto prehliadači pred prihlásením,
 *  pridá do jeho účtu. Nič nevykresľuje. */
export default function PridajMiestne({ mam }: { mam: string[] }) {
  const router = useRouter();
  const kluc = mam.join();
  useEffect(() => {
    const nove = mojeNavrhy().filter((n) => !kluc.split(",").includes(n.id));
    if (!nove.length) return;
    let plati = true;
    void Promise.all(nove.map(async (n) => {
      try { const r = await fetch("/api/ucet/navrh", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(n) }); return r.ok && ((await r.json()) as { ok: boolean }).ok; } catch { return false; }
    })).then((v) => { if (plati && v.some(Boolean)) router.refresh(); });
    return () => { plati = false; };
  }, [kluc, router]);
  return null;
}
