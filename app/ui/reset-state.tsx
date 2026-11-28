import React, { Fragment, useLayoutEffect, useState } from "react";

export default function ResetState({
  children,
}: {
  children: React.ReactNode;
}) {
  const [key, setKey] = useState(0);
  useLayoutEffect(() => {
    return () => setKey((k) => k + 1);
  }, []);
  return <Fragment key={key}>{children}</Fragment>;
}
