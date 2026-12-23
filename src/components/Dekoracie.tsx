"use client";

import { usePathname } from "next/navigation";
import Cursor from "./Cursor";
import Grain from "./Grain";
import ShapeBurst from "./ShapeBurst";

/** Ozdoby celého webu. V staviteľovi a v ukážkach návrhov sú vypnuté:
 *  vlastný kurzor nevidí do náhľadu v ráme a zrno skresľuje farby. */
export default function Dekoracie() {
  const cesta = usePathname();
  if (cesta?.startsWith("/stavitel") || cesta?.startsWith("/navrh/")) return null;
  return (<><Cursor /><ShapeBurst /><Grain /></>);
}
