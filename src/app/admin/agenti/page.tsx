import Link from "next/link";
import { currentUser } from "@clerk/nextjs/server";
import { UserButton } from "@clerk/nextjs";
import { isAdminEmail } from "@/lib/admin";
import { vsetciAgenti } from "@/lib/agenti/objednavky";
import Zoznam from "./Zoznam";
import styles from "../admin.module.css";

export default async function AdminAgenti({ searchParams }: { searchParams: Promise<{ sprava?: string }> }) {
  const user = await currentUser();
  if (!isAdminEmail(user?.primaryEmailAddress?.emailAddress)) return <div className={styles.deniedWrap}><p>Prístup zamietnutý.</p><Link href="/admin/sign-in">Prihlásiť sa iným účtom →</Link></div>;
  const { sprava } = await searchParams;
  const o = await vsetciAgenti().catch((e) => { console.error("admin agenti:", e); return null; });
  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div><div className={styles.title}>Agenti</div><div className={styles.subtitle}>objednávky: nastavenie a mesačný paušál</div></div>
        <div className={styles.headerActions}>
          <Link href="/admin" className={styles.backToSite}>← Prehľad</Link>
          <UserButton />
        </div>
      </div>
      {o ? <Zoznam objednavky={o} sprava={sprava} /> : <p className={styles.empty}>Tabuľka agentov ešte neexistuje. Spusti v Neone migracie/005-agenti.sql.</p>}
    </div>
  );
}
