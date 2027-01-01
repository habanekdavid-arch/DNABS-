-- Kontrolný zoznam pri objednávke webu (admin).
-- Spusti raz v Neon SQL editore, až po 003-objednavky.sql.
-- Dá sa spustiť opakovane, nič nepokazí a nič neprepíše.
--
-- Ukladá sa doň zoznam odškrtnutých krokov, oddelený čiarkami, napríklad
-- "navrh,texty,domena". Názvy krokov sú v kóde (src/lib/stavitel/kroky.ts),
-- databáza im nerozumie a ani nemusí.

ALTER TABLE objednavky ADD COLUMN IF NOT EXISTS kroky text NOT NULL DEFAULT '';
