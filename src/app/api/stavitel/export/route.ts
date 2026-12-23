import { NextResponse } from "next/server";
import { normalizuj } from "@/lib/stavitel/normalizuj";
import { MAX_TELO, privela, smieStiahnut } from "@/lib/stavitel/ulozisko";
import { vykresliDokument } from "@/lib/stavitel/vykresli";

/** Hotový web ako jeden HTML súbor. Na ostrom webe len s kódom. */
export async function POST(request: Request) {
  const chyba = (error: string, status: number) => NextResponse.json({ error }, { status });
  if (privela(request, "export", 20)) return chyba("Priveľa pokusov. Skús to o pár minút.", 429);
  const text = await request.text();
  if (text.length > MAX_TELO) return chyba("Návrh je príliš veľký. Uber alebo zmenši fotky.", 413);
  let telo: { stav?: unknown; kod?: unknown };
  try { telo = JSON.parse(text); } catch { return chyba("Neplatné dáta.", 400); }
  if (!smieStiahnut(telo?.kod)) return chyba("Kód nesedí.", 403);
  const stav = normalizuj(telo.stav);
  if (!stav) return chyba("Návrh nie je platný.", 400);
  return new Response(vykresliDokument(stav, "hotovy"), {
    headers: { "Content-Type": "text/html; charset=utf-8", "Content-Disposition": 'attachment; filename="index.html"', "X-Content-Type-Options": "nosniff" },
  });
}
