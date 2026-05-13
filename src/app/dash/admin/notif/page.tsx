"use client";

import { useRunAction } from "@/lib/hooks/useRunAction";
import { qKeys } from "@/lib/query/keys";
import { Button } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { AddAdminNotifDialog } from "./AddAdminNotifDialog";
import { NotifCard } from "./NotifCard";
import { getNotifsByDateAction } from "./action";

export default function AdminNotifPage() {
  const [showAdd, setShowAdd] = useState(false),
    { actionRunner, currentDate } = useRunAction(),
    listQ = useQuery({
      queryKey: qKeys.notifs.notifsByDate(currentDate.toDate()),
      queryFn: async () => {
        const res = await actionRunner(() =>
          getNotifsByDateAction(currentDate.toDate())
        );
        return res;
      },
    });

  return (
    <>
      <header className="sticky! top-0 z-10">
        <Button
          variant="contained"
          color="primary"
          className="w-full "
          sx={{ boxShadow: 0 }}
          onClick={() => setShowAdd(true)}
        >
          ایجاد اعلان
        </Button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
        {listQ.data?.map((i) => (
          <NotifCard key={i.id} notif={i} />
        ))}
      </div>

      <AddAdminNotifDialog onClose={() => setShowAdd(false)} open={showAdd} />
    </>
  );
}
