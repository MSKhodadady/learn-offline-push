"use client";

import { ManageAccountsIcon, WorkIcon } from "@/components/icons";
import { Loading } from "@/components/Loading";
import { SectionIcon } from "@/components/SectionIcon";
import { type TokenPayload } from "@/lib/auth/jwt";
import { RES } from "@/lib/constants";
import { useIsReady } from "@/lib/hooks/useIsReady";
import { useRunAction } from "@/lib/hooks/useRunAction";
import { qKeys } from "@/lib/query/keys";
import { MoreHoriz } from "@mui/icons-material";
import {
  Divider,
  Menu,
  MenuItem,
  ThemeProvider,
  Typography,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "react-toastify";
import { activityTheme } from "../themes";
import {
  changeCurrentUserPasswordAction,
  getNotifsAction,
  updateCurrentUserInfoAction,
} from "./actions";
import { NotifCard } from "./admin/notif/NotifCard";
import ChangePasswordDialog from "./admin/users/ChangePasswordDialog";
import { EditUserDialog } from "./admin/users/EditUserDialog";
import { logoutAction } from "./logoutAction";
import { LogoutBtn } from "./LogoutBtn";

export function ClientDashPage(P: { payload: TokenPayload }) {
  const { actionRunner } = useRunAction(),
    listQ = useQuery({
      queryKey: qKeys.notifs.ROOT,
      queryFn: async () => {
        const res = await actionRunner(() => getNotifsAction());
        return res;
      },
    }),
    { isReady } = useIsReady();

  if (!isReady) {
    return <Loading />;
  }
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2">
        <ThemeProvider theme={activityTheme}>
          <SectionIcon
            href="/dash/activities"
            color="primary"
            icon={<WorkIcon />}
          >
            فعالیت
          </SectionIcon>
        </ThemeProvider>

        {P.payload.isAdmin && (
          <SectionIcon href="/dash/admin" icon={<ManageAccountsIcon />}>
            ادمین
          </SectionIcon>
        )}

        <OtherMenu
          user={{
            id: P.payload.user_id,
            fullName: P.payload.full_name,
            username: P.payload.username,
          }}
        />

        <LogoutBtn />
      </div>

      <Divider className="my-4!" />

      <Typography variant="h3" gutterBottom>
        اعلانات
      </Typography>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ">
        {listQ.data?.map((i) => (
          <NotifCard key={i.id} notif={i} />
        ))}
      </div>
    </div>
  );
}

function OtherMenu(P: {
  user: { fullName: string; username: string; id: number };
}) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null),
    open = Boolean(anchorEl),
    [showChangePass, setShowChangePass] = useState(false),
    [showEdit, setShowEdit] = useState(false),
    { actionRunnerAwaited, queryClient, router } = useRunAction();

  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    setAnchorEl(event.currentTarget);
  }

  function handleClose() {
    setAnchorEl(null);
  }

  return (
    <>
      <SectionIcon
        aria-controls={open ? "basic-menu" : undefined}
        aria-haspopup="true"
        aria-expanded={open ? "true" : undefined}
        onClick={handleClick}
        icon={<MoreHoriz />}
      >
        دیگر
      </SectionIcon>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{
          list: {
            "aria-labelledby": "basic-button",
          },
        }}
      >
        <MenuItem
          onClick={() => {
            setShowEdit(true);
            handleClose();
          }}
        >
          تغییر نام و نام کاربری
        </MenuItem>
        <MenuItem
          onClick={() => {
            setShowChangePass(true);
            handleClose();
          }}
        >
          تغییر رمز عبور
        </MenuItem>
      </Menu>

      <ChangePasswordDialog
        onClose={() => setShowChangePass(false)}
        onSave={async (newPass) => {
          const res = actionRunnerAwaited(
            await changeCurrentUserPasswordAction(newPass)
          );

          if (res == RES.success) {
            toast.success("رمز با موفقیت تغییر کرد.");
            await logoutAction();
            router.push("/login");
          }
        }}
        userId={showChangePass ? P.user.id : null}
      />

      <EditUserDialog
        onClose={() => setShowEdit(false)}
        userToChange={showEdit ? P.user : null}
        onSave={async (d) => {
          const res = actionRunnerAwaited(
            await updateCurrentUserInfoAction(d.full_name, d.username)
          );

          if (res == RES.success) {
            toast.success("مشخصات با موفقیت تغییر کرد.");
            await logoutAction();
            router.push("login");
          }
        }}
      />
    </>
  );
}
