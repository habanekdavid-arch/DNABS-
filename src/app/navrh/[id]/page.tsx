import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { normalizuj } from "@/lib/stavitel/normalizuj";
import { nacitajNavrh } from "@/lib/stavitel/ulozisko";
import { vykresliDokument } from "@/lib/stavitel/vykresli";
import logo from "@/assets/dnabs-logo-long.svg";
import styles from "./page.module.css";

/* Cudzí obsah na našej doméne: neindexovať a držať v izolovanom ráme. */
export const metadata: Metadata = { title: "Návrh webu", robots: { index: false, follow: false } };

export default async function Navrh({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const z = await nacitajNavrh(id);
  const stav = z && normalizuj(z.data);
  if (!stav) notFound();
  return (
    <div className={styles.obal}>
      <div className={styles.lista}>
        <Link href="/" className={styles.znacka} aria-label="DNABS, úvod"><Image src={logo} alt="" /></Link>
        <span className={styles.nazov}>Ukážka návrhu <b>{stav.firma.nazov}</b></span>
        <Link href={`/stavitel?navrh=${id}`} className={styles.cta}><i aria-hidden />Upraviť vlastnú kópiu</Link>
      </div>
      <iframe title={`Návrh webu ${stav.firma.nazov}`} sandbox="allow-scripts allow-popups allow-forms" srcDoc={vykresliDokument(stav, "ukazka")} />
    </div>
  );
}
