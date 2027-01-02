"use client";

import { useActionState } from "react";
import { poziadajOdkaz } from "./actions";
import s from "./ucet.module.css";

export default function Prihlasenie() {
  const [v, akcia, caka] = useActionState(poziadajOdkaz, { stav: "", text: "" });
  if (v.stav === "poslane") return (
    <div className={s.karta} role="status">
      <h2>Pozri si e-mail</h2>
      <p>Na <b>{v.text}</b> sme poslali odkaz na prihlásenie. Platí 30 minút. Ak nepríde do pár minút, pozri aj spam.</p>
      {v.url && <p><a href={v.url}>Lokálne: otvoriť odkaz</a></p>}
    </div>
  );
  return (
    <form className={s.karta} action={akcia}>
      <h2>Prihlás sa alebo si vytvor účet</h2>
      <p>Stačí e-mail, heslo nepotrebuješ. Ak si u nás už objednával, použi ten istý.</p>
      <label htmlFor="ucet-email">E-mail</label>
      <input id="ucet-email" name="email" type="email" required autoComplete="email" maxLength={160} aria-describedby={v.stav === "chyba" ? "ucet-chyba" : undefined} />
      {v.stav === "chyba" && <p id="ucet-chyba" className={s.chyba} role="alert">{v.text}</p>}
      <button className={s.hlavne} disabled={caka}>{caka ? "Posielam…" : "Poslať odkaz na prihlásenie"}</button>
    </form>
  );
}
