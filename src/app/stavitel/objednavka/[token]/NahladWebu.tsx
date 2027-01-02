"use client";

import Nahlad from "@/components/stavitel/Nahlad";
import type { Stav } from "@/lib/stavitel/typy";
import styles from "./page.module.css";

export default function NahladWebu({ stav }: { stav: Stav }) {
  return <div className={styles.web}><Nahlad stav={stav} zariadenie="pocitac" nehybny /></div>;
}
