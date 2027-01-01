"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import styles from "./page.module.css";

/** Počas odosielania sa vypne, aby platba nevznikla dvakrát. */
export default function Tlacidlo({ children }: { children: ReactNode }) {
  const { pending } = useFormStatus();
  return <button className={styles.hlavne} disabled={pending}>{pending ? "Chvíľu, otváram…" : children}</button>;
}
