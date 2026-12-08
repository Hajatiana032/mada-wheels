"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import { consumeFlash } from "../lib/flash";

export default function Toast() {
  const pathname = usePathname();
  useEffect(() => {
    consumeFlash()
      .then((flash) => {
        if (flash) {
          toast[flash.type](flash.message, { id: "flash" });
        }
      })
      .catch((error) => {
        console.error("Erreur lors de la récupération du message :", error);
      });
  }, [pathname]);
  return null;
}
