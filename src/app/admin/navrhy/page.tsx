import Link from "next/link";
import { currentUser } from "@clerk/nextjs/server";
import { UserButton } from "@clerk/nextjs";
import { isAdminEmail } from "@/lib/admin";
import { odbor } from "@/lib/stavitel/odbory";
import { vsetkyObjednavky } from "@/lib/stavitel/objednavky";
import { vsetkyNavrhy } from "@/lib/stavitel/ulozisko";
import styles from "../admin.module.css";

/* ── KTO SI POSTAVIL WEB ─────────────────────────────────────────────
   Každý, kto v staviteľovi klikol na uloženie alebo zdieľanie, tu má
   riadok. Sú to ľudia, ktorí si prácu už spravili a nedotiahli ju do
   objednávky — najteplejšie kontakty, aké máme.

   Meno ani e-mail pri návrhu nemáme, kým človek neobjedná. Máme názov
   firmy, ktorý si do webu napísal, a odbor. Podľa názvu poznáme, či
   z návrhu neskôr vznikla objednávka.
   ─────────────────────────────────────────────────────────────────── */

const datum = (iso: string) => (iso ? new Date(iso).toLocaleString("sk-SK", { dateStyle: "short", timeStyle: "short" }) : "");

export default async function AdminNavrhy() {
  const user = await currentUser();
  if (!isAdminEmail(user?.primaryEmailAddress?.emailAddress)) return <div className={styles.deniedWrap}><p>Prístup zamietnutý.</p><Link href="/admin/sign-in">Prihlásiť sa iným účtom →</Link></div>;

  const [navrhy, objednavky] = await Promise.all([
    vsetkyNavrhy().catch((e) => { console.error("admin návrhy:", e); return null; }),
    vsetkyObjednavky().catch(() => null),
  ]);
  /* Pri objednaní vzniká kópia návrhu s novým id, takže návrh a
     objednávku spárujeme podľa názvu firmy. Je to odhad, nie istota. */
  const objednane = new Set((objednavky ?? []).map((o) => o.firma.trim().toLowerCase()).filter(Boolean));

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <div className={styles.title}>Postavené weby</div>
          <div className={styles.subtitle}>{navrhy ? `${navrhy.length} návrhov zo staviteľa` : "návrhy zo staviteľa"}</div>
        </div>
        <div className={styles.headerActions}>
          <Link href="/admin" className={styles.backToSite}>← Prehľad</Link>
          <UserButton />
        </div>
      </div>

      {!navrhy ? (
        <p className={styles.empty}>Tabuľka návrhov ešte neexistuje. Spusti v Neone migracie/002-navrhy.sql.</p>
      ) : !navrhy.length ? (
        <p className={styles.empty}>Zatiaľ si nikto web nepostavil.</p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr><th>Naposledy upravené</th><th>Firma</th><th>Odbor</th><th>Objednané?</th><th /></tr>
            </thead>
            <tbody>
              {navrhy.map((n) => {
                const jeObjednany = Boolean(n.nazov.trim()) && objednane.has(n.nazov.trim().toLowerCase());
                return (
                  <tr key={n.id}>
                    <td>
                      <div className={styles.when}>{datum(n.upravene)}</div>
                      <div className={styles.whenExact}>vzniklo {datum(n.vytvorene)}</div>
                    </td>
                    <td>{n.nazov || <span className={styles.sub}>(bez názvu)</span>}</td>
                    <td><div className={styles.sub}>{odbor(n.odbor).nazov}</div></td>
                    <td>{jeObjednany
                      ? <span className={styles.sub} style={{ color: "#54fa80", fontWeight: 600 }}>Áno, podľa názvu</span>
                      : <span className={styles.sub}>Nie</span>}</td>
                    <td>
                      <div className={styles.actionsRow}>
                        <a href={`/navrh/${n.id}`} target="_blank" rel="noopener" className={styles.detailLink}>Pozrieť →</a>
                        <a href={`/stavitel?navrh=${n.id}`} target="_blank" rel="noopener" className={styles.detailLink}>Otvoriť</a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
