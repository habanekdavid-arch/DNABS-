import Link from "next/link";
import { currentUser } from "@clerk/nextjs/server";
import { UserButton } from "@clerk/nextjs";
import { isAdminEmail } from "@/lib/admin";
import { daSaNasadit } from "@/lib/stavitel/nasadenie";
import { vsetkyObjednavky } from "@/lib/stavitel/objednavky";
import Zoznam from "./Zoznam";
import styles from "../admin.module.css";

/* Nahodenie na Vercel trvá niekoľko sekúnd. */
export const maxDuration = 60;

export default async function AdminObjednavky({ searchParams }: { searchParams: Promise<{ sprava?: string }> }) {
  const user = await currentUser();
  if (!isAdminEmail(user?.primaryEmailAddress?.emailAddress)) return <div className={styles.deniedWrap}><p>Prístup zamietnutý.</p><Link href="/admin/sign-in">Prihlásiť sa iným účtom →</Link></div>;
  const { sprava } = await searchParams;
  const o = await vsetkyObjednavky().catch((e) => { console.error("admin objednávky:", e); return null; });
  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div><div className={styles.title}>Weby zo staviteľa</div><div className={styles.subtitle}>objednávky: záloha a doplatok</div></div>
        <div className={styles.headerActions}><Link href="/admin" className={styles.backToSite}>← Dopyty</Link><UserButton /></div>
      </div>
      {o ? <Zoznam objednavky={o} sprava={sprava} nasadenie={daSaNasadit()} /> : <p className={styles.empty}>Tabuľka objednávok ešte neexistuje. Spusti v Neone migracie/002-navrhy.sql, 003-objednavky.sql a 004-fakturacne-udaje.sql.</p>}
    </div>
  );
}
