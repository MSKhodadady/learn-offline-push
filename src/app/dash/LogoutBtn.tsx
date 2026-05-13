"use client";
import { LogoutIcon } from "@/components/icons";
import { SectionIcon } from "@/components/SectionIcon";
import { useLoading } from "@/lib/hooks/useLoading";
import { useRouter } from "next/navigation";
import { logoutAction } from "./logoutAction";

export function LogoutBtn() {
  const router = useRouter();
  const { loading, withLoading } = useLoading();

  return (
    <SectionIcon
      color="error"
      onClick={() => {
        withLoading(async () => {
          await logoutAction();
          router.push("/login");
        });
      }}
      loading={loading}
      icon={<LogoutIcon />}
    >
      خروج
    </SectionIcon>
  );
}
