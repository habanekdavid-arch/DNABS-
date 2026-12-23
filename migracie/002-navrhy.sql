-- Návrhy webov zo staviteľa (/stavitel).
-- Spusti raz v Neon SQL editore pred nasadením na ostrý web.
-- Lokálne ju netreba, npm run dev ukladá do priečinka .data/navrhy.

CREATE TABLE IF NOT EXISTS navrhy (
  id         text PRIMARY KEY,
  kluc_hash  text NOT NULL,
  nazov      text,
  odbor      text,
  data       jsonb NOT NULL,
  vytvorene  timestamptz NOT NULL DEFAULT now(),
  upravene   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS navrhy_upravene_idx ON navrhy (upravene DESC);
