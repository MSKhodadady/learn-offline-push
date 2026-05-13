import { ReactNode } from "react";

export function IconWrapper(P: { children: ReactNode }) {
  return <div className="w-8 h-8">{P.children}</div>;
}
