"use client";

import { usePathname } from "next/navigation";
import Cursor from "./Cursor";
import Grain from "./Grain";
import ShapeBurst from "./ShapeBurst";

/** Ozdoby celého webu. V ukážkach návrhov sú vypnuté. Staviteľ si ich
 *  zapína sám len na úvode: v editore vlastný kurzor nevidí do náhľadu
 *  v ráme a zrno by skresľovalo farby. */
export default function Dekoracie() {
  const cesta = usePathname();
  if (cesta === "/stavitel" || cesta?.startsWith("/navrh/")) return null;
  return <Ozdoby />;
}

export const Ozdoby = () => (<><Cursor /><ShapeBurst /><Grain /></>);
