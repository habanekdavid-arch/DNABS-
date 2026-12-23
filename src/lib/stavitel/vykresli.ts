import type { Polozka, Sekcia, Stav, Styl, TypSekcie } from "./typy";
import { css, CSS_EDITORA } from "./css";
import { DNI, LOKALE, preklad } from "./preklady";
import { IKONY } from "./ikony";
import { PISMA, pismo } from "./temy";
import { SCHEMA } from "./schema";
import { predmet } from "./kresby";
import { SKRIPT, SKRIPT_EDITORA } from "./skript";

/* ── VYKRESLENIE WEBU ────────────────────────────────────────────────
   Zo Stavu spraví HTML. Rovnaká funkcia kreslí náhľad v editore,
   zdieľanú ukážku aj stiahnutý súbor.

   Bezpečnosť: každý text prechádza cez h(), každá adresa cez odkaz()
   alebo obr(). Do HTML sa nesmie dostať nič priamo.
   ─────────────────────────────────────────────────────────────────── */

export type Rezim = "editor" | "ukazka" | "hotovy";

const h = (x: unknown) => String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
/** JSON do <script>. Znak < sa zapíše tak, aby nemohol ukončiť značku. */
const js = (x: unknown) => JSON.stringify(x).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, " ");
const odkaz = (u: string) => (/^https?:\/\/[^\s"'<>]+$/i.test(u.trim()) ? u.trim() : "");
const obr = (u: string) => (/^(data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=]+|https:\/\/[^\s"'<>]+|\/stavitel\/koncepty\/[a-z0-9-]+\.webp)$/i.test(u) ? u : "");
const tel = (t: string) => t.replace(/[^\d+]/g, "");
/** Nadpis: *slovo* medzi hviezdičkami sa zvýrazní. */
const nadpisHtml = (x: unknown) => h(x).replace(/\*([^*\n]+)\*/g, "<em>$1</em>").replace(/\n/g, "<br>");
const odstavce = (t: string) => t.split(/\n\s*\n/).filter((x) => x.trim());

/** Kresba na miesto chýbajúcej fotky. Berie farby webu, takže aj web
 *  bez fotiek vyzerá ako zámer a nie ako nedokončená práca. */
function umenie(motiv: Styl["motiv"], seed: number, siroka = false): string {
  const hotove = predmet(motiv, seed, siroka);
  if (hotove) return hotove;
  let x = (seed * 9301 + 49297) % 233280;
  const nah = (a: number, b: number) => ((x = (x * 9301 + 49297) % 233280), Math.round(a + (x / 233280) * (b - a)));
  const f = ["var(--akc)", "var(--text)", "var(--ciara)", "var(--akctext)"];
  const op = [0.9, 0.92, 1, 0.35];
  let t = "";
  if (motiv === "vlny") for (let i = 0; i < 5; i++) { const y = 90 + i * 68 + nah(-14, 14), a = nah(26, 74); t += `<path d="M-20 ${y}C80 ${y - a} 150 ${y + a} 230 ${y}S360 ${y - a} 430 ${y}V520H-20z" fill="${f[(i * 3 + seed) % 4]}" opacity="${op[(i * 3 + seed) % 4] * 0.85}"/>`; }
  if (motiv === "obluky") for (let i = 0; i < 4; i++) { const r = 190 - i * 44, cx = 200 + nah(-30, 30); t += `<path d="M${cx - r} 480V${270 - i * 8}a${r} ${r} 0 0 1 ${2 * r} 0V480z" fill="${f[(i + seed) % 4]}" opacity="${op[(i + seed) % 4]}"/>`; }
  if (motiv === "kruhy") for (let i = 0; i < 6; i++) t += `<circle cx="${nah(30, 370)}" cy="${nah(40, 440)}" r="${nah(36, 130)}" fill="${f[(i + seed) % 4]}" opacity="${op[(i + seed) % 4]}"/>`;
  if (motiv === "pasy") { let s = -60; for (let i = 0; i < 9; i++) { const w = nah(18, 92); t += `<path d="M${s} 480L${s + 150} 0h${w}L${s + w} 480z" fill="${f[(i + seed) % 4]}" opacity="${op[(i + seed) % 4]}"/>`; s += w + nah(6, 34); } }
  return `<svg viewBox="0 0 400 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${t}</svg>`;
}

export function vykresliTelo(stav: Stav, rezim: Rezim): string {
  const T = preklad(stav.jazyk);
  const ed = rezim === "editor";
  const f = stav.firma;
  const viditelne = stav.sekcie.filter((s) => ed || !s.skryta);
  /* Prvá sekcia svojho typu dostane peknú kotvu, ďalšie číslo. */
  const pocet: Partial<Record<TypSekcie, number>> = {};
  const kotvy = new Map(viditelne.map((s) => {
    const n = (pocet[s.typ] = (pocet[s.typ] ?? 0) + 1);
    return [s.id, SCHEMA[s.typ].kotva + (n > 1 ? `-${n}` : "")];
  }));
  const ma = (t: string) => viditelne.some((s) => s.typ === t && !s.skryta);
  const ciel = (c: string) => (c === "telefon" ? `tel:${tel(f.telefon)}` : ma(c) ? `#${SCHEMA[c as TypSekcie].kotva}` : ma("kontakt") ? "#kontakt" : `tel:${tel(f.telefon)}`);
  /** Atribúty pre písanie priamo v náhľade. */
  const e = (cesta: string, viac = false, prazdne = "Klikni a píš") => (ed ? ` data-e="${h(cesta)}" data-prazdne="${h(prazdne)}"${viac ? " data-viac" : ""}` : "");
  const en = (cesta: string, text: unknown, viac = false) => e(cesta, viac) + (ed && String(text).includes("*") ? ` data-zdroj="${h(text)}"` : "");
  const btn = (text: unknown, c: string, cesta: string, druhe = false) => (text || ed && !druhe ? `<a class="w-btn${druhe ? " w-btn2" : ""}" href="${h(ciel(c))}"><span${e(cesta)}>${h(text)}</span></a>` : "");

  let seed = 2;
  const foto = (src: unknown, alt: unknown, cesta: string, extra = "", siroka = false) => {
    seed++;
    const u = obr(String(src ?? ""));
    return `<div class="w-obr${extra}"${ed ? ` data-obr="${h(cesta)}"${u ? "" : " data-chyba"}` : ""}>${u ? `<img src="${h(u)}" alt="${h(alt)}" loading="lazy">` : umenie(stav.styl.motiv, seed, siroka)}</div>`;
  };

  /** Drobný text nad nadpisom: názov sekcie, prípadne s poradovým číslom. */
  const sNadpisom = viditelne.filter((s) => !["hero", "pas", "cisla", "vyzva"].includes(s.typ));
  const znacka = (s: Sekcia): string => {
    const nazov = SCHEMA[s.typ].menu[stav.jazyk];
    if (stav.styl.znacka === "ziadna" || !nazov) return "";
    return `<div class="w-znacka">${stav.styl.znacka === "cislo" ? `<span>${String(sNadpisom.indexOf(s) + 1).padStart(2, "0")}</span>` : ""}${h(nazov)}</div>`;
  };

  const telo = (s: Sekcia): string => {
    const d = s.data;
    const c = (k: string) => `${s.id}.data.${k}`;
    const cz = (z: string, i: number, k: string) => `${s.id}.zoznamy.${z}.${i}.${k}`;
    const z = (k: string): Polozka[] => s.zoznamy[k] ?? [];
    const h2 = `${znacka(s)}<h2${en(c("nadpis"), d.nadpis)}>${nadpisHtml(d.nadpis)}</h2>`;
    const hlava = (extra = "") => `<div class="w-hlava w-odkry">${h2}${d.uvod ? `<p${e(c("uvod"), true)}>${h(d.uvod)}</p>` : ""}${extra}</div>`;
    const volba = (typ: "radio" | "checkbox", meno: string, i: number, p: Polozka) =>
      `<label class="w-volba"><input type="${typ}" name="${meno}" value="${Number(p.cena) || 0}" data-n="${h(p.nazov)}"${p.zaJednotku ? " data-j=1" : ""}${typ === "radio" && i === 0 ? " checked" : ""}><span>${h(p.nazov)}</span></label>`;
    const kontaktPolia = `<div class="w-polia"><label class="w-pole">${T("meno")}<input name="meno" autocomplete="name" required></label><label class="w-pole">${T("telefon")}<input name="telefon" type="tel" autocomplete="tel"></label><label class="w-pole">${T("email")}<input name="email" type="email" autocomplete="email"></label></div><input class="w-med" name="firma_web" tabindex="-1" autocomplete="off" aria-hidden="true">`;

    switch (s.typ) {
      case "hero": {
        const nad = `<h1${en(c("nadpis"), d.nadpis, true)}>${nadpisHtml(d.nadpis)}</h1>`;
        const pod = d.podnadpis || ed ? `<p class="w-pod"${e(c("podnadpis"), true, "Podnadpis")}>${h(d.podnadpis)}</p>` : "";
        const btny = `<div class="w-btny">${btn(d.tlacidlo1, String(d.ciel1), c("tlacidlo1"))}${btn(d.tlacidlo2, String(d.ciel2), c("tlacidlo2"), true)}</div>`;
        const mini = d.poznamka ? `<p class="w-mini"${e(c("poznamka"))}>${h(d.poznamka)}</p>` : "";
        if (s.variant === "trojica") return `<div class="w-in">${nad}<div class="w-dole"><div>${pod}${mini}</div>${btny}</div><div class="w-trojica">${["obrazok", "obrazok2", "obrazok3"].map((x) => foto(d[x], d.alt, c(x))).join("")}</div></div>`;
        const fo = foto(d.obrazok, d.alt, c("obrazok"), "", s.variant === "stred" || s.variant === "plne");
        if (s.variant === "stred") return `${fo}<div class="w-in">${nad}${pod}${btny}${mini}</div>`;
        if (s.variant === "plne") return `${fo}<div class="w-in"><div class="w-box">${nad}${pod}${btny}${mini}</div></div>`;
        if (s.variant === "typo") return `<div class="w-in">${nad}<div class="w-dole"><div>${pod}${mini}</div>${btny}</div></div>`;
        if (s.variant === "ramik") return `<div class="w-in">${nad}${pod}${btny}${mini}${fo}</div>`;
        return `<div class="w-in"><div>${nad}${pod}${btny}${mini}</div>${fo}</div>`;
      }
      case "pas": {
        const slova = z("polozky").map((p, i) => `<span${e(cz("polozky", i, "nazov"))}>${h(p.nazov)}</span>`).join("");
        const kopia = z("polozky").map((p) => `<span>${h(p.nazov)}</span>`).join("");
        if (!slova) return "";
        return `<div class="w-bezi"><div>${slova}</div>${`<div aria-hidden="true">${kopia}</div>`.repeat(3)}</div>`;
      }
      case "cisla":
        return `<div class="w-in"><dl class="w-cisla">${z("polozky").map((p, i) => `<div class="w-odkry"><dt${e(cz("polozky", i, "nazov"))}>${h(p.nazov)}</dt><dd${e(cz("polozky", i, "hodnota"))}>${h(p.hodnota)}</dd></div>`).join("")}</dl></div>`;
      case "premena": {
        const strana = (k: string, n: string, tr: string) => `<div class="${tr}">${foto(d[k], d.alt, c(k))}${d[n] ? `<b${e(c(n))}>${h(d[n])}</b>` : ""}</div>`;
        return `<div class="w-in">${hlava()}<div class="w-premena w-odkry" style="--x:50%">${strana("obrazok", "pred", "w-pred")}${strana("obrazok2", "po", "w-po")}<input type="range" min="0" max="100" value="50" aria-label="${h(d.pred)} / ${h(d.po)}"><i aria-hidden="true"></i></div></div>`;
      }
      case "tim":
        return `<div class="w-in">${hlava()}<div class="w-tim">${z("polozky").map((p, i) => `<article class="w-odkry">${foto(p.obrazok, p.alt || p.nazov, cz("polozky", i, "obrazok"))}<h3${e(cz("polozky", i, "nazov"))}>${h(p.nazov)}</h3><p${e(cz("polozky", i, "text"))}>${h(p.text)}</p></article>`).join("")}</div></div>`;
      case "vernost": {
        const n = Math.max(4, Math.min(12, Number(d.pocet) || 10));
        return `<div class="w-in">${hlava()}<div class="w-karticka w-odkry"><div><b>${h(f.nazov)}</b><span${e(c("karta"))}>${h(d.karta)}</span></div><ol>${Array.from({ length: n }, (_, i) => `<li${i < 3 ? ' class="w-mam"' : ""}>${i === n - 1 ? `<span${e(c("odmena"))}>${h(d.odmena)}</span>` : i + 1}</li>`).join("")}</ol></div></div>`;
      }
      case "sluzby": {
        if (s.variant === "produkty") return `<div class="w-in">${hlava()}<div class="w-produkty">${z("polozky").map((p, i) => `<article class="w-odkry">${foto(p.obrazok, p.alt || p.nazov, cz("polozky", i, "obrazok"))}<div class="w-mn"><h3${e(cz("polozky", i, "nazov"))}>${h(p.nazov)}</h3>${p.cena ? `<b${e(cz("polozky", i, "cena"))}>${h(p.cena)}</b>` : ""}</div><p${e(cz("polozky", i, "text"), true)}>${h(p.text)}</p><a class="w-btn w-obj" href="${h(ciel("kontakt"))}" data-tovar="${h(p.nazov)}${p.cena ? `, ${h(p.cena)}` : ""}">${T("objednat")}</a></article>`).join("")}</div></div>`;
        if (s.variant === "zoznam") return `<div class="w-in">${hlava()}<div class="w-riadky">${z("polozky").map((p, i) => `<div class="w-riadok w-odkry"><h3${e(cz("polozky", i, "nazov"))}>${h(p.nazov)}</h3><p${e(cz("polozky", i, "text"), true)}>${h(p.text)}</p><b>${h(p.cena)}</b></div>`).join("")}</div></div>`;
        return `<div class="w-in">${hlava()}<div class="w-karty">${z("polozky").map((p, i) => {
          const ik = IKONY[String(p.ikona)];
          const vrch = s.variant === "fotky" ? foto(p.obrazok, p.alt, cz("polozky", i, "obrazok")) : ik ? `<svg class="w-ik" viewBox="0 0 24 24" aria-hidden="true"><path d="${ik[1]}"/></svg>` : "";
          return `<article class="w-karta w-odkry">${vrch}<h3${e(cz("polozky", i, "nazov"))}>${h(p.nazov)}</h3><p${e(cz("polozky", i, "text"), true)}>${h(p.text)}</p>${p.cena ? `<div class="w-cena"${e(cz("polozky", i, "cena"))}>${h(p.cena)}</div>` : ""}</article>`;
        }).join("")}</div></div>`;
      }
      case "kalkulacka": {
        const min = Number(d.min), max = Math.max(min + 1, Number(d.max)), krok = Math.max(1, Number(d.krok));
        const k = { zaklad: +d.zaklad, minCena: +d.minCena, rozptyl: +d.rozptyl, mena: d.mena, jednotka: d.jednotka };
        const typy = z("typy"), dop = z("doplnky");
        return `<div class="w-in">${hlava()}<div class="w-kalk w-odkry" data-kalk="${h(JSON.stringify(k))}"><div>
${typy.length ? `<fieldset${typy.length === 1 ? " hidden" : ""}><legend${e(c("otazkaTyp"))}>${h(d.otazkaTyp)}</legend><div class="w-volby">${typy.map((p, i) => volba("radio", `t-${s.id}`, i, p)).join("")}</div></fieldset>` : ""}
<fieldset><legend class="w-mn" style="width:100%"><span${e(c("otazkaMnozstvo"))}>${h(d.otazkaMnozstvo)}</span><span class="w-mnoz" aria-live="polite"></span></legend><input type="range" min="${min}" max="${max}" step="${krok}" value="${Math.min(max, Math.max(min, Number(d.predvolene)))}" aria-label="${h(d.otazkaMnozstvo)}"></fieldset>
${dop.length ? `<fieldset><legend>${T("doplnky")}</legend><div class="w-volby">${dop.map((p, i) => volba("checkbox", `d-${s.id}`, i, p)).join("")}</div></fieldset>` : ""}
</div><div class="w-vys"><div><div>${T("cena")}</div><div class="w-suma" aria-live="polite"></div></div><div><a class="w-btn w-kalkBtn" href="${h(ciel("kontakt"))}"><span${e(c("tlacidlo"))}>${h(d.tlacidlo)}</span></a>${d.poznamka ? `<p class="w-mini" style="color:inherit"${e(c("poznamka"))}>${h(d.poznamka)}</p>` : ""}</div></div></div></div>`;
      }
      case "rezervacia": {
        const r = { trvanie: +d.trvanie, dni: +d.dni, hodiny: f.hodiny };
        return `<div class="w-in">${hlava()}<form class="w-rez w-odkry" data-rez="${h(JSON.stringify(r))}" data-vlastny=1 novalidate>${z("polozky").length ? `<label class="w-pole">${T("sluzba")}<select>${z("polozky").map((p) => `<option>${h(p.nazov)}</option>`).join("")}</select></label>` : ""}<div><div style="margin-bottom:10px;font-size:.93rem">${T("den")}</div><div class="w-dni"></div></div><div><div style="margin-bottom:10px;font-size:.93rem">${T("cas")}</div><div class="w-casy"></div></div>${kontaktPolia}<div><button class="w-btn" type="submit"><span${e(c("tlacidlo"))}>${h(d.tlacidlo)}</span></button>${d.poznamka ? `<p class="w-mini"${e(c("poznamka"))}>${h(d.poznamka)}</p>` : ""}</div><p class="w-hlaska" role="status"></p></form></div>`;
      }
      case "galeria":
        return `<div class="w-in">${hlava()}<div class="w-${s.variant}">${z("polozky").map((p, i) => `<figure class="w-odkry" style="position:relative">${foto(p.obrazok, p.alt || p.popis, cz("polozky", i, "obrazok")).replace('class="w-obr"', 'class="w-obr" style="height:100%"')}${p.popis ? `<figcaption${e(cz("polozky", i, "popis"))}>${h(p.popis)}</figcaption>` : ""}</figure>`).join("")}</div></div>`;
      case "onas":
        return `<div class="w-in">${s.variant === "bez" ? "" : foto(d.obrazok, d.alt, c("obrazok"))}<div class="w-proza w-odkry">${h2}${ed ? `<p${e(c("text"), true, "Napíš pár viet o sebe")}>${h(d.text)}</p>` : odstavce(String(d.text)).map((x) => `<p>${h(x)}</p>`).join("")}${d.podpis ? `<p class="w-podpis"${e(c("podpis"))}>${h(d.podpis)}</p>` : ""}</div></div>`;
      case "postup":
        return `<div class="w-in">${hlava()}<ol class="w-kroky">${z("polozky").map((p, i) => `<li class="w-odkry"><h3${e(cz("polozky", i, "nazov"))}>${h(p.nazov)}</h3><p${e(cz("polozky", i, "text"), true)}>${h(p.text)}</p></li>`).join("")}</ol></div>`;
      case "cennik": {
        const pozn = d.poznamka ? `<p class="w-mini"${e(c("poznamka"))}>${h(d.poznamka)}</p>` : "";
        if (s.variant === "menu") {
          const sk = [...new Set(z("polozky").map((p) => String(p.skupina || "")))];
          return `<div class="w-in">${hlava()}<div class="w-menu-obal">${sk.length > 1 ? `<div class="w-zalozky" role="group">${sk.map((x, i) => `<button type="button" data-sk="${i}" aria-pressed="${i === 0}">${h(x)}</button>`).join("")}</div>` : ""}<div class="w-menu-zoz">${z("polozky").map((p, i) => { const g = sk.indexOf(String(p.skupina || "")); return `<div data-g="${g}"${g ? " hidden" : ""}><h3${e(cz("polozky", i, "nazov"))}>${h(p.nazov)}</h3><i></i><b${e(cz("polozky", i, "cena"))}>${h(p.cena)}</b>${p.text ? `<p${e(cz("polozky", i, "text"), true)}>${h(p.text)}</p>` : ""}</div>`; }).join("")}</div>${pozn}</div></div>`;
        }
        if (s.variant === "baliky") return `<div class="w-in">${hlava()}<div class="w-karty w-baliky">${z("polozky").map((p, i) => `<article class="w-karta w-odkry${p.zvyraznit ? " w-top" : ""}"><h3${e(cz("polozky", i, "nazov"))}>${h(p.nazov)}</h3><div class="w-suma2"${e(cz("polozky", i, "cena"))}>${h(p.cena)}</div><ul>${String(p.text).split("\n").filter((x) => x.trim()).map((x) => `<li>${h(x)}</li>`).join("")}</ul></article>`).join("")}</div>${pozn}</div>`;
        return `<div class="w-in w-cenn">${hlava()}<div><div class="w-riadky">${z("polozky").map((p, i) => `<div class="w-riadok"><h3${p.zvyraznit ? ' class="w-zvyr"' : ""}${e(cz("polozky", i, "nazov"))}>${h(p.nazov)}</h3><b${e(cz("polozky", i, "cena"))}>${h(p.cena)}</b>${p.text ? `<p${e(cz("polozky", i, "text"), true)}>${h(p.text)}</p>` : ""}</div>`).join("")}</div>${pozn}</div></div>`;
      }
      case "recenzie": {
        const r = z("polozky").map((p, i) => ({ p, i })).filter(({ p }) => ed || String(p.text).trim());
        if (!r.length) return "";
        const viac = odkaz(String(d.odkaz)) ? `<div class="w-btny"><a class="w-btn w-btn2" href="${h(odkaz(String(d.odkaz)))}" target="_blank" rel="noopener">${T("viac")}</a></div>` : "";
        const vnutro = ({ p, i }: { p: Polozka; i: number }) => `<blockquote${e(cz("polozky", i, "text"), true, "Vlož skutočnú recenziu zákazníka")}>${h(p.text)}</blockquote><cite><span style="color:inherit;font-weight:600"${e(cz("polozky", i, "meno"), false, "Meno")}>${h(p.meno)}</span>${p.zdroj ? `<span>${h(p.zdroj)}</span>` : ""}</cite>`;
        return `<div class="w-in">${hlava()}<div>${s.variant === "velka" ? `<div class="w-velka">${r.slice(0, 3).map((x) => `<div class="w-odkry">${vnutro(x)}</div>`).join("")}</div>` : `<div class="w-karty">${r.map((x) => `<article class="w-karta w-odkry">${vnutro(x)}</article>`).join("")}</div>`}${viac}</div></div>`;
      }
      case "faq":
        return `<div class="w-in">${hlava()}<div class="w-faq">${z("polozky").map((p, i) => s.variant === "otvorene"
          ? `<div class="w-otv"><h3${e(cz("polozky", i, "otazka"))}>${h(p.otazka)}</h3><p${e(cz("polozky", i, "odpoved"), true)}>${h(p.odpoved)}</p></div>`
          : `<details${i === 0 || ed ? " open" : ""}><summary><span${e(cz("polozky", i, "otazka"))}>${h(p.otazka)}</span></summary><p${e(cz("polozky", i, "odpoved"), true)}>${h(p.odpoved)}</p></details>`).join("")}</div></div>`;
      case "vyzva":
        return `<div class="w-in"><div class="w-obal${s.variant === "karta" ? ` p-${s.pozadie}` : ""}"><div>${h2}${d.text ? `<p${e(c("text"), true)}>${h(d.text)}</p>` : ""}</div>${btn(d.tlacidlo, String(d.ciel), c("tlacidlo"))}</div></div>`;
      case "text":
        return `<div class="w-in"><div class="w-hlava">${h2}</div><div class="w-proza">${ed ? `<p${e(c("text"), true)}>${h(d.text)}</p>` : odstavce(String(d.text)).map((x) => `<p>${h(x)}</p>`).join("")}</div></div>`;
      case "kontakt": {
        const adresa = [f.adresa, f.mesto].filter(Boolean).join(", ");
        const hod = d.ukazHodiny && f.hodiny.some(Boolean) ? `<div><h3 style="margin-bottom:12px">${T("hodiny")}</h3><dl class="w-hod">${DNI[stav.jazyk].map((den, i) => `<dt>${den}</dt><dd>${h(f.hodiny[i]?.replace("-", " – ")) || T("zatvorene")}</dd>`).join("")}</dl></div>` : "";
        const udaje = `<div class="w-udaje">${f.telefon ? `<a class="w-velke" href="tel:${h(tel(f.telefon))}">${h(f.telefon)}</a>` : ""}${f.email ? `<a class="w-velke" href="mailto:${h(f.email)}">${h(f.email)}</a>` : ""}${adresa ? `<div>${h(adresa)}${d.mapa ? `<br><a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(`${f.nazov} ${adresa}`)}" target="_blank" rel="noopener">${T("mapa")}</a>` : ""}</div>` : ""}</div>`;
        if (s.variant === "udaje") return `<div class="w-in"><div>${hlava()}${udaje}</div>${hod || "<div></div>"}</div>`;
        return `<div class="w-in"><div>${hlava()}${udaje}${hod ? `<div style="margin-top:36px">${hod}</div>` : ""}</div><form class="w-form" novalidate>${kontaktPolia}<label class="w-pole">${T("sprava")}<textarea name="sprava" rows="5"></textarea></label><p class="w-mini" style="margin:0">${T("suhlas")}</p><button class="w-btn" type="submit"><span${e(c("tlacidlo"))}>${h(d.tlacidlo)}</span></button><p class="w-hlaska" role="status"></p></form></div>`;
      }
    }
  };

  const triedy: Partial<Record<TypSekcie, string>> = { pas: "w-pasik", vernost: "w-vernost", hero: "w-hero", rezervacia: "w-rezerv", onas: "w-onas", vyzva: "w-vyzva", kontakt: "w-kont" };
  const VEDLA: TypSekcie[] = ["sluzby", "galeria", "postup", "cennik", "tim", "recenzie", "faq", "text"];
  const menu = viditelne.filter((s, i, a) => !s.skryta && s.typ !== "hero" && SCHEMA[s.typ].menu[stav.jazyk] && a.findIndex((x) => x.typ === s.typ) === i);
  const logo = obr(f.logo);
  const hdr = `<header class="w-hdr"><div class="w-in"><a class="w-logo" href="#uvod">${logo ? `<img src="${h(logo)}" alt="${h(f.nazov)}">` : `<span${e("firma.nazov")}>${h(f.nazov)}</span>`}</a>${stav.hlavicka.menu ? `<nav class="w-nav" aria-label="${T("menu")}">${menu.slice(0, 6).map((s) => `<a href="#${kotvy.get(s.id)}">${h(SCHEMA[s.typ].menu[stav.jazyk])}</a>`).join("")}</nav>` : ""}${stav.hlavicka.tlacidlo ? `<a class="w-btn" href="${h(ciel(stav.hlavicka.ciel))}"><span${e("hlavicka.tlacidlo")}>${h(stav.hlavicka.tlacidlo)}</span></a>` : ""}${stav.hlavicka.menu ? `<button class="w-burger" aria-label="${T("menu")}" aria-expanded="false"></button>` : ""}</div></header>`;

  const obsah = viditelne.map((s) => {
    const v = telo(s);
    if (!v) return "";
    const tr = [`p-${s.pozadie}`, `v-${s.variant}`, triedy[s.typ] ?? "", VEDLA.includes(s.typ) ? "w-vedla" : "", (s.typ === "rezervacia") && s.variant === "vedla" ? "w-dvojka" : "", s.skryta ? "e-skryta" : ""].filter(Boolean).join(" ");
    return `<section id="${kotvy.get(s.id)}" class="${tr}"${ed ? ` data-s="${h(s.id)}"` : ""}>${v}</section>`;
  }).join("\n");

  const siete = [["Instagram", odkaz(f.instagram)], ["Facebook", odkaz(f.facebook)]].filter(([, u]) => u).map(([n, u]) => `<a href="${h(u)}" target="_blank" rel="noopener">${n}</a>`).join("");
  return `<a class="w-skok" href="#obsah">${T("preskocit")}</a>${hdr}<main id="obsah">${obsah}</main><footer class="p-zaklad"><div class="w-in"><span>© ${new Date().getFullYear()} ${h(f.nazov)}. ${T("prava")}</span>${siete}<a href="https://dnabs.online" target="_blank" rel="noopener">Web: DNABS</a></div></footer>`;
}

export const triedaTela = (s: Styl) => `h-${s.hlava} k-${s.karty} o-${s.obraz} z-${s.zvyraznenie}${s.verzalky ? " verz" : ""}`;

export function pismaUrl(s: Styl): string {
  const jedinecne = [...new Set([s.pismoNadpis, s.pismoText])].map(pismo); /* Aj pri vlastnom písme ostáva ako záloha. */
  return `https://fonts.bunny.net/css?family=${jedinecne.map((p, i) => `${p.id}:${p.rezy}${s.zvyraznenie === "kurziva" && i === 0 && p.kurziva ? `,${p.vaha}i` : ""}`).join("|")}&display=swap`;
}
/** Všetky písma naraz — len pre ukážky v editore. */
export const vsetkyPismaUrl = `https://fonts.bunny.net/css?family=${PISMA.map((p) => `${p.id}:${p.vaha}`).join("|")}&display=swap`;

/** Údaje pre skript webu. */
export function konfig(stav: Stav, rezim: Rezim) {
  const T = preklad(stav.jazyk);
  const kl = ["meno", "telefon", "email", "sprava", "sluzba", "den", "cas", "cena", "vyplnte", "ukazka", "dakujeme", "chyba", "mailApp", "vyberTermin", "zatvorene"] as const;
  return {
    t: Object.fromEntries(kl.map((k) => [k, T(k)])), lokal: LOKALE[stav.jazyk], nazov: stav.firma.nazov, email: stav.firma.email,
    telefon: tel(stav.firma.telefon), url: odkaz(stav.firma.dopytyUrl), ukazka: rezim !== "hotovy", anim: stav.styl.animacie && rezim !== "editor",
  };
}

const minimalizuj = (t: string) => t.replace(/\n\s*/g, "\n").trim();

export function vykresliDokument(stav: Stav, rezim: Rezim): string {
  const f = stav.firma;
  const hotovy = rezim === "hotovy";
  const titulok = stav.seo.titulok || [f.nazov, f.mesto].filter(Boolean).join(" – ");
  const adresa = odkaz(stav.seo.adresa);
  const hod = f.hodiny.map((x, i) => (x ? { "@type": "OpeningHoursSpecification", dayOfWeek: DNI.en[i], opens: x.split("-")[0].padStart(5, "0"), closes: (x.split("-")[1] ?? "").padStart(5, "0") } : null)).filter(Boolean);
  const ld = {
    "@context": "https://schema.org", "@type": "LocalBusiness", name: f.nazov, description: stav.seo.popis || undefined, telephone: f.telefon || undefined, email: f.email || undefined, url: adresa || undefined,
    address: f.adresa || f.mesto ? { "@type": "PostalAddress", streetAddress: f.adresa || undefined, addressLocality: f.mesto || undefined } : undefined,
    openingHoursSpecification: hod.length ? hod : undefined, sameAs: [odkaz(f.instagram), odkaz(f.facebook)].filter(Boolean),
  };
  const ikona = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="${stav.styl.akcent}"/><text x="16" y="23" font-family="sans-serif" font-weight="700" font-size="20" text-anchor="middle" fill="${stav.styl.pozadie}">${h((f.nazov[0] ?? "W").toUpperCase())}</text></svg>`)}`;
  return `<!DOCTYPE html>
<html lang="${stav.jazyk}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${h(titulok)}</title>
<meta name="description" content="${h(stav.seo.popis)}">
${hotovy ? `${adresa ? `<link rel="canonical" href="${h(adresa)}">\n<meta property="og:url" content="${h(adresa)}">\n` : ""}<meta property="og:type" content="website">
<meta property="og:title" content="${h(titulok)}">
<meta property="og:description" content="${h(stav.seo.popis)}">
<script type="application/ld+json">${js(ld)}</script>` : '<meta name="robots" content="noindex">'}
<link rel="icon" href="${ikona}">
<link rel="preconnect" href="https://fonts.bunny.net">
<link id="w-pisma" rel="stylesheet" href="${h(pismaUrl(stav.styl))}">
<style id="w-css">${minimalizuj(css(stav))}</style>${rezim === "editor" ? `<style>${CSS_EDITORA}</style>` : ""}
</head>
<body class="${triedaTela(stav.styl)}">
<div id="w-telo">${vykresliTelo(stav, rezim)}</div>
<script>window.DNABS_K=${js(konfig(stav, rezim))};${minimalizuj(SKRIPT)}</script>${rezim === "editor" ? `<script>${SKRIPT_EDITORA}</script>` : ""}
</body>
</html>`;
}
