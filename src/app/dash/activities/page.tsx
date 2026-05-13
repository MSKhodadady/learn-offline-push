"use client";

import { activityTheme } from "@/app/themes";
import { OfflineActivityManager } from "@/lib/client/offlineActivity";
import {
  date2MinutesNum,
  formatDateToYYYYMMDD,
  getDateDiffInMinutes,
  minutes2HHmmStr,
} from "@/lib/date";
import { type GetActivity } from "@/lib/db/getFunctions";
import { useIsOnline } from "@/lib/hooks/useIsOnline";
import { useRunAction } from "@/lib/hooks/useRunAction";
import { qKeys } from "@/lib/query/keys";
import { useCurrentDateStore } from "@/lib/store/useCurrentDate";
import { Button, Divider, ThemeProvider, Typography } from "@mui/material";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import { createActivityAction, delActivityAction } from "./actions";
import { ActivityCard } from "./ActivityCard";
import { AddActivityDialog } from "./AddActivityDialog";
import { UpdateActivityDialog } from "./UpdateActivityDialog";

export default function ActivitiesPage() {
  const [showD, setShowD] = useState(false as false | "online" | "offline"),
    [toDelId, setToDelId] = useState(null as null | number),
    [toEditData, setToEditData] = useState(null as null | GetActivity),
    currentDate = useCurrentDateStore((state) => state.currentDate),
    { actionRunner, queryClient, apiRunner } = useRunAction(),
    { checkOnline } = useIsOnline(),
    listQ = useQuery({
      queryKey: qKeys.activities(currentDate.toDate()),
      queryFn: () =>
        apiRunner<GetActivity[]>(
          `/api/activities?date=${formatDateToYYYYMMDD(currentDate.toDate())}`
        ),
    }),
    delMutation = useMutation({
      mutationFn: async () => {
        if (toDelId == null) return;
        const confirmed = confirm("آیا مطمئن هستید؟");

        if (confirmed) {
          const res = await actionRunner(() => delActivityAction(toDelId));

          if (res) {
            queryClient.invalidateQueries({
              queryKey: qKeys.activities(currentDate.toDate()),
            });
            toast.success("حذف شد.");
          }
        }
      },
    }),
    stats = useMemo(() => {
      const sumBenefit =
        listQ.data?.reduce((acc, i) => acc + i.beneficialMinutes, 0) ?? 0;

      const sumAll =
        listQ.data?.reduce(
          (acc, i) => acc + getDateDiffInMinutes(i.timeStart, i.timeEnd),
          0
        ) ?? 0;

      return { sumAll, sumBenefit };
    }, [listQ.data]),
    maxFileSizeQ = useQuery({
      queryKey: ["max-file-size"],
      queryFn: async () => {
        const res = await fetch("/api/max-file-size");
        if (res.ok) {
          const b: { mf: number } = await res.json();
          return b.mf;
        } else return null;
      },
    }),
    offlineActivityQ = useQuery({
      queryKey: qKeys.offlineActs,
      async queryFn() {
        return OfflineActivityManager.getLS();
      },
    }),
    //: check if online, send offline activities to server
    hasRun = useRef(false);

  async function sendOfflineActivities() {
    const ls = OfflineActivityManager.getLS();

    if (ls.length == 0) {
      return;
    }

    const stats = await Promise.all(
      ls.map(async (oas) => {
        const fd = new FormData();
        const res = await actionRunner(() =>
          createActivityAction(oas.currentDate, oas, fd)
        );

        return {
          success: res == "success",
          index: oas.index,
        };
      })
    );

    const success = stats.filter((i) => i.success);

    if (success.length > 0) {
      toast.success(`${success.length} فعالیت آفلاین ثبت شده در سرور ثبت شد.`);

      success.map((i) => {
        OfflineActivityManager.del(i.index);
      });

      queryClient.invalidateQueries({
        queryKey: qKeys.activities(currentDate.toDate()),
      });

      queryClient.setQueryData(
        qKeys.offlineActs,
        OfflineActivityManager.getLS()
      );
    }
  }

  useEffect(() => {
    if (!hasRun.current) {
      hasRun.current = true;

      checkOnline()
        .then((res) => {
          if (res == "online") {
            return sendOfflineActivities();
          }
        })
        .catch(console.error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ThemeProvider theme={activityTheme}>
      <header className="sticky! top-0 z-10">
        <Button
          variant="contained"
          color="primary"
          className="w-full "
          sx={{ boxShadow: 0 }}
          onClick={() => {
            checkOnline().then((res) => {
              setShowD(res);
            });
          }}
        >
          ثبت فعالیت
        </Button>
      </header>

      <div className="mt-4">
        {/* ACTIVITIES */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ">
          {listQ.data?.map((i) => (
            <ActivityCard
              key={i.id}
              activity={i}
              approval={i.ActivityApproval[0]}
              attachments={i.attachments}
              onClickDel={async () => {
                setToDelId(i.id);
                delMutation.mutate();
              }}
              delBtnLoading={delMutation.isPending && toDelId == i.id}
              onClickEdit={async () => {
                setToEditData(i);
              }}
            />
          ))}
        </div>

        {listQ.data && listQ.data.length > 0 && (
          <>
            <Divider className="my-4!" />

            {/* STATS */}
            <div className="flex gap-2 mt-4 text-sm justify-around flex-wrap">
              <span>مجموع مفید: {minutes2HHmmStr(stats.sumBenefit)}</span>
              <span>مجموع کل: {minutes2HHmmStr(stats.sumAll)}</span>
            </div>

            <Divider className="my-4!" />
          </>
        )}

        {/* OFFLINE ACTIVITIES */}
        {offlineActivityQ.data && offlineActivityQ.data.length > 0 && (
          <>
            <Typography variant="h3" className="!text-lg" gutterBottom>
              فعالیت های ثبت شده به صورت{" "}
              <Typography component="span" className="italic" fontWeight="bold">
                آفلاین
              </Typography>
            </Typography>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {offlineActivityQ.data.map((oas) => (
                <ActivityCard
                  key={oas.index}
                  activity={{
                    beneficialMinutes: date2MinutesNum(oas.beneficialTime),
                    createdAt: new Date(),
                    id: oas.index,
                    timeStart: oas.startTime,
                    timeEnd: oas.endTime,
                    userId: -1,
                    description: oas.description,
                    ActivityApproval: [],
                    ActivityAttachment: [],
                  }}
                  isOffline={{ date: oas.currentDate }}
                  onClickDel={() => {
                    if (confirm("آیا مطمئن به حذف هستید؟")) {
                      const newOnes = OfflineActivityManager.del(oas.index);
                      queryClient.setQueryData(qKeys.offlineActs, newOnes);
                    }
                  }}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <AddActivityDialog
        open={Boolean(showD)}
        onClose={() => {
          setShowD(false);
          if (toEditData != null) {
            setToEditData(null);
          }
        }}
        maxFileSize={maxFileSizeQ.data ?? undefined}
        isOnline={showD == "online"}
      />
      <UpdateActivityDialog
        open={toEditData}
        onClose={() => setToEditData(null)}
        maxFileSize={maxFileSizeQ.data ?? undefined}
      />
    </ThemeProvider>
  );
}
