"use client";

import { logoutAction } from "@/app/dash/logoutAction";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import { type ErrTypes, RES } from "../constants";
import { useCurrentDateStore } from "../store/useCurrentDate";

export function useRunAction() {
  const router = useRouter(),
    queryClient = useQueryClient(),
    currentDate = useCurrentDateStore((s) => s.currentDate),
    [loadingRunAction, setLoadingRunAction] = useState(false),
    [loadingApi, setLoadingApi] = useState(false);

  function actionRunnerAwaited<T>(res: ErrTypes | T) {
    if (res == RES.noAuth) {
      logoutAction().then(() => router.push("/login"));
      return null;
    } else if (res == RES.noAccess) {
      toast.error("دسترسی ندارید");
      return null;
    } else if (res == RES.serverErr || res == RES.badReq) {
      toast.warn("خطای سرور");
      return null;
    } else if (res == RES.dbErr) {
      toast.error("امکان پذیر نیست.");
      return null;
    } else {
      return res;
    }
  }

  async function actionRunner<T>(fn: () => Promise<ErrTypes | T>) {
    setLoadingRunAction(true); // {{{
    let fnRes: T | ErrTypes;
    try {
      fnRes = await fn();
    } catch (error) {
      toast.warn("خطای اتصال");
      return;
    } // }}}
    setLoadingRunAction(false);

    return actionRunnerAwaited(fnRes);
  }

  async function apiRunner<T>(
    url: string,
    init?: RequestInit & { data?: object }
  ): Promise<T | null> {
    const body = init?.data ? JSON.stringify(init.data) : undefined;
    try {
      setLoadingApi(true);
      const res = await fetch(url, {
        body,
        ...init,
      });
      setLoadingApi(false);

      if (res.ok) {
        const body: T = await res.json();
        return body;
      }

      switch (res.status) {
        case 401:
          toast.info("باید دوباره وارد شوید.");
          logoutAction().then(() => router.push("/login"));
          break;
        case 406:
          toast.error("دسترسی ندارید.");
          break;
        case 400:
          toast.warn("خطای برنامه");
          break;
        case 500:
          toast.warn("خطای سرور");
          break;
        case 409:
          toast.error("امکان پذیر نیست.");
          break;
        default:
          toast.warn("خطای دریافت اطلاعات");
      }
      return null;
    } catch (error) {
      console.error(error);

      if (error instanceof SyntaxError) {
        toast.warn("خطایی از برنامه");
      } else {
        toast.warn("خطا در ارتباط با سرور");
      }
      return null;
    }
  }

  return {
    actionRunner,
    router,
    queryClient,
    actionRunnerAwaited,
    loadingRunAction,
    apiRunner,
    loadingApi,
    currentDate,
  };
}
