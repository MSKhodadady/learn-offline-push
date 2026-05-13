"use client";

import "@/lib/zod/globalConfig";
import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";
import { ThemeProvider } from "@mui/material/styles";
import rtlPlugin from "@mui/stylis-plugin-rtl";
import { AdapterDateFnsJalali } from "@mui/x-date-pickers/AdapterDateFnsJalali";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { ReactNode, Suspense, useEffect } from "react";
import { ToastContainer } from "react-toastify";
import { prefixer } from "stylis";
import { mainTheme } from "./themes";

// Create rtl cache
const rtlCache = createCache({
  key: "muirtl",
  stylisPlugins: [prefixer, rtlPlugin],
});

const queryClient = new QueryClient();

function Rtl(props: { children: ReactNode }) {
  return <CacheProvider value={rtlCache}>{props.children}</CacheProvider>;
}

export function MainLayout(P: { children: ReactNode }) {
  //: register service worker
  useEffect(() => {
    (async () => {
      if ("serviceWorker" in navigator) {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        });
      }
    })().catch((err) => {
      console.error("error registering service worker:");
      console.error(err);
    });
  }, []);
  return (
    <Rtl>
      <ToastContainer />
      <ThemeProvider theme={mainTheme}>
        <LocalizationProvider dateAdapter={AdapterDateFnsJalali}>
          <QueryClientProvider client={queryClient}>
            <Suspense>
              <RenderPrint>{P.children}</RenderPrint>
            </Suspense>
          </QueryClientProvider>
        </LocalizationProvider>
      </ThemeProvider>
    </Rtl>
  );
}

export function RenderPrint(P: { children: ReactNode }) {
  const searchParams = useSearchParams(),
    isPrint = searchParams.get("print") == "true";

  return isPrint ? (
    P.children
  ) : (
    <div className="h-full min-h-screen relative">
      <div className="absolute top-0 left-0 w-full h-full -z-1000"></div>
      {P.children}
    </div>
  );
}
