import { NextResponse } from "next/server";
import { normalizuj } from "@/lib/stavitel/normalizuj";
import { ucet } from "@/lib/ucty";
import { MAX_TELO, nacitajNavrh, privela, ulozNavrh } from "@/lib/stavitel/ulozisko";

const chyba = (error: string, status: number) => NextResponse.json({ error }, { status });

/** Uloží návrh a vráti jeho id a tajný kľúč na ďalšie úpravy. */
export async function POST(request: Request) {
  if (privela(request, "uloz", 40)) return chyba("Priveľa uložení naraz. Skús to o pár minút.", 429);
  const text = await request.text();
  if (text.length > MAX_TELO) return chyba("Návrh je príliš veľký. Uber alebo zmenši fotky.", 413);
  let telo: { stav?: unknown; id?: unknown; kluc?: unknown };
  try { telo = JSON.parse(text); } catch { return chyba("Neplatné dáta.", 400); }
  const stav = normalizuj(telo?.stav);
  if (!stav || !stav.sekcie.length) return chyba("Návrh nie je platný.", 400);
  try {
    return NextResponse.json(await ulozNavrh(stav, typeof telo.id === "string" ? telo.id : undefined, typeof telo.kluc === "string" ? telo.kluc : undefined, (await ucet())?.id));
  } catch (e) {
    console.error("stavitel: uloženie zlyhalo:", e);
    return chyba("Uloženie zlyhalo. Tvoj návrh ostal v prehliadači, skús to znova.", 502);
  }
}

/** Dáta návrhu — keď si ho niekto otvorí ako kópiu v editore. */
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id") ?? "";
  const z = await nacitajNavrh(id).catch(() => null);
  const stav = z && normalizuj(z.data);
  /* Prihlásený majiteľ upravuje svoj návrh, všetci ostatní kópiu. */
  const moj = stav && z?.ucet_id ? (await ucet())?.id === z.ucet_id : false;
  return stav ? NextResponse.json({ stav, moj }) : chyba("Návrh sa nenašiel.", 404);
}
