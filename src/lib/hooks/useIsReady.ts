"use client";

import { useEffect, useState } from "react";

export function useIsReady() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Wait until the page and components have hydrated
    const timer = setTimeout(() => setIsReady(true), 0);
    return () => clearTimeout(timer);
  }, []);

  return { isReady };
}
