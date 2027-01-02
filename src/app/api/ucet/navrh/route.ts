import { NextResponse } from "next/server";
import { priradNavrh, privela } from "@/lib/stavitel/ulozisko";
import { ucet } from "@/lib/ucty";

/** Návrh z prehliadača priradí k účtu prihláseného zákazníka. */
export async function POST(request: Request) {
  if (privela(request, "prirad", 40)) return NextResponse.json({ ok: false }, { status: 429 });
  const d = (await request.json().catch(() => null)) as { id?: unknown; kluc?: unknown } | null;
  const u = await ucet();
  if (!u) return NextResponse.json({ ok: false }, { status: 401 });
  if (typeof d?.id !== "string" || typeof d.kluc !== "string") return NextResponse.json({ ok: false }, { status: 400 });
  return NextResponse.json({ ok: await priradNavrh(d.id, d.kluc, u.id) });
}
