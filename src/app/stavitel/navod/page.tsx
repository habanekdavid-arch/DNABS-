import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import AmbientBlobs from "@/components/AmbientBlobs";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import MagnetickeTlacidlo from "@/components/hero/MagnetickeTlacidlo";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Návod: ako si postaviť web v staviteľovi",
  description: "Celý postup od prvého kliknutia po web na vlastnej doméne: texty, farby, kalkulačka, rezervácie, formulár a zverejnenie.",
  alternates: { canonical: "/stavitel/navod" },
};

const OBSAH = [["zaciatok", "Začiatok"], ["texty", "Texty a sekcie"], ["vzhlad", "Vzhľad"], ["kalkulacka", "Kalkulačka"], ["rezervacia", "Rezervácie"], ["fotky", "Fotky"], ["spravy", "Kam chodia správy"], ["zverejnenie", "Zverejnenie"], ["pomoc", "Keď niečo nejde"]];

export default function Navod() {
  return (
    <div className={styles.obal}>
      <header className={styles.hero}>
        <AmbientBlobs />
        <Nav />
        <div className={styles.heroVnutro} id="top">
          <p className="fig-label">[ Návod — staviteľ webu ]</p>
          <h1 data-fx data-fx-idle><span>Od prvého kliknutia</span> <span className={styles.fialova}>po vlastnú doménu</span></h1>
          <p className={styles.uvod}>Staviteľ nevyžaduje žiadne programovanie. Všetko, čo zmeníš, vidíš hneď v náhľade.</p>
          <MagnetickeTlacidlo href="/stavitel" label="Otvoriť staviteľ" />
        </div>
      </header>
      <div className={styles.mriezka}>
        <nav aria-label="Obsah návodu"><ul>{OBSAH.map(([id, n]) => <li key={id}><a href={`#${id}`}>{n}</a></li>)}</ul></nav>
        <main>
          <section id="zaciatok"><h2>Začiatok</h2>
            <ol>
              <li><b>Vyber koncept.</b> Štrnásť hotových webov, od barbershopu po interiérový dizajn. Dostaneš celú stránku s textami, farbami aj kresbami. Keď si k nemu zvolíš iný odbor, ostane vzhľad a texty sa zmenia. Koncept môžeš aj preskočiť.</li>
              <li><b>Vyber odbor.</b> Podľa neho sa pripravia texty, služby aj otázky. Ak svoj odbor nenájdeš, zvoľ „Iný odbor“.</li>
              <li><b>Povedz, čo má zákazník urobiť.</b> Vypočítať si cenu, objednať sa, alebo ti napísať. Od toho závisí, čo je na webe hlavné.</li>
              <li><b>Doplň názov, mesto a kontakt.</b> Ak ich ešte nemáš, preskoč to.</li>
              <li><b>Klikni na štýl.</b> Neskôr si ho môžeš zmeniť bez straty textov.</li>
            </ol>
            <Image src="/stavitel/navod-sprievodca.webp" alt="Vyplnenie údajov o firme a vedľa nich živý náhľad webu" width={1440} height={900} className={styles.foto} />
            <p>Práca sa ukladá sama do tvojho prehliadača. Keď stránku zavrieš a vrátiš sa na tom istom počítači, ponúkne ti pokračovať.</p>
          </section>

          <section id="texty"><h2>Texty a sekcie</h2>
            <p>Klikni na ktorýkoľvek text v náhľade a píš. Úpravu ukončí tlačidlo Hotovo, kláves Esc alebo kliknutie vedľa. Slovo v nadpise zvýrazníš tak, že ho označíš a klikneš na „Zvýrazniť slovo“. To isté sa dá aj v paneli vľavo, kde je navyše všetko, čo v náhľade nevidno.</p>
            <p>Vľavo hore máš šesť krokov „Čo ďalej“. Odškrtávajú sa samy a vždy ukážu, čo je na rade.</p>
            <ul>
              <li><b>Priamo na webe:</b> prejdi myšou nad sekciu a objavia sa tlačidlá na posun, kópiu, skrytie aj pridanie ďalšej.</li>
              <li><b>Poradie:</b> ťahaj sekciu za bodky alebo použi šípky.</li>
              <li><b>Skrytie:</b> ikona oka. Skrytá sekcia ostane v editore, na webe nebude.</li>
              <li><b>Pridanie:</b> tlačidlo Pridať sekciu, na výber je 18 druhov. Nové sú napríklad bežiaci pás, posuvník pred a po, tím a vernostná karta.</li>
              <li><b>Rozloženie:</b> každá sekcia má dve až šesť podôb. Prepínajú sa hore v paneli sekcie.</li>
              <li><b>Krok späť:</b> Ctrl + Z, na Macu Cmd + Z.</li>
            </ul>
            <Image src="/stavitel/navod-editor.webp" alt="Editor: vľavo zoznam sekcií, vpravo náhľad webu" width={1440} height={900} className={styles.foto} />
          </section>

          <section id="vzhlad"><h2>Vzhľad</h2>
            <p>V karte Štýl začni jednou z ôsmich tém alebo vzhľadom konceptu a potom uprav, čo chceš: štyri farby, dve písma, tvar tlačidiel, kariet aj fotiek, veľkosť nadpisov a vzdušnosť.</p>
            <p><b>Písmo</b> vyberieš klikom na jeho ukážku. Môžeš nahrať aj vlastný súbor WOFF2, WOFF, TTF alebo OTF do 480 kB. Nahraj len písmo, ktoré smieš použiť na webe.</p>
            <p>Farbu textu na tlačidlách a šedé odtiene dopočíta staviteľ, aby sa všetko dalo prečítať. Keď sa text a pozadie k sebe nehodia, upozorní ťa.</p>
          </section>

          <section id="zvyraznenie"><h2>Zvýraznené slovo v nadpise</h2>
            <p>Daj slovo medzi hviezdičky, napríklad <b>Strih na *mieru*</b>. Na webe bude bez hviezdičiek a zvýraznené. Či farbou, kurzívou, obrysom alebo čiarou, si vyberieš v karte Štýl.</p>
          </section>

          <section id="kalkulacka"><h2>Kalkulačka</h2>
            <p>Cena sa počíta takto:</p>
            <p className={styles.vzorec}>základ + množstvo × cena typu + doplnky</p>
            <p><b>Príklad:</b> základ 15 €, pravidelné upratovanie 0,90 € za m², byt 60 m² a umytie okien za 25 €. Spolu 15 + 54 + 25 = 94 €. Pri rozpätí 10 % zákazník uvidí 85 – 103 €.</p>
            <ul>
              <li><b>Najnižšia cena zákazky</b> zabráni, aby malá práca vyšla pod to, za čo sa ti oplatí prísť.</li>
              <li><b>Rozpätie v %</b> ukáže cenu „od – do“. Nula ukáže jedno číslo.</li>
              <li><b>Doplnok za jednotku</b> sa násobí množstvom, bez zaškrtnutia sa pripočíta raz.</li>
            </ul>
            <p>Ceny, ktoré vidíš na začiatku, sú ukážkové. Prepíš ich na svoje, Kontrola ti to pripomenie.</p>
          </section>

          <section id="rezervacia"><h2>Rezervácie</h2>
            <p>Voľné dni a hodiny vznikajú z otváracích hodín v karte Firma a z dĺžky termínu v sekcii Rezervácia.</p>
            <p>Je to žiadosť o termín, nie automatický kalendár: web nevie, čo už máš obsadené. Zákazníkovi termín potvrdíš ty. Ak potrebuješ, aby sa obsadené hodiny skrývali samy, <Link href="/rezervacne-systemy">spravíme ti rezervačný systém</Link>.</p>
          </section>

          <section id="fotky"><h2>Fotky</h2>
            <p>Kým nevložíš vlastné fotky, web ukazuje kresby v tvojich farbách. Misky v koncepte Miska sú vzorové obrázky, pred zverejnením ich vymeň za svoje.</p>
            <p>Najrýchlejšie je pretiahnuť fotku z počítača rovno na web. Alebo klikni na obrázok a vyber ju, aj z telefónu. Do galérie môžeš dať viac fotiek naraz. Staviteľ ju sám zmenší. Ku každej napíš, čo na nej je.</p>
            <p>Kým fotku nemáš, web ukazuje farebnú kresbu. Používaj vlastné fotky alebo také, na ktoré máš súhlas. Fotky z Googlu si brať nemôžeš.</p>
          </section>

          <section id="spravy"><h2>Kam chodia správy</h2>
            <p>Sú dve možnosti:</p>
            <ol>
              <li><b>Bez nastavovania.</b> Zákazníkovi sa po odoslaní otvorí jeho e-mail s pripravenou správou na tvoju adresu a on ju len odošle.</li>
              <li><b>Priamo z webu.</b> Založ si formulár v službe ako Formspree, skopíruj jeho adresu a vlož ju do karty Firma, pole „Adresa na príjem správ“. Zákazník potom ostane na webe. Službu spomeň v zásadách ochrany súkromia.</li>
            </ol>
            <p>V náhľade a v zdieľanom odkaze sa nič neposiela. Po zverejnení si preto pošli jednu skúšobnú správu.</p>
          </section>

          <section id="zverejnenie"><h2>Zverejnenie</h2>
            <p>Najprv otvor kartu Kontrola a oprav všetko oranžové. Potom si vyber:</p>
            <h3>Necháš to na nás</h3>
            <p>Klikni na „Chcem tento web“. Na jednej obrazovke uvidíš náhľad webu aj obe sumy, bez DPH aj s DPH. Platí sa dvakrát a nič viac — žiadny mesačný poplatok.</p>
            <ol>
              <li><b>Zaplatíš zálohu 123 € s DPH</b> (100 € bez DPH) kartou.</li>
              <li><b>Web nahodíme my.</b> Skontrolujeme ho, pripojíme doménu a formulár.</li>
              <li><b>Pozrieš si ho online a zaplatíš doplatok 492 € s DPH</b> (400 € bez DPH). Je to posledná platba.</li>
            </ol>
            <p>Ak si web nestihol dokončiť, objednávke to nevadí. Čo si nestihol, doplníme spolu.</p>
            <p>Po objednaní dostaneš vlastnú stránku, kde vidíš, v akom stave web je.</p>
            <h3>Zverejníš ho sám</h3>
            <ol>
              <li>Klikni na „Stiahnuť“. Dostaneš súbor <b>index.html</b>, v ktorom je celý web.</li>
              <li>Vytvor si na počítači priečinok a súbor doň vlož. Názov nemeň.</li>
              <li><b>Ak už máš hosting:</b> nahraj súbor do priečinka pre web. Bežne sa volá <i>web</i>, <i>www</i> alebo <i>public_html</i>.</li>
              <li><b>Ak hosting nemáš:</b> pretiahni priečinok na <a href="https://app.netlify.com/drop" target="_blank" rel="noopener">app.netlify.com/drop</a>. Web dostane adresu hneď a vlastnú doménu pripojíš v nastaveniach.</li>
              <li>Otvor web na telefóne, skús kalkulačku a pošli si správu.</li>
            </ol>
            <h3>Čo ešte patrí na firemný web</h3>
            <p>Podnikateľ musí na webe uviesť svoje obchodné údaje a pri formulári zásady ochrany súkromia. Pridaj ich cez sekciu Voľný text. Presné znenie si over s právnikom alebo účtovníkom.</p>
          </section>

          <section id="pomoc"><h2>Keď niečo nejde</h2>
            <dl>
              <dt>Zmizla mi rozrobená práca</dt><dd>Ukladá sa do jedného prehliadača na jednom zariadení. Súkromné okno alebo vymazané údaje ju stratia. V karte Web si preto občas ulož projekt do počítača.</dd>
              <dt>Chcem pokračovať na inom počítači</dt><dd>V karte Web klikni na „Uložiť projekt do počítača“ a súbor nahraj na druhom počítači.</dd>
              <dt>Fotky sú príliš veľké</dt><dd>Celý návrh má strop necelé 4 MB, čo je zhruba 15 až 25 fotiek. Nechaj len tie najlepšie.</dd>
              <dt>Potrebujem viac podstránok, e-shop alebo platby</dt><dd>To staviteľ nerobí. <Link href="/#kontakt">Napíš nám</Link> a spravíme to na mieru.</dd>
            </dl>
          </section>
          <div className={styles.zaver}><MagnetickeTlacidlo href="/stavitel" label="Postaviť si web" /></div>
        </main>
      </div>
      <Footer />
    </div>
  );
}
