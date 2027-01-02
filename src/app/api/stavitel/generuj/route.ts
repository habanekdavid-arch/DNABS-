import { NextResponse } from "next/server";
import { maClaude, obsahOdClaude } from "@/lib/stavitel/claude";
import { normalizuj } from "@/lib/stavitel/normalizuj";
import { privela } from "@/lib/stavitel/ulozisko";
import { MAX_PROMPT, poskladaj, precitajPrompt } from "@/lib/stavitel/zPromptu";

/* AI píše pár sekúnd, predvolený limit funkcie by ju mohol uťať. */
export const maxDuration = 60;
const chyba = (error: string, status: number) => NextResponse.json({ error }, { status });

/** Z opisu firmy spraví web. Fotky sem nechodia, vloží ich prehliadač.
 *  Text sa neukladá ani nezapisuje do logu. */
export async function POST(request: Request) {
  if (privela(request, "generuj", 30)) return chyba("Priveľa pokusov naraz. Skús to o pár minút.", 429);
  let d: { prompt?: unknown; nazov?: unknown };
  try { const t = await request.text(); if (t.length > 20_000) return chyba("Text je príliš dlhý.", 413); d = JSON.parse(t); } catch { return chyba("Neplatné dáta.", 400); }
  const prompt = typeof d?.prompt === "string" ? d.prompt.trim().slice(0, MAX_PROMPT) : "";
  if (prompt.length < 10) return chyba("Napíš aspoň jednu vetu o svojej firme.", 400);
  const nazov = typeof d.nazov === "string" ? d.nazov.trim().slice(0, 80) : "";

  const zaklad = precitajPrompt(prompt);
  if (nazov) zaklad.nazov = nazov;
  /* AI stojí peniaze, preto má prísnejší strop. Nad ním web poskladá
     vlastný postup, človek o nič nepríde. */
  const odAi = maClaude() && !privela(request, "generuj-ai", 8) ? await obsahOdClaude(prompt, zaklad) : null;
  const obsah = odAi ?? zaklad;
  if (nazov) obsah.nazov = nazov;
  const stav = normalizuj(poskladaj(obsah));
  if (!stav) return chyba("Web sa nepodarilo poskladať. Skús to znova.", 500);
  return NextResponse.json({ stav, nazov: Boolean(obsah.nazov), ai: Boolean(odAi) });
}
