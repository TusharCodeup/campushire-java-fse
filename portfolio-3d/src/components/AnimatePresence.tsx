import { ReactNode, useEffect, useState } from "react";

type AnimatePresenceProps = {
  children: ReactNode;
  watchKey: string;
};

export function AnimatePresence({ children, watchKey }: AnimatePresenceProps) {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    setEntered(false);
    const id = window.setTimeout(() => setEntered(true), 20);
    return () => window.clearTimeout(id);
  }, [watchKey]);

  return <div className={`route-frame ${entered ? "route-frame--entered" : ""}`}>{children}</div>;
}
