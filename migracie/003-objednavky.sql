-- Objednávky webov zo staviteľa (/stavitel).
-- Spusti raz v Neon SQL editore, až po 002-navrhy.sql.
-- Sumy sú v centoch.

CREATE TABLE IF NOT EXISTS objednavky (
  id              text PRIMARY KEY,
  token           text NOT NULL UNIQUE,
  stav            text NOT NULL DEFAULT 'caka',
  navrh_id        text NOT NULL,
  firma           text NOT NULL,
  meno            text NOT NULL,
  email           text NOT NULL,
  telefon         text NOT NULL,
  ico             text NOT NULL DEFAULT '',
  poznamka        text NOT NULL DEFAULT '',
  cena            integer NOT NULL,
  zaloha          integer NOT NULL,
  mesacne         integer NOT NULL,
  zaloha_platba   text NOT NULL DEFAULT '',
  doplatok_platba text NOT NULL DEFAULT '',
  predplatne      text NOT NULL DEFAULT '',
  predplatne_stav text NOT NULL DEFAULT '',
  web_url         text NOT NULL DEFAULT '',
  vytvorene       timestamptz NOT NULL DEFAULT now(),
  upravene        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS objednavky_vytvorene_idx ON objednavky (vytvorene DESC);
