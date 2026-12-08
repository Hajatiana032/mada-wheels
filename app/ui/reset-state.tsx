"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function ResetState({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [key, setKey] = useState(0);

  useEffect(() => {
    setKey((currentKey) => currentKey + 1);
  }, [pathname]);

  return <div key={key}>{children}</div>;
}
