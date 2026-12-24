# Výtvarné pravidlá pre kresby staviteľa

Platia pre všetky šablóny v `src/lib/stavitel/kresby/`. Kresba, ktorá ich
nedodrží, do sady nepatrí — sada má pôsobiť ako jedna dielňa.

## Čo kreslíme

Modernú plochú ilustráciu s hĺbkou. Čisté tvary, jemné prechody, tiene a
odlesky. **Nie** detské kliparty a **nie** tenké ikonky roztiahnuté na celú
plochu.

## Svetlo a tieň

- Svetlo ide **vždy zľava zhora**.
- Vrhnutý tieň je **vždy vpravo dole** a v celej sade rovnako mäkký.
- Odlesk je na ľavej hornej strane predmetu.

## Farby

- Len z palety šablóny: `--akc`, `--akc2`, `--text`, `--bg`, `--plocha`
  a ich svetlejšie či tmavšie odtiene (cez `color-mix`, nie napevno).
- Keď klient zmení farbu, kresba sa zmení s ňou a stále musí vyzerať dobre.
- Žiadna farba napevno zapísaná v kóde (`#rrggbb`) okrem čistej bielej
  a čiernej v odleskoch a tieňoch, a aj tie len s priehľadnosťou.

## Hĺbka

Každý hlavný predmet má aspoň: základný tvar, svetlú stranu, tmavú stranu,
odlesk, vrhnutý tieň a drobný detail materiálu (textúra, šev, zrno, para).

## Kompozícia

- Úvodná scéna má **popredie, stred a pozadie**.
- Hlavný predmet rozoznáš do jednej sekundy, pri druhom pohľade objavíš detaily.
- Ilustrácia je plnohodnotná časť stránky, nie bledá ozdoba v rohu.
- **Nič dôležité nie je orezané** okrajom a nič neprekrýva text.
- Zaoblenie, hrúbky čiar a mierka sú v celej sade rovnaké.

## Ľudia

Ak ich kreslíš, drž jeden zjednodušený štýl a prirodzené proporcie. Ak
nevyzerajú výborne, kresli radšej ruky, nástroje a prostredie.

## Technika

- Každé `id` v SVG (prechody, masky, filtre) musí byť na stránke **jedinečné** —
  inak sa kresby navzájom pokazia. Používaj na to predponu z `seed`.
- Ozdobné kresby majú `aria-hidden="true"`, významové majú popis.
- Úvodná scéna do **60 kB**, ostatné do **15 kB**, celá stránka do 500 kB
  bez fotiek klienta.
- Ťažké filtre a rozmazania striedmo — web sa nesmie sekať na lacnom mobile.
- Jemný pohyb je v poriadku, pri `prefers-reduced-motion` ho vypni.

## Skúška

Kresba prejde, až keď dostane **9 a viac z 10** za detail, čitateľnosť,
kompozíciu, jednotu sady a dojem „toto by som si kúpil". Pri každom kole sa
pozri na **skutočný obrázok**, nie len na kód.
