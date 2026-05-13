"use client";

import {
  HomeFilledIcon,
  ManageAccountsIcon,
  WorkIcon,
} from "@/components/icons";
import { IconWrapper } from "@/components/IconWrapper";
import { Loading } from "@/components/Loading";
import { generatePushSub } from "@/lib/client/getPushSub";
import { useIsReady } from "@/lib/hooks/useIsReady";
import { useRunAction } from "@/lib/hooks/useRunAction";
import { useCurrentDateStore } from "@/lib/store/useCurrentDate";
import {
  BottomNavigation,
  BottomNavigationAction,
  Button,
} from "@mui/material";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ReactNode, useEffect } from "react";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import DatePicker from "react-multi-date-picker";
import { BlurContainer } from "../BlurContainer";
import { getPushSubsAction } from "./actions";
import { logoutAction } from "./logoutAction";

export function ClientDashboardLayout(P: {
  children?: ReactNode;
  isAdmin: boolean;
}) {
  const pathname = usePathname(),
    router = useRouter(),
    currentDate = useCurrentDateStore((state) => state.currentDate),
    setCurrentDate = useCurrentDateStore((state) => state.setCurrentDate),
    searchParams = useSearchParams(),
    { actionRunner } = useRunAction(),
    { isReady } = useIsReady();

  //: check for subscription
  useEffect(() => {
    const NEXT_PUBLIC_VAPID_PUBLIC_KEY =
      process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

    generatePushSub(NEXT_PUBLIC_VAPID_PUBLIC_KEY, true).then(async (sub) => {
      if (sub == "not-granted" || sub == "not-supported") {
        return;
      }

      const res = await actionRunner(() => getPushSubsAction(sub));

      if (!res) {
        console.warn("Push Sub Not Found! Go to Login!");
        await logoutAction();
        router.push("/login");
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isReady) {
    return <Loading />;
  }

  if (searchParams.get("print") == "true") {
    return <>{P.children}</>;
  }
  return (
    <BlurContainer
      containerClassName="mt-0 min-h-[100dvh] max-h-[100dvh] h-[100dvh] w-full max-w-none"
      className="p-0  flex flex-col h-full"
    >
      <div className="px-4 pt-4">
        <div className="flex items-center justify-around mb-4">
          <div className="w-20 h-[0.5px] bg-slate-500" />
          <DatePicker
            locale={persian_fa}
            calendar={persian}
            render={(value, openCalendar) => (
              <Button variant="outlined" onClick={openCalendar}>
                {value}
              </Button>
            )}
            value={currentDate}
            onChange={(d2) => {
              if (d2 != null) setCurrentDate(d2);
            }}
          />
          <div className="w-20 h-[0.5px] bg-slate-500" />
        </div>
      </div>

      <div className="flex-1 px-4 overflow-y-auto pb-12">{P.children}</div>

      <BottomNavigation
        showLabels
        value={
          pathname == "/dash"
            ? 0
            : pathname == "/dash/activities"
            ? 1
            : pathname.startsWith("/dash/admin")
            ? 2
            : -1
        }
        sx={{
          "& .MuiBottomNavigationAction-root": {
            padding: 0,
            minWidth: "auto",
          },
        }}
      >
        <BottomNavigationAction
          label="خانه"
          onClick={() => router.push("/dash")}
          icon={<IconWrapper>{<HomeFilledIcon />}</IconWrapper>}
        />

        <BottomNavigationAction
          label="فعالیت"
          onClick={() => router.push("/dash/activities")}
          icon={<IconWrapper>{<WorkIcon />}</IconWrapper>}
        />

        {P.isAdmin && (
          <BottomNavigationAction
            label="ادمین"
            onClick={() => router.push("/dash/admin")}
            icon={<IconWrapper>{<ManageAccountsIcon />}</IconWrapper>}
          />
        )}
      </BottomNavigation>
    </BlurContainer>
  );
}
