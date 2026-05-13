import { useState } from "react";

export function useLoading(init = false) {
  const [loading, setLoading] = useState(init);

  function withLoading<T>(fn: () => void) {
    setLoading(true);
    return Promise.resolve(fn()).finally(() => setLoading(false));
  }

  return { loading, withLoading };
}
