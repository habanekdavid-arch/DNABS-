-- Fakturačné údaje objednávok a dátumy platieb (staviteľ webov).
-- Spusti raz v Neon SQL editore, až po 003-objednavky.sql.
-- Dá sa spustiť opakovane, nič nepokazí a nič neprepíše.
--
-- POZOR: spusti to PRED nasadením novej verzie webu. Nová verzia tieto
-- stĺpce zapisuje a bez nich objednávka neprejde.
--
-- Staré objednávky si ponechajú ceny, s ktorými vznikli. Tento skript
-- žiadne sumy nemení.

ALTER TABLE objednavky ADD COLUMN IF NOT EXISTS na_firmu  boolean NOT NULL DEFAULT false;
ALTER TABLE objednavky ADD COLUMN IF NOT EXISTS fa_firma  text    NOT NULL DEFAULT '';
ALTER TABLE objednavky ADD COLUMN IF NOT EXISTS fa_adresa text    NOT NULL DEFAULT '';
ALTER TABLE objednavky ADD COLUMN IF NOT EXISTS dic       text    NOT NULL DEFAULT '';
ALTER TABLE objednavky ADD COLUMN IF NOT EXISTS ic_dph    text    NOT NULL DEFAULT '';

-- Kľúč z prehliadača. Vznikne raz pri otvorení okna objednávky, takže
-- opakované odoslanie toho istého okna nevytvorí druhú objednávku.
ALTER TABLE objednavky ADD COLUMN IF NOT EXISTS kluc text NOT NULL DEFAULT '';
CREATE UNIQUE INDEX IF NOT EXISTS objednavky_kluc_idx ON objednavky (kluc) WHERE kluc <> '';

-- Kedy platba naozaj prišla. NULL = ešte neprišla.
ALTER TABLE objednavky ADD COLUMN IF NOT EXISTS zaloha_zaplatene   timestamptz;
ALTER TABLE objednavky ADD COLUMN IF NOT EXISTS doplatok_zaplatene timestamptz;

-- Mesačný paušál sa v tejto ceste neúčtuje. Stĺpec ostáva pripravený,
-- nové objednávky doň zapisujú 0.
ALTER TABLE objednavky ALTER COLUMN mesacne SET DEFAULT 0;

-- Výber objednávok za mesiac podľa dátumu platby zálohy (CSV v admine).
CREATE INDEX IF NOT EXISTS objednavky_zaloha_zaplatene_idx ON objednavky (zaloha_zaplatene DESC);
