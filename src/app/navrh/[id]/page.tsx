import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Ukazka from "@/components/stavitel/Ukazka";
import { normalizuj } from "@/lib/stavitel/normalizuj";
import { jeObjednany } from "@/lib/stavitel/objednavky";
import { cennik } from "@/lib/stavitel/platby";
import { DNI_NA_WEB } from "@/lib/stavitel/posta";
import { nacitajNavrh } from "@/lib/stavitel/ulozisko";
import { ucet } from "@/lib/ucty";

/* Cudzí obsah na našej doméne: neindexovať a držať v izolovanom ráme. */
export const metadata: Metadata = { title: "Náhľad webu", robots: { index: false, follow: false } };

export default async function Navrh({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const z = await nacitajNavrh(id);
  const stav = z && normalizuj(z.data);
  if (!stav) notFound();
  const [objednany, u] = await Promise.all([jeObjednany(id).catch(() => false), z.ucet_id ? ucet() : null]);
  return <Ukazka id={id} povodny={stav} cennik={cennik()} dni={DNI_NA_WEB} objednany={objednany} majitel={Boolean(u && u.id === z.ucet_id)} />;
}
