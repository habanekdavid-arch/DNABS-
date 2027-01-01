-- Objednávky agentov a automatizácií z úvodky (sekcia #agenti).
-- Spusti raz v Neon SQL editore. Dá sa spustiť opakovane.
-- Sumy sú v centoch s DPH, tak ako sa platia kartou.
--
-- Agent sa platí dvoma vecami naraz: jednorazové nastavenie a mesačný
-- paušál. Obe idú cez jednu platbu v Stripe (mode = subscription,
-- nastavenie je jednorazová položka na prvej faktúre).

CREATE TABLE IF NOT EXISTS agenti_objednavky (
  id              text PRIMARY KEY,
  token           text NOT NULL UNIQUE,
  stav            text NOT NULL DEFAULT 'caka',
  agent           text NOT NULL,
  meno            text NOT NULL,
  email           text NOT NULL,
  telefon         text NOT NULL,
  firma           text NOT NULL DEFAULT '',
  poznamka        text NOT NULL DEFAULT '',
  na_firmu        boolean NOT NULL DEFAULT false,
  fa_firma        text NOT NULL DEFAULT '',
  fa_adresa       text NOT NULL DEFAULT '',
  ico             text NOT NULL DEFAULT '',
  dic             text NOT NULL DEFAULT '',
  ic_dph          text NOT NULL DEFAULT '',
  -- Kľúč z prehliadača: to isté okno vytvorí vždy tú istú objednávku.
  kluc            text NOT NULL DEFAULT '',
  nastavenie      integer NOT NULL,
  mesacne         integer NOT NULL,
  platba          text NOT NULL DEFAULT '',
  zaplatene       timestamptz,
  predplatne      text NOT NULL DEFAULT '',
  predplatne_stav text NOT NULL DEFAULT '',
  spustene        timestamptz,
  vytvorene       timestamptz NOT NULL DEFAULT now(),
  upravene        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS agenti_objednavky_vytvorene_idx ON agenti_objednavky (vytvorene DESC);
CREATE UNIQUE INDEX IF NOT EXISTS agenti_objednavky_kluc_idx ON agenti_objednavky (kluc) WHERE kluc <> '';
