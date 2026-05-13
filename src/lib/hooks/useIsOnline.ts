"use client";

import { useState } from "react";

export function useIsOnline() {
  const [isOnline, setIsOnline] = useState(
    "checking" as "checking" | "online" | "offline"
  );

  async function check() {
    try {
      const res = await fetch("/api/test-connection", { method: "POST" });
      if (res.ok) {
        setIsOnline("online");
        return "online";
      } else {
        setIsOnline("offline");
        return "offline";
      }
    } catch (error) {
      setIsOnline("offline");
      return "offline";
    }
  }

  function reset() {
    setIsOnline("checking");
  }

  return {
    isOnline,
    checkOnline: check,
    resetOnline: reset,
  };
}
