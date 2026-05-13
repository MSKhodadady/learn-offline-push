"use client";

import { SummarizeIcon } from "@/components/icons";
import { Loading } from "@/components/Loading";
import { SectionIcon } from "@/components/SectionIcon";
import { useIsReady } from "@/lib/hooks/useIsReady";
import { NotificationAdd, SupervisedUserCircle } from "@mui/icons-material";

export default function AdminPage() {
  const { isReady } = useIsReady();
  if (!isReady) {
    return <Loading />;
  }
  return (
    <div className="grid grid-cols-3 gap-2">
      <SectionIcon href="/dash/admin/user-data" icon={<SummarizeIcon />}>
        گزارشات کاربران
      </SectionIcon>

      <SectionIcon href="/dash/admin/users" icon={<SupervisedUserCircle />}>
        کاربران
      </SectionIcon>

      <SectionIcon href="/dash/admin/notif" icon={<NotificationAdd />}>
        اعلانات
      </SectionIcon>
    </div>
  );
}
