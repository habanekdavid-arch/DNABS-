"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import s from "./objednavky.module.css";

export default function Tlacidlo({ children, vedlajsie, caka = "Chvíľu…", vypnute }: { children: ReactNode; vedlajsie?: boolean; caka?: string; vypnute?: boolean }) {
  const { pending } = useFormStatus();
  return <button className={vedlajsie ? s.vedlajsie : s.hlavne} disabled={pending || vypnute}>{pending ? caka : children}</button>;
}
