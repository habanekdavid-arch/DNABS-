-- Účty zákazníkov (/ucet).
-- Dá sa spustiť opakovane, nič nepokazí a nič neprepíše.
--
-- Prihlasuje sa odkazom z e-mailu, heslá neexistujú. Odkazy aj
-- prihlásenia sú uložené len ako odtlačok (sha256), takže z databázy
-- sa nikto prihlásiť nedá.

CREATE TABLE IF NOT EXISTS ucty (
  id         text PRIMARY KEY,
  email      text NOT NULL UNIQUE,
  vytvorene  timestamptz NOT NULL DEFAULT now(),
  naposledy  timestamptz NOT NULL DEFAULT now()
);

-- Jednorazové odkazy z e-mailu. Platia 30 minút.
CREATE TABLE IF NOT EXISTS ucty_odkazy (
  hash       text PRIMARY KEY,
  email      text NOT NULL,
  plati_do   timestamptz NOT NULL,
  pouzite    timestamptz,
  vytvorene  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ucty_odkazy_email_idx ON ucty_odkazy (email, vytvorene DESC);

-- Prihlásené prehliadače.
CREATE TABLE IF NOT EXISTS ucty_relacie (
  hash       text PRIMARY KEY,
  ucet_id    text NOT NULL REFERENCES ucty (id) ON DELETE CASCADE,
  plati_do   timestamptz NOT NULL,
  vytvorene  timestamptz NOT NULL DEFAULT now()
);

-- Komu návrh patrí. NULL = ešte nikomu, autor sa neprihlásil.
ALTER TABLE navrhy ADD COLUMN IF NOT EXISTS ucet_id text;
CREATE INDEX IF NOT EXISTS navrhy_ucet_idx ON navrhy (ucet_id, upravene DESC) WHERE ucet_id IS NOT NULL;

-- Objednávky sa k účtu priraďujú podľa overeného e-mailu.
CREATE INDEX IF NOT EXISTS objednavky_email_idx ON objednavky (lower(email));
CREATE INDEX IF NOT EXISTS objednavky_navrh_idx ON objednavky (navrh_id);
