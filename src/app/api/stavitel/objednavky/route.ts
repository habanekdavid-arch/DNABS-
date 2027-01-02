import { after, NextResponse } from "next/server";
import { normalizuj } from "@/lib/stavitel/normalizuj";
import { objednavkaPodlaKluca, objednavkaPodlaTokenu, vytvorObjednavku, type Objednavka } from "@/lib/stavitel/objednavky";
import { cennik, skusobnePlatby, vytvorPlatbu } from "@/lib/stavitel/platby";
import { postaNovaObjednavka } from "@/lib/stavitel/posta";
import { nacitajNavrh, privela, ulozNavrh } from "@/lib/stavitel/ulozisko";

const chyba = (error: string, status: number) => NextResponse.json({ error }, { status });
const EMAIL_RE = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/;
const KLUC_RE = /^[A-Za-z0-9_-]{16,64}$/;

/** Objednávka webu: uloží ju a pošle klienta zaplatiť zálohu.
 *  Sumu počíta vždy server z cenníka, z prehliadača sa neberie. */
export async function POST(request: Request) {
  if (privela(request, "objednavka", 10)) return chyba("Priveľa pokusov. Skús to o pár minút.", 429);
  const ceny = cennik();
  if (!ceny) return chyba("Platba teraz nie je zapnutá. Pošli nám dopyt a ozveme sa.", 503);
  let d: Record<string, unknown>;
  try { d = (await request.json()) as Record<string, unknown>; } catch { return chyba("Neplatné dáta.", 400); }
  const t = (k: string, max: number) => (typeof d[k] === "string" ? (d[k] as string).trim().slice(0, max) : "");
  if (t("website", 10)) return chyba("Neplatné dáta.", 400);
  const meno = t("meno", 120), email = t("email", 160), telefon = t("telefon", 40);
  if (meno.length < 2 || !EMAIL_RE.test(email) || telefon.replace(/\D/g, "").length < 6) return chyba("Doplň meno, e-mail a telefón.", 400);
  if (d.suhlas !== true) return chyba("Bez súhlasu s podmienkami objednávku nevieme prijať.", 400);

  const naFirmu = d.naFirmu === true;
  const fa = { fa_firma: t("firmaNazov", 160), fa_adresa: t("firmaAdresa", 240), ico: t("ico", 20), dic: t("dic", 20), ic_dph: t("icDph", 20) };
  if (naFirmu && (fa.fa_firma.length < 2 || fa.fa_adresa.length < 5 || fa.ico.replace(/\D/g, "").length < 6)) {
    return chyba("Pri nákupe na firmu doplň názov firmy, adresu a IČO.", 400);
  }
  const udaje = naFirmu ? { na_firmu: true, ...fa } : { na_firmu: false, fa_firma: "", fa_adresa: "", ico: "", dic: "", ic_dph: "" };

  const web = new URL(request.url).origin;
  const odpoved = async (o: Objednavka) => {
    /* `token` si prehliadač zapamätá, aby vedel ponúknuť dokončenie. */
    const stranka = { url: `${web}/stavitel/objednavka/${o.token}`, token: o.token };
    if (skusobnePlatby()) return NextResponse.json(stranka);
    try {
      const s = await vytvorPlatbu(o, "zaloha", web);
      if (!s.url) throw new Error("Stripe nevrátil adresu platby.");
      return NextResponse.json({ ...stranka, url: s.url });
    } catch (e) {
      console.error("stavitel: platba sa nevytvorila:", e);
      /* Objednávka je uložená, klient môže zaplatiť z jej stránky. */
      return NextResponse.json(stranka);
    }
  };

  try {
    /* To isté okno objednávky má vlastný kľúč. Druhé odoslanie (dvojklik,
       obnovenie, pomalá sieť) preto nevytvorí druhú objednávku ani platbu. */
    const kluc = KLUC_RE.test(t("kluc", 64)) ? t("kluc", 64) : "";
    if (kluc) {
      const uz = await objednavkaPodlaKluca(kluc);
      if (uz) return uz.stav === "caka" ? odpoved(uz) : NextResponse.json({ url: `${web}/stavitel/objednavka/${uz.token}`, token: uz.token });
    }
    const z = await nacitajNavrh(t("navrh", 20));
    const stav = z && normalizuj(z.data);
    if (!stav) return chyba("Návrh sa nenašiel. Skús to znova.", 404);
    const kopia = await ulozNavrh(stav);
    const o = await vytvorObjednavku({
      navrh_id: kopia.id, firma: udaje.fa_firma || stav.firma.nazov || meno, meno, email, telefon,
      poznamka: t("poznamka", 2000), kluc, ...udaje,
      /* Sumy s DPH, v centoch, z cenníka na serveri. */
      cena: ceny.cena, zaloha: ceny.zaloha,
    });
    after(() => postaNovaObjednavka(o));
    return odpoved(o);
  } catch (e) {
    console.error("stavitel: objednávka zlyhala:", e);
    return chyba("Objednávku sa nepodarilo uložiť. Nič si nezaplatil, skús to znova.", 502);
  }
}

/** Čaká ešte objednávka na zálohu? Pýta sa na to pripomienka v prehliadači,
 *  ktorý token pozná. Nič iné o objednávke nevracia. */
export async function GET(request: Request) {
  const o = await objednavkaPodlaTokenu(new URL(request.url).searchParams.get("token") ?? "").catch(() => null);
  return NextResponse.json({ caka: o?.stav === "caka" });
}
