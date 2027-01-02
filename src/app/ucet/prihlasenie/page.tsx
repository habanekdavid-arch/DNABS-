import type { Metadata } from "next";
import AmbientBlobs from "@/components/AmbientBlobs";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import Potvrd from "./Potvrd";
import s from "../ucet.module.css";

export const metadata: Metadata = { title: "Prihlásenie", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default function StranaPrihlasenia() {
  return (<><div className={s.obal}><AmbientBlobs /><Nav /><main><h1 className="fig-title">Prihlásenie</h1><Potvrd /></main></div><Footer /></>);
}
