# Staviteľ webu — návod pre DNABS

Návštevník si na `/stavitel` poskladá web pre svoju firmu, ukáže ho komukoľvek
odkazom a buď ho pošle nám ako dopyt, alebo si ho stiahne s kódom.
Návod pre zákazníkov je na `/stavitel/navod`.

---

## 1. Spustenie na počítači

```
npm install
npm run dev
```

Otvor http://localhost:3000/stavitel.

- Zdieľané návrhy sa lokálne ukladajú do priečinka `.data/navrhy`. Produkčnej
  databázy sa nedotknú a do Gitu nejdú.
- Sťahovanie hotového webu lokálne nepýta kód.
- **Pozor:** „Chcem tento web“ používa rovnaké `/api/contact` ako kontaktný
  formulár. Ak máš v `.env.local` ostrú `DATABASE_URL`, skúšobný dopyt sa
  uloží medzi skutočné leady.
- `npm start` je ostrý režim a potrebuje databázu. Na skúšanie používaj
  `npm run dev`.

## 2. Ako to funguje a zarába

Web sa platí **dvoma pevnými jednorazovými platbami**:

| Platba | Bez DPH | S DPH 23 % |
| --- | --- | --- |
| Záloha hneď | 100 € | 123 € |
| Doplatok po odovzdaní webu | 400 € | 492 € |
| **Spolu** | **500 €** | **615 €** |

Kartou sa platí suma s DPH. **Mesačný paušál sa neúčtuje ani nesľubuje.**
Kód paušálu ostáva v repe pripravený (`mesacne` v cenníku), ale je vypnutý
a platba funguje bez neho.

1. Klient si web poskladá sám a klikne na „Chcem tento web“.
2. Na jednej obrazovke vidí náhľad webu, súhrn „Dnes 123 €, po odovzdaní
   492 €“, vyplní meno, e-mail, telefón, prípadne fakturačné údaje firmy,
   odsúhlasí podmienky a zaplatí **zálohu 123 € s DPH** kartou cez Stripe.
3. Tebe príde e-mail a objednávka je v `/admin/objednavky`.
4. Návrh doladíš a klikneš na **Nahodiť na Vercel**.
5. Pripojíš doménu, vyskúšaš formulár a klikneš na **Odovzdať klientovi**.
   Klient dostane e-mail s odkazom na web a na doplatok.
6. Klient zaplatí **doplatok 492 € s DPH**. Tým je všetko vybavené,
   nič ďalšie sa neplatí. Doplatok sa nedá zaplatiť skôr, než web odovzdáš.

Nedokončený web objednávku neblokuje — klientovi sa len ukáže veta
„Čo si nestihol, doplníme spolu.“

Ceny sú na jednom mieste: `src/data/stavitelCennik.ts`, v eurách **bez DPH**.
Sumu počíta vždy server, z prehliadača sa žiadna cena neberie. Staré
objednávky si ponechajú ceny, s ktorými vznikli.

**Proti dvojitej platbe:** okno objednávky má vlastný kľúč (stĺpec `kluc`),
takže opakované odoslanie vytvorí stále tú istú objednávku. Platba v Stripe
sa zakladá s `Idempotency-Key`, takže opakované kliknutie otvorí tú istú
platobnú stránku. Zaplatenie potvrdí len overený webhook (alebo návrat, pri
ktorom sa stav načíta priamo zo Stripe) a stav objednávky sa mení podmienene,
takže dvakrát doručený webhook nespraví nič navyše.

**Úprava návrhu po objednaní:** klikni na „Doladiť v staviteľovi“, uprav, daj
Zdieľať, odkaz vlož do „Ďalšie možnosti → Vymeniť návrh“ a nahoď znova.

Kto si chce web nahodiť sám, môže ho stiahnuť s kódom zo `STAVITEL_KODY`.
Kódy sú spoločné, po každom použití ich vymeň.

### Web z pár viet

Na úvode aj na `/stavitel` je veľké pole. Človek opíše firmu, pridá fotky a
logo a dostane sa na náhľad `/navrh/…`, kde si zmení farby, web upraví alebo
ho kúpi. Ponuka na kúpu vyskočí po piatich sekundách.

- **Bez kľúča** web poskladá vlastný postup v `src/lib/stavitel/zPromptu.ts`:
  nájde názov, mesto, služby, ceny, kontakt, farby a odbor.
- **S kľúčom** texty napíše Claude. Vo Verceli pridaj premennú
  `ANTHROPIC_API_KEY` (Production) a sprav nový deploy. Iný model sa dá
  nastaviť cez `STAVITEL_MODEL`. Keď Claude zlyhá, použije sa vlastný postup.
- Čísla a kontakty, ktoré človek nenapísal, sa na web od Claude nedostanú.

### Účty a nedokončené objednávky

- `/ucet`: prihlásenie odkazom z e-mailu, bez hesla. Zákazník tam vidí
  objednávky na svoj e-mail a svoje návrhy. E-maily idú cez Gmail ako ostatné.
- Kto sa vráti z platby bez zaplatenia, skončí na stránke, kde objednávku
  dokončí. Odkaz na ňu dostane aj e-mailom a v prehliadači mu ju pripomenie pás.

## 3. Nasadenie na dnabs.online

1. **Databáza:** otvor `/admin` a stlač **Pripraviť databázu**. Dorobí
   všetky chýbajúce tabuľky a stĺpce a dá sa stlačiť koľkokrát chceš —
   existujúcich dát sa nedotkne. To isté tlačidlo použi vždy, keď v
   `migracie/` pribudne nový súbor.

   Ak by si to radšej robil ručne, sú to súbory `migracie/001` až `007`
   a dajú sa po poradí vložiť do Neon SQL editora.
2. V `src/data/stavitelCennik.ts` sú ceny webu bez DPH (záloha 100,
   doplatok 400, DPH 0,23). Ceny agentov sú v `src/data/agenti.ts`
   (nastavenie a mesačne, tiež bez DPH). Menia sa len tam.
3. **Stripe:** vytvor samostatný účet pre DNABS, nie ten istý ako pre iný
   e-shop. Vo Verceli nastav `STRIPE_SECRET_KEY`.
4. **Stripe webhook:** adresa `https://dnabs.online/api/stavitel/stripe`,
   udalosti `checkout.session.completed`,
   `checkout.session.async_payment_succeeded`,
   `customer.subscription.updated` a `customer.subscription.deleted`.
   Podpisové tajomstvo daj do `STRIPE_WEBHOOK_SECRET`. Tá istá adresa
   obsluhuje weby aj agentov, druhý webhook netreba.

   Pri webe sú obe platby jednorazové (`mode: payment`) a predplatné
   nevzniká. Agent je predplatné (`mode: subscription`): na prvej faktúre
   je jednorazové nastavenie aj prvý mesiac, potom chodí mesačný paušál.
   Keď predplatné prestane chodiť, objednávka agenta sa označí ako zrušená
   a príde ti e-mail.
5. **Nahadzovanie:** vo Verceli vytvor token a nastav
   `VERCEL_NASADENIE_TOKEN` a `VERCEL_NASADENIE_TEAM`. Weby klientov sú
   komerčné, over si, že na to máš správny plán Vercelu.
6. Najprv skús všetko s testovacím kľúčom Stripe (`sk_test_…`) a kartou
   4242 4242 4242 4242. Až potom prepni na ostrý.

   Kým kľúč nemáš, na preview beží **skúšobný režim**: premenná
   `STAVITEL_SKUSOBNE_PLATBY=1` (len v Preview) prepne platbu na
   napodobeninu — klikneš „Zaplatiť“, objednávka sa tvári ako zaplatená
   a prejdeš celú cestu, ale nikto nič neplatí. Na stránke je o tom
   oranžový pruh. Akonáhle pribudne `STRIPE_SECRET_KEY`, režim sa sám
   vypne a platba ide na skutočnú bránu Stripe. Na produkcii
   (`VERCEL_ENV=production`) sa skúšobný režim nezapne nikdy.

   Pri agentoch nemáme vlastný formulár: meno, e-mail, telefón,
   fakturačnú adresu aj IČ DPH si vypýta Stripe na svojej stránke a my
   si ich prevezmeme z overenej odpovede, keď platba prejde. Od
   kliknutia na „Kúpiť“ je klient rovno v platbe.
7. Daj právnikovi skontrolovať bod 7 obchodných podmienok. Nie je v nich,
   kedy a koľko zo zálohy vraciaš, to musíš rozhodnúť ty.
8. Do zásad ochrany súkromia doplň ukladanie návrhov, objednávky a Stripe.
9. Zlúč vetvu do `main` a pred kampaňou pridaj vo Vercel Firewall limit na
   `/api/stavitel/*`.

## 4. Kde čo je

| Súbor v `src/lib/stavitel/` | Na čo je |
| --- | --- |
| `koncepty.ts` | 14 konceptov: poradie sekcií a texty |
| `kresby.ts` | Kresby namiesto fotiek |
| `odbory.ts` | Texty, služby a ceny pre 17 odborov |
| `schema.ts` | Čo obsahuje každá sekcia. Vzniká z nej formulár aj kontrola dát |
| `temy.ts` | 8 tém, 14 vzhľadov konceptov, 12 palet, 27 písiem |
| `vykresli.ts` | Zo stavu spraví HTML. Jediné miesto, kde web vzniká |
| `css.ts`, `skript.ts` | Vzhľad a správanie hotového webu |
| `kontrola.ts` | Kontrola pred zverejnením |
| `normalizuj.ts` | Vyčistí dáta z odkazu alebo súboru |
| `objednavky.ts` | Objednávky, ich stavy a spracovanie platieb |
| `platby.ts` | Stripe: vytvorenie platby a overenie podpisu |
| `nasadenie.ts` | Nahodenie webu na Vercel |
| `posta.ts` | E-maily klientovi a nám |
| `ulozisko.ts` | Ukladanie návrhov a kódy na stiahnutie |

Editor je v `src/components/stavitel/`.

## Koncepty a práva

Koncepty vznikli z vizuálnych návrhov, ktoré DNABS robil pre firmy a nepredal.
Prevzatý je len vizuálny smer. Logá, názvy, slogany, texty, adresy, recenzie
a fotky tých firiem v nich nie sú a nesmú sa tam dostať.

- Platené a demo písma z návrhov sú nahradené voľnými s licenciou OFL.
- Fotky misiek (`miska-1` až `miska-6`) sú z návrhu pre poke bistro. Pred
  predajom over, že sú tvoje, inak ich zmaž a ukážu sa kresby.

## 5. Časté úpravy — prompty pre Claude Code

**Nový odbor**

```
V src/lib/stavitel/odbory.ts pridaj odbor [NÁZOV] podľa vzoru existujúcich.
Texty píš po slovensky a vecne. Žiadne vymyslené čísla, roky ani recenzie.
Ceny sú ukážkové. Potom spusti npx tsc --noEmit a ukáž mi odbor v prehliadači.
```

**Nový koncept z návrhu, ktorý sa nepredal**

```
Podľa priloženého návrhu pridaj do staviteľa koncept [NÁZOV].
Preber LEN vizuálny smer: farby, typ písma, rozloženie a rytmus.
Nepreberaj logo, názov firmy, slogan, texty, adresu, recenzie, ceny ani fotky.
Štýl daj do TEMY_KONCEPTOV v temy.ts, sekcie a nové texty do koncepty.ts,
náhľad 720 × 480 do public/stavitel/koncepty/<id>.webp.
Písmo musí mať ľ š č ť ž ý á í é ú ä ň ô ŕ ĺ a voľnú licenciu (OFL).
```

**Nová sekcia**

```
Pridaj do staviteľa sekciu [NÁZOV], ktorá [ČO ROBÍ].
Uprav: typy.ts (TYPY_SEKCII), schema.ts (SCHEMA) a vykresli.ts (telo),
štýly do css.ts. Každý text vypíš cez h(), každú adresu cez odkaz() alebo obr().
Ak je to sekcia s nadpisom vľavo, doplň ju aj do VEDLA. Formulár v editore
vznikne sám. Skontroluj počítač aj mobil.
```

**Nová téma**

```
V src/lib/stavitel/temy.ts pridaj tému [NÁZOV]: nálada [POPIS].
Kontrast textu a pozadia aspoň 4,5 : 1. Písmo len zo zoznamu PISMA.
```

## 6. Čo staviteľ zatiaľ nerobí

- **Faktúry:** Stripe pošle potvrdenie o platbe, faktúry vystavuje externá
  firma. V `/admin/objednavky` máš pri každej objednávke „Kopírovať údaje na
  faktúru“ a hore „Stiahnuť CSV“ za zvolený mesiac (odberateľ, adresa, IČO,
  DIČ, IČ DPH, položka, suma bez DPH, DPH, suma s DPH, dátum platby, číslo
  platby v Stripe).
- **Doména na klik:** pripájaš ju ručne v projekte klienta vo Verceli.
- **Viac podstránok a e-shop.** Web je jedna stránka.
- **Obsadenosť termínov:** rezervácia je žiadosť, nie kalendár.
- **Cudzie jazyky:** pevné nápisy vie slovensky, česky, anglicky a nemecky.
  Vzorové texty odborov sú len po slovensky, rovnako ako samotný editor.
- **Mazanie starých návrhov:** v databáze ostávajú, kým ich nezmažeš.
