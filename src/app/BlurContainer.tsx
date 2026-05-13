import { ReactNode } from "react";
import { twMerge } from "tailwind-merge";

export function BlurContainer(P: {
  children?: ReactNode;
  className?: string;
  containerClassName?: string;
}) {
  return (
    <div className={twMerge("max-w-md m-auto p-1 ", P.containerClassName)}>
      <div
        className={twMerge(
          "shadow rounded overflow-clip backdrop-blur-3xl bg-white/70 p-4",
          P.className
        )}
      >
        {P.children}
      </div>
    </div>
  );
}
