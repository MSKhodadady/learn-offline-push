"use client";

import { UserListItem } from "@/lib/actions/getUsers";
import { RES } from "@/lib/constants";
import { getDateDiffInMinutes, minutes2HHmmStr } from "@/lib/date";
import { useRunAction } from "@/lib/hooks/useRunAction";
import { qKeys } from "@/lib/query/keys";
import { Divider, MenuItem, Select, Skeleton, Typography } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { ActivityCard } from "../../activities/ActivityCard";
import { delActivityApprovalAction, getUserDataAction } from "./actions";
import { ApproveActivityDialog } from "./ApproveActivityDialog";

export function UserDataClientPage(P: { users: UserListItem[] }) {
  const [chosenUser, setChosenUser] = useState("null" as "null" | number),
    [actinToApprove, setActinToApprove] = useState(null as null | number),
    { actionRunner, currentDate, actionRunnerAwaited, queryClient } =
      useRunAction(),
    listQ = useQuery({
      queryKey: qKeys.userDate(currentDate.toDate(), chosenUser),
      async queryFn() {
        if (chosenUser == "null") return null;

        const res = await actionRunner(() =>
          getUserDataAction(currentDate.toDate(), chosenUser)
        );

        return res;
      },
    }),
    stats = useMemo(() => {
      const sumBenefit =
        listQ.data?.activities.reduce(
          (acc, i) => acc + i.beneficialMinutes,
          0
        ) ?? 0;

      const sumAllActs =
        listQ.data?.activities.reduce(
          (acc, i) => acc + getDateDiffInMinutes(i.timeStart, i.timeEnd),
          0
        ) ?? 0;

      return { sumAllActs, sumBenefit };
    }, [listQ.data]);

  return (
    <>
      <Select
        className="w-full"
        value={chosenUser}
        onChange={(event) => {
          const { value } = event.target;
          if (value == "null") {
            setChosenUser("null");
          } else {
            setChosenUser(Number(value));
          }
        }}
      >
        <MenuItem value={"null"}>کاربر را انتخاب کنید</MenuItem>
        {P.users.map((i) => (
          <MenuItem key={i.id} value={i.id}>
            {i.fullName} ({i.username})
          </MenuItem>
        ))}
      </Select>

      <div className="mt-4">
        {listQ.isFetching ? (
          <Skeleton variant="rounded" height={200} />
        ) : (
          <div className="flex flex-col gap-4">
            <Typography variant="h3">فعالیت</Typography>
            {listQ.data?.activities.map((i) => (
              <ActivityCard
                activity={i}
                key={i.id}
                onClickApprove={() => setActinToApprove(i.id)}
                onDeleteApproval={async (actId) => {
                  const confirmed = confirm("آیا مطمئن به حذف هستید؟");

                  if (confirmed) {
                    const res = actionRunnerAwaited(
                      await delActivityApprovalAction(actId)
                    );

                    if (res == RES.success) {
                      toast.success("با موفقیت حذف شد.");

                      queryClient.invalidateQueries({
                        queryKey: qKeys.userDate(
                          currentDate.toDate(),
                          chosenUser
                        ),
                      });
                    }
                  }
                }}
              />
            ))}

            <Divider className="my-4!" />

            <div className="flex gap-2  text-sm justify-around flex-wrap">
              <span>مجموع مفید: {minutes2HHmmStr(stats.sumBenefit)}</span>
              <span>مجموع کل فعالیت: {minutes2HHmmStr(stats.sumAllActs)}</span>
            </div>
          </div>
        )}
      </div>

      <ApproveActivityDialog
        chosenUser={chosenUser == "null" ? null : chosenUser}
        activityId={actinToApprove}
        onClose={() => setActinToApprove(null)}
      />
    </>
  );
}
