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

## 2. Ako na tom zarobiť

| Cesta | Čo zákazník urobí | Čo urobíš ty |
| --- | --- | --- |
| **Dokončenie na mieru** | „Chcem tento web“ | Dopyt príde do adminu aj s odkazom na návrh. Doladíš a spustíš. |
| **Stiahnutie** | Zaplatí a dostane kód | Pošleš mu kód zo `STAVITEL_KODY`. |
| **Šablóna na predaj** | Kúpi ju napr. cez Payhip | Web poskladáš v staviteľovi, stiahneš a predávaš ako súbor. |

Kódy sú zatiaľ spoločné a neobmedzené: kto kód má, môže stiahnuť koľkokrát
chce. Po každom predaji preto kód vymeň, alebo dorob automatickú platbu
(časť 6).

Zámok chráni pohodlné stiahnutie, nie samotný obsah. Skúsený človek vie HTML
z náhľadu skopírovať, rovnako ako z každého webu.

## 3. Nasadenie na dnabs.online

1. V Neon SQL editore spusti `migracie/002-navrhy.sql`.
2. Vo Verceli pridaj premennú `STAVITEL_KODY` (kódy oddelené čiarkou, aspoň
   12 náhodných znakov). Bez nej je sťahovanie vypnuté.
3. Zlúč vetvu do `main`.
4. Skús na ostrom webe: zdieľať návrh, poslať dopyt, stiahnuť s kódom
   a skontroluj, že zlý kód neprejde.
5. Do zásad ochrany súkromia doplň, že návrhy ukladáme na serveri.
6. Pred kampaňou pridaj vo Vercel Firewall limit na `/api/stavitel/*`.
   V kóde je len základná brzda.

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

- **Platba:** po zaplatení nepríde kód sám. Ďalší krok je Stripe alebo Payhip
  a jednorazový kód pre každého kupujúceho.
- **Viac podstránok, e-shop a vlastná doména na klik.** Web je jedna stránka.
- **Obsadenosť termínov:** rezervácia je žiadosť, nie kalendár.
- **Cudzie jazyky:** pevné nápisy vie slovensky, česky, anglicky a nemecky.
  Vzorové texty odborov sú len po slovensky, rovnako ako samotný editor.
- **Mazanie starých návrhov:** v databáze ostávajú, kým ich nezmažeš.
