import type { Stav, Pozadie } from "./typy";
import { akcentAkoText, naPodklad, tlmeny, zmiesaj } from "./farby";
import { pismo } from "./temy";

/** Premenné farieb pre jedno pozadie sekcie. */
function vrstva(bg: string, text: string, akcent: string, plocha: string): string {
  return `--bg:${bg};--plocha:${plocha};--text:${text};--tlm:${tlmeny(text, bg)};--ciara:${zmiesaj(text, bg, 0.84)};--akc:${akcent};--naakc:${naPodklad(akcent)};--akctext:${akcentAkoText(akcent, bg, text)}`;
}

export function css(stav: Stav): string {
  const s = stav.styl;
  const tmavy = naPodklad(s.pozadie) === "#ffffff";
  const plocha = zmiesaj(s.pozadie, tmavy ? "#ffffff" : zmiesaj(s.text, s.akcent, 0.35), tmavy ? 0.06 : 0.055);
  const inverz = tmavy ? zmiesaj(s.pozadie, "#000000", 0.45) : s.text;
  const naInverz = tmavy ? s.text : s.pozadie;
  const naAkc = naPodklad(s.akcent);
  const vrstvy: Record<Pozadie, string> = {
    zaklad: vrstva(s.pozadie, s.text, s.akcent, plocha),
    plocha: vrstva(plocha, s.text, s.akcent, s.pozadie),
    akcent: vrstva(s.akcent, naAkc, naAkc, zmiesaj(s.akcent, naAkc, 0.1)),
    tmave: vrstva(inverz, naInverz, s.akcent, zmiesaj(inverz, naInverz, 0.07)),
  };
  const fn = pismo(s.pismoNadpis);
  const ft = pismo(s.pismoText);
  const pad = { tesna: "clamp(44px,6vw,76px)", bezna: "clamp(60px,8vw,112px)", vzdusna: "clamp(76px,11vw,156px)" }[s.hustota];
  const rb = { pilulka: "999px", oble: `${Math.min(14, Math.max(6, s.zaoblenie))}px`, hranate: "0" }[s.tlacidlo];
  const robr = s.obraz === "rovny" ? "0" : `${s.zaoblenie}px`;

  return `
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{${vrstvy.zaklad};--r:${s.zaoblenie}px;--rb:${rb};--robr:${robr};--pad:${pad};--n:${s.nadpisy};
 font-family:${ft.rodina};font-size:17px;line-height:1.6;background:var(--bg);color:var(--text);overflow-x:hidden;-webkit-font-smoothing:antialiased}
img,svg{display:block;max-width:100%}button,input,select,textarea{font:inherit;color:inherit}a{color:inherit}
h1,h2,h3{font-family:${fn.rodina};font-weight:${fn.vaha};letter-spacing:${fn.preklad}em;line-height:1.08;text-wrap:balance;overflow-wrap:break-word}
h1{font-size:calc(clamp(2.3rem,5.4vw,4.5rem)*var(--n))}
h2{font-size:calc(clamp(1.75rem,3.3vw,2.75rem)*var(--n))}
h3{font-size:1.25rem;line-height:1.25;letter-spacing:${fn.preklad / 2}em}
p{text-wrap:pretty}
.w-in{width:min(1180px,100% - clamp(36px,8vw,96px));margin-inline:auto}
.p-zaklad{${vrstvy.zaklad}}.p-plocha{${vrstvy.plocha}}.p-akcent{${vrstvy.akcent}}.p-tmave{${vrstvy.tmave}}
section,footer{background:var(--bg);color:var(--text)}
section{padding-block:var(--pad);position:relative;scroll-margin-top:72px}
.w-tlm{color:var(--tlm)}
.w-skok{position:absolute;left:-999px}.w-skok:focus{left:12px;top:12px;background:var(--text);color:var(--bg);padding:10px 16px;z-index:99}
:focus-visible{outline:3px solid var(--akctext);outline-offset:3px}

.w-btn{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:12px 26px;border-radius:var(--rb);border:2px solid var(--akc);background:var(--akc);color:var(--naakc);font-weight:600;text-decoration:none;cursor:pointer;line-height:1.2;transition:transform .2s,filter .2s,background .2s}
.w-btn:hover{filter:brightness(.93);transform:translateY(-1px)}
.w-btn2{background:transparent;color:var(--text);border-color:var(--ciara)}.w-btn2:hover{border-color:var(--text);filter:none}
.w-btny{display:flex;flex-wrap:wrap;gap:12px;margin-top:32px}

.w-hdr{position:sticky;top:0;z-index:20;background:var(--bg);border-bottom:1px solid var(--ciara)}
.w-hdr .w-in{display:flex;align-items:center;gap:28px;min-height:72px}
.w-logo{font-family:${fn.rodina};font-weight:${fn.vaha};font-size:1.3rem;letter-spacing:${fn.preklad}em;text-decoration:none;margin-right:auto;line-height:1.1}
.w-logo img{max-height:44px;max-width:190px;object-fit:contain}
.w-nav{display:flex;gap:26px}.w-nav a{text-decoration:none;font-size:.96rem;color:var(--tlm);white-space:nowrap}.w-nav a:hover{color:var(--text)}
.w-hdr .w-btn{min-height:44px;padding:8px 20px;font-size:.96rem;white-space:nowrap}
.w-burger{display:none;width:44px;height:44px;border:0;background:none;cursor:pointer;position:relative}
.w-burger::before,.w-burger::after{content:"";position:absolute;left:10px;right:10px;height:2px;background:var(--text);transition:transform .25s}
.w-burger::before{top:17px}.w-burger::after{top:26px}
.w-menu .w-burger::before{transform:translateY(4.5px) rotate(45deg)}.w-menu .w-burger::after{transform:translateY(-4.5px) rotate(-45deg)}

.w-hero h1{max-width:15ch}
.w-hero .w-pod{font-size:clamp(1.08rem,1.5vw,1.3rem);line-height:1.5;color:var(--tlm);max-width:46ch;margin-top:22px;white-space:pre-line}
.w-mini{margin-top:18px;font-size:.93rem;color:var(--tlm)}
.v-rozdelene .w-in{display:grid;grid-template-columns:1.1fr 1fr;gap:clamp(32px,6vw,88px);align-items:center}
.v-rozdelene .w-obr{aspect-ratio:4/4.6}
.v-typo h1{max-width:18ch;font-size:calc(clamp(2.7rem,8.6vw,7.6rem)*var(--n));line-height:.98}
.v-typo .w-dole{display:flex;justify-content:space-between;align-items:end;gap:32px;margin-top:clamp(28px,5vw,64px);flex-wrap:wrap}.v-typo .w-pod{margin-top:0}.v-typo .w-btny{margin-top:0}
.v-plne{padding-block:0}
.v-plne .w-obr{position:absolute;inset:0;border-radius:0}
.v-plne .w-in{position:relative;min-height:min(82vh,760px);display:flex;align-items:flex-end;padding-block:clamp(40px,7vw,88px)}
.v-plne .w-box{background:var(--bg);padding:clamp(26px,4vw,52px);border-radius:var(--r);max-width:680px}
.v-ramik .w-obr{aspect-ratio:21/9;margin-top:clamp(36px,5vw,64px)}
.h-stred .v-ramik .w-in,.h-stred .v-typo .w-in{text-align:center}.h-stred .v-ramik h1,.h-stred .v-typo h1,.h-stred .v-ramik .w-pod{margin-inline:auto}.h-stred .v-ramik .w-btny,.h-stred .v-typo .w-dole{justify-content:center}.h-stred .v-typo .w-dole{flex-direction:column;align-items:center}

.w-obr{overflow:hidden;border-radius:var(--robr);position:relative;background:var(--plocha)}
.w-obr>img,.w-obr>svg{width:100%;height:100%;object-fit:cover}
.o-obluk .v-rozdelene .w-obr,.o-obluk .w-onas .w-obr{border-radius:999px 999px var(--r) var(--r)}

.w-hlava{margin-bottom:clamp(30px,4.5vw,56px);max-width:44rem}
.w-hlava p{margin-top:14px;color:var(--tlm);font-size:1.08rem;white-space:pre-line}
.h-stred .w-hlava{text-align:center;margin-inline:auto}
@media(min-width:941px){.h-vedla .w-vedla>.w-in{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.3fr);gap:clamp(32px,6vw,88px);align-items:start}.h-vedla .w-vedla .w-hlava{position:sticky;top:104px;margin:0}}

.w-karty{display:grid;gap:clamp(14px,1.8vw,24px);grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr))}
.w-karta{padding:clamp(22px,2.4vw,32px);border-radius:var(--r);background:var(--plocha);display:flex;flex-direction:column}
.k-ram .w-karta{background:none;border:1px solid var(--ciara)}
.k-linky .w-karty{column-gap:clamp(24px,3vw,40px);grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr))}.k-linky .w-karta{background:none;border-radius:0;border-top:2px solid var(--text);padding:20px 0 14px}
.w-karta p{color:var(--tlm);margin-top:9px;white-space:pre-line}
.w-karta .w-cena{color:var(--akctext);font-weight:600;margin-top:auto;padding-top:18px}
.w-ik{width:30px;height:30px;margin-bottom:20px;fill:none;stroke:var(--akctext);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.w-karta .w-obr{aspect-ratio:4/3;margin-bottom:20px}
.w-riadky{border-top:1px solid var(--ciara)}
.w-riadok{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr) auto;gap:8px 32px;padding:24px 0;border-bottom:1px solid var(--ciara);align-items:baseline}
.w-riadok p{color:var(--tlm);white-space:pre-line}.w-riadok b{white-space:nowrap;font-weight:600}
.w-cenn .w-riadok{grid-template-columns:minmax(0,1fr) auto}.w-cenn .w-riadok p{grid-column:1/-1;font-size:.97rem}
.w-zvyr{color:var(--akctext)}

.w-kalk{display:grid;grid-template-columns:1.5fr 1fr;border-radius:var(--r);overflow:hidden;border:1px solid var(--ciara);text-align:left}
.w-kalk>div{padding:clamp(22px,3vw,44px)}
.v-pod .w-kalk{grid-template-columns:1fr}
.w-vys{background:var(--akc);color:var(--naakc);display:flex;flex-direction:column;justify-content:space-between;gap:28px}
.w-vys .w-btn{background:var(--naakc);color:var(--akc);border-color:var(--naakc);width:100%}
.w-suma{font-family:${fn.rodina};font-weight:${fn.vaha};font-size:clamp(1.9rem,3.2vw,2.9rem);line-height:1.1;letter-spacing:-.02em;margin-top:8px;font-variant-numeric:tabular-nums}
.w-kalk fieldset{border:0;margin-bottom:30px;min-width:0}.w-kalk fieldset:last-child{margin-bottom:0}
.w-kalk legend{font-weight:600;margin-bottom:12px}
.w-volby{display:flex;flex-wrap:wrap;gap:8px}
.w-volba{position:relative}.w-volba input{position:absolute;opacity:0;inset:0;width:100%;height:100%;cursor:pointer}
.w-volba span{display:block;padding:11px 17px;border:1.5px solid var(--ciara);border-radius:var(--rb);line-height:1.3}
.w-volba input:checked+span{border-color:var(--text);background:var(--text);color:var(--bg)}.w-volba input:focus-visible+span{outline:3px solid var(--akctext);outline-offset:2px}
.w-mn{display:flex;justify-content:space-between;align-items:baseline}.w-mnoz{font-weight:600;font-size:1.25rem;font-variant-numeric:tabular-nums}
input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:32px;background:none;cursor:pointer}
input[type=range]::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(90deg,var(--akctext) var(--p,0%),var(--ciara) var(--p,0%))}
input[type=range]::-moz-range-track{height:6px;border-radius:3px;background:var(--ciara)}input[type=range]::-moz-range-progress{height:6px;border-radius:3px;background:var(--akctext)}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-10px;border-radius:50%;background:var(--bg);border:3px solid var(--akctext)}
input[type=range]::-moz-range-thumb{width:20px;height:20px;border-radius:50%;background:var(--bg);border:3px solid var(--akctext)}

.w-rez{display:grid;grid-template-columns:minmax(0,1fr);gap:22px;padding:clamp(20px,3vw,40px);border:1px solid var(--ciara);border-radius:var(--r);background:var(--bg);text-align:left;min-width:0}
.w-dni{display:flex;gap:8px;overflow-x:auto;padding:3px 3px 10px;margin:-3px}
.w-den,.w-cas{border:1.5px solid var(--ciara);background:none;border-radius:min(var(--r),14px);cursor:pointer}
.w-den{flex:0 0 66px;padding:9px 0;display:grid;justify-items:center;line-height:1.3;font-size:.84rem}.w-den b{font-size:1.35rem}
.w-casy{display:flex;flex-wrap:wrap;gap:8px}.w-cas{padding:9px 15px;min-height:44px;font-variant-numeric:tabular-nums}
.w-den:hover,.w-cas:hover{border-color:var(--text)}
[aria-pressed=true]{background:var(--akc)!important;color:var(--naakc);border-color:var(--akc)!important}
@media(min-width:941px){.w-dvojka>.w-in{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:clamp(32px,6vw,88px);align-items:start}.w-dvojka .w-hlava{text-align:left}}

.w-pole{display:grid;gap:6px;font-size:.93rem;min-width:0}
.w-pole input,.w-pole select,.w-pole textarea{width:100%;min-height:50px;padding:11px 15px;border:1.5px solid var(--ciara);border-radius:min(var(--r),12px);background:var(--bg);font-size:1rem;color:var(--text)}
.w-pole textarea{min-height:120px;resize:vertical}.w-pole :focus{outline:0;border-color:var(--akctext)}
.w-polia{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:14px}
.w-med{position:absolute;left:-9999px}.w-hlaska:empty{display:none}.w-hlaska{font-weight:600}.w-zle{color:var(--text);border-left:4px solid var(--akctext);padding-left:12px}
.w-form{display:grid;gap:16px;text-align:left}.w-form .w-btn{justify-self:start}

.w-mozaika{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:clamp(130px,17vw,220px);gap:12px;grid-auto-flow:dense}
.w-mozaika figure:nth-child(6n+1){grid-column:span 2;grid-row:span 2}.w-mozaika figure:nth-child(6n+4),.w-mozaika figure:nth-child(6n+5),.w-mozaika figure:nth-child(6n){grid-column:span 2}
.w-mriezka{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));gap:12px}.w-mriezka figure{aspect-ratio:1}
.w-pas{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:14px}.w-pas figure{flex:0 0 min(78%,420px);aspect-ratio:4/5;scroll-snap-align:start}
figure figcaption{position:absolute;left:10px;bottom:10px;background:var(--bg);color:var(--text);padding:5px 12px;border-radius:min(var(--r),10px);font-size:.87rem}

.w-onas .w-in{display:grid;gap:clamp(32px,6vw,88px);align-items:center;grid-template-columns:1fr 1.15fr}.w-onas .w-obr{aspect-ratio:4/4.8}
.w-onas.v-vpravo .w-in{grid-template-columns:1.15fr 1fr}.w-onas.v-vpravo .w-obr{order:2}.w-onas.v-bez .w-in{display:block;max-width:760px}
.w-proza p{margin-top:18px;font-size:1.08rem;color:var(--tlm);white-space:pre-line}.w-podpis{color:var(--text)!important;font-weight:600}
.w-kroky{display:grid;gap:clamp(22px,3vw,44px);grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));counter-reset:k;list-style:none}
.w-kroky li{counter-increment:k;padding-top:18px;border-top:2px solid var(--akctext)}.w-kroky li::before{content:counter(k);font-weight:600;color:var(--akctext);display:block;margin-bottom:10px}
.w-kroky p{color:var(--tlm);margin-top:8px;white-space:pre-line}.v-pod .w-kroky{grid-template-columns:1fr}
.w-baliky .w-karta ul{list-style:none;margin:18px 0 0}.w-baliky li{padding:9px 0;border-top:1px solid var(--ciara);color:var(--tlm)}
.w-baliky .w-suma2{font-family:${fn.rodina};font-weight:${fn.vaha};font-size:2rem;margin-top:8px;line-height:1.1}
.w-baliky .w-top{outline:3px solid var(--akctext);outline-offset:-3px;padding-inline:clamp(22px,2.4vw,32px)}
.w-karta blockquote{font-size:1.08rem;white-space:pre-line}.w-karta cite{font-style:normal;margin-top:auto;padding-top:20px;font-weight:600}.w-karta cite span{display:block;font-weight:400;color:var(--tlm);font-size:.9rem}
.w-velka blockquote{font-family:${fn.rodina};font-size:clamp(1.5rem,3.2vw,2.6rem);line-height:1.22;max-width:24ch}.w-velka{display:grid;gap:44px}.w-velka cite{font-style:normal;display:block;margin-top:18px;color:var(--tlm)}
details,.w-otv{border-bottom:1px solid var(--ciara)}.w-faq{border-top:1px solid var(--ciara);text-align:left}
summary{list-style:none;cursor:pointer;padding:21px 44px 21px 0;font-weight:600;font-size:1.1rem;position:relative}summary::-webkit-details-marker{display:none}
summary::after{content:"";position:absolute;right:8px;top:27px;width:10px;height:10px;border-right:2px solid;border-bottom:2px solid;transform:rotate(45deg);transition:transform .2s}details[open] summary::after{transform:translateY(5px) rotate(225deg)}
details p,.w-otv p{padding-bottom:22px;color:var(--tlm);max-width:62ch;white-space:pre-line}.w-otv{padding-top:22px}.w-otv h3{margin-bottom:8px}
.w-vyzva .w-obal{display:flex;justify-content:space-between;align-items:center;gap:32px;flex-wrap:wrap}.w-vyzva p{margin-top:12px;font-size:1.1rem;color:var(--tlm);max-width:52ch;white-space:pre-line}
.w-vyzva.v-karta{background:${s.pozadie}}.w-vyzva.v-karta .w-obal{background:var(--bg);padding:clamp(28px,5vw,64px);border-radius:var(--r)}
.v-uzky .w-proza{max-width:68ch}.v-dva .w-proza{columns:2;column-gap:56px}.v-dva .w-proza p:first-child{margin-top:0}
.w-udaje{display:grid;gap:22px;font-size:1.08rem}.w-udaje a{text-underline-offset:4px}.w-udaje .w-velke{font-family:${fn.rodina};font-size:clamp(1.4rem,2.4vw,2rem);font-weight:${fn.vaha};text-decoration:none;overflow-wrap:anywhere}
.w-hod{display:grid;grid-template-columns:auto 1fr;gap:4px 24px;font-size:1rem}.w-hod dd{color:var(--tlm);font-variant-numeric:tabular-nums}
.w-kont>.w-in{display:grid;grid-template-columns:1fr 1.15fr;gap:clamp(36px,6vw,88px)}.w-kont.v-udaje>.w-in{grid-template-columns:1fr 1fr}.w-kont .w-hlava{margin-bottom:32px;text-align:left}
footer{border-top:1px solid var(--ciara);padding:26px 0;font-size:.92rem;color:var(--tlm)}footer .w-in{display:flex;flex-wrap:wrap;gap:8px 28px;align-items:center}footer .w-in>:first-child{margin-right:auto}

.w-anim .w-odkry{opacity:0;transform:translateY(18px);transition:opacity .7s,transform .7s cubic-bezier(.2,.7,.2,1)}.w-anim .w-vidno,.w-hotovo .w-odkry{opacity:1;transform:none}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}html{scroll-behavior:auto}}
@media(max-width:940px){
.w-burger{display:block}.w-nav{position:absolute;top:100%;left:0;right:0;background:var(--bg);border-bottom:1px solid var(--ciara);flex-direction:column;gap:0;padding:8px clamp(18px,4vw,48px) 20px;display:none}.w-nav a{padding:13px 0;font-size:1.1rem;color:var(--text)}.w-menu .w-nav{display:flex}
.w-hdr .w-in{gap:10px}
.v-rozdelene .w-in,.w-onas .w-in,.w-onas.v-vpravo .w-in,.w-kont>.w-in,.w-kont.v-udaje>.w-in{grid-template-columns:1fr}.w-onas.v-vpravo .w-obr{order:0}.v-rozdelene .w-obr,.w-onas .w-obr{aspect-ratio:4/3.4}
.w-kalk{grid-template-columns:1fr}.w-riadok{grid-template-columns:1fr auto}.w-riadok p{grid-column:1/-1;grid-row:2}}
@media(max-width:560px){body{font-size:16px}.w-mozaika{grid-template-columns:repeat(2,1fr);grid-auto-rows:42vw}.v-dva .w-proza{columns:1}.w-btny .w-btn,.w-form .w-btn{width:100%}.w-hdr .w-btn{padding:8px 14px;font-size:.9rem}.w-logo{font-size:1.1rem}.v-ramik .w-obr{aspect-ratio:4/3}}
${stav.vlastneCss.replace(/</g, "")}`;
}

/** Pridá sa len v editore: rámik okolo vybranej sekcie a prvkov. */
export const CSS_EDITORA = `
[data-s]{cursor:default}[data-s]:hover{box-shadow:inset 0 0 0 2px rgba(102,55,237,.35)}[data-s].e-vybrana{box-shadow:inset 0 0 0 3px #6637ed}
[data-e]{cursor:text;border-radius:3px}[data-e]:hover{outline:2px dashed rgba(102,55,237,.7);outline-offset:4px}[data-e]:focus{outline:2px solid #6637ed;outline-offset:4px}
[data-e]:empty{min-width:3em;min-height:1em;display:inline-block}[data-e]:empty::before{content:attr(data-prazdne);opacity:.5}
[data-obr]{cursor:pointer}[data-obr]::after{content:"Zmeniť fotku";position:absolute;right:12px;top:12px;background:#0e0e11;color:#fff;font:600 13px system-ui;padding:8px 13px;border-radius:99px;opacity:0;transition:opacity .15s}[data-obr]:hover::after,[data-obr][data-chyba]::after{opacity:1}[data-obr][data-chyba]::after{content:"+ Pridať fotku"}
.e-skryta{opacity:.35}.e-ticho [data-obr]::after{display:none}`;
