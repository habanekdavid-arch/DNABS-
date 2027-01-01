/* ── PRÍPRAVA DATABÁZY PRI ŠTARTE ────────────────────────────────────
   Next zavolá register() raz, keď sa naštartuje server. Dorobíme tu
   chýbajúce tabuľky a stĺpce, aby po nasadení nikto nemusel nikam
   klikať ani otvárať Neon.

   Patria sem len migrácie, ktoré nič nemažú a nič neprepisujú — všetky
   v priečinku migracie/ sú písané s IF NOT EXISTS, takže opakovaný
   štart servera nič nepokazí.

   Keď príprava zlyhá, web beží ďalej a chyba sa len zapíše. Databáza
   nesmie zhodiť celú stránku.
   ─────────────────────────────────────────────────────────────────── */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (!process.env.DATABASE_URL) return;
  try {
    const { spustiMigracie } = await import("@/lib/migracie");
    const v = await spustiMigracie();
    const zle = v.filter((x) => x.chyba);
    if (zle.length) console.error("databáza: migrácie zlyhali:", zle.map((x) => `${x.subor}: ${x.chyba}`).join(" · "));
    else console.info(`databáza: pripravená (${v.length} migrácií, ${v.reduce((n, x) => n + x.prikazov, 0)} príkazov)`);
  } catch (e) {
    console.error("databáza: prípravu sa nepodarilo spustiť:", e);
  }
}
