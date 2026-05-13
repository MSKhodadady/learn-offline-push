"use client";

import { ConfirmDialog } from "@/components/ConfirmDialog";
import { PersonAddIcon } from "@/components/icons";
import { IdCreatedAt } from "@/db/manager";
import { User } from "@/db/user";
import { TokenPayload } from "@/lib/auth/jwt";
import { RES } from "@/lib/constants";
import { useRunAction } from "@/lib/hooks/useRunAction";
import { qKeys } from "@/lib/query/keys";
import {
  AccountCircle,
  Edit,
  Lock,
  NoAccounts,
  PersonAdd,
  PersonRemove,
} from "@mui/icons-material";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ReactNode, useState } from "react";
import { toast } from "react-toastify";
import { logoutAction } from "../../logoutAction";
import {
  changeUserPasswordAction,
  getUsersListAction,
  setUserIsDisabledAction,
  toggleUserAdminAction,
  updateUserInfoAction,
} from "./actions";
import ChangePasswordDialog from "./ChangePasswordDialog";
import { EditUserDialog } from "./EditUserDialog";

export function AdminUsersClientPage(P: { payload: TokenPayload }) {
  const { actionRunner, queryClient, router } = useRunAction(),
    [editDialogUser, setEditDialogUser] = useState(
      null as IdCreatedAt<User> | null
    ),
    [passwordDialogUserId, setPasswordDialogUserId] = useState(
      null as null | number
    ),
    [confirmDialog, setConfirmDialog] = useState(
      null as null | {
        user: IdCreatedAt<User>;
        action: "promote" | "demote";
      }
    ),
    {
      data: users,
      isLoading,
      error,
    } = useQuery({
      queryKey: ["users-list"],
      queryFn: async () => {
        const result = await actionRunner(() => getUsersListAction());
        return result || [];
      },
    });

  async function logOutIfCurrent(id: number) {
    if (id == P.payload.user_id) {
      await logoutAction();
      redirect("/login");
    }
  }

  async function handleToggleAdmin() {
    if (confirmDialog == null) return;

    const isAdmin = confirmDialog.action === "promote";
    const result = await actionRunner(() =>
      toggleUserAdminAction(confirmDialog.user!.id, isAdmin)
    );

    if (result) {
      toast.success(
        isAdmin ? "کاربر به عنوان ادمین ثبت شد" : "کاربر از ادمین‌ها حذف شد"
      );
      queryClient.invalidateQueries({ queryKey: ["users-list"] });

      await logOutIfCurrent(confirmDialog.user.id);
    }

    setConfirmDialog(null);
  }

  async function handleEditUser({
    userId,
    full_name,
    username,
  }: {
    userId: number;
    full_name: string;
    username: string;
  }) {
    const result = await actionRunner(() =>
      updateUserInfoAction(userId, full_name, username)
    );

    if (result == RES.success) {
      toast.success("اطلاعات کاربر به‌روزرسانی شد");
      queryClient.invalidateQueries({ queryKey: ["users-list"] });
      setEditDialogUser(null);

      await logOutIfCurrent(userId);
    }
  }

  async function handleChangePassword(password: string) {
    if (passwordDialogUserId == null) return;
    const result = await actionRunner(() =>
      changeUserPasswordAction(passwordDialogUserId, password)
    );

    if (result == RES.success) {
      toast.success("رمز عبور تغییر یافت");
      setPasswordDialogUserId(null);

      await logOutIfCurrent(passwordDialogUserId);
    }
  }

  async function handleDisableUser(id: number, isDisabled: boolean) {
    const confirmed = confirm("آیا مطمئن هستید؟");
    if (!confirmed) return;

    const res = await actionRunner(() =>
      setUserIsDisabledAction(id, isDisabled)
    );

    if (res == "success") {
      toast.success(
        isDisabled ? "کاربر با موفقیت غیرفعال شد." : "کاربر با موفقیت فعال شد."
      );
      queryClient.invalidateQueries({ queryKey: qKeys.usersList });
    }
  }

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" p={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box p={4}>
        <Typography color="error">خطا در بارگذاری اطلاعات</Typography>
      </Box>
    );
  }

  function TableWrapper(P: { children: ReactNode }) {
    return (
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>نام</TableCell>
              <TableCell>نام کاربری</TableCell>
              <TableCell align="center">ادمین</TableCell>
              <TableCell align="center">عملیات</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>{P.children}</TableBody>
        </Table>
      </TableContainer>
    );
  }

  return (
    <Box>
      <div className="flex items-center justify-between w-full mb-4 ">
        <Typography variant="h1" gutterBottom>
          مدیریت کاربران
        </Typography>

        <Button
          href="/create-user"
          className="w-fit"
          startIcon={<PersonAddIcon />}
          LinkComponent={Link}
        >
          ساخت کاربر جدید
        </Button>
      </div>

      <TableWrapper>
        {users
          ?.filter((i) => !i.isDisabled)
          .map((user) => (
            <TableRow key={user.id}>
              <TableCell>{user.fullName}</TableCell>
              <TableCell>{user.username}</TableCell>
              <TableCell align="center">
                <Chip
                  label={user.isAdmin ? "بله" : "خیر"}
                  color={user.isAdmin ? RES.success : "default"}
                  size="small"
                />
              </TableCell>
              <TableCell align="center">
                <Box display="flex" gap={1} justifyContent="center">
                  <Tooltip
                    title={
                      user.isAdmin ? "حذف از ادمین‌ها" : "ثبت به عنوان ادمین"
                    }
                  >
                    <IconButton
                      size="small"
                      color={user.isAdmin ? "error" : RES.success}
                      onClick={() =>
                        setConfirmDialog({
                          user,
                          action: user.isAdmin ? "demote" : "promote",
                        })
                      }
                    >
                      {user.isAdmin ? <PersonRemove /> : <PersonAdd />}
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="تغییر مشخصات">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => setEditDialogUser(user)}
                    >
                      <Edit />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="تغییر رمز عبور">
                    <IconButton
                      size="small"
                      color="warning"
                      onClick={() => setPasswordDialogUserId(user.id)}
                    >
                      <Lock />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="غیر فعال کردن کاربر">
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => {
                        handleDisableUser(user.id, true);
                      }}
                      disabled={user.isAdmin}
                    >
                      <NoAccounts />
                    </IconButton>
                  </Tooltip>
                </Box>
              </TableCell>
            </TableRow>
          ))}
      </TableWrapper>

      <Typography variant="h2" className="my-4!">
        کاربران غیرفعال شده
      </Typography>
      <TableWrapper>
        {users
          ?.filter((i) => i.isDisabled)
          .map((user) => (
            <TableRow key={user.id}>
              <TableCell>{user.fullName}</TableCell>
              <TableCell>{user.username}</TableCell>
              <TableCell align="center">
                <Chip
                  label={user.isAdmin ? "بله" : "خیر"}
                  color={user.isAdmin ? RES.success : "default"}
                  size="small"
                />
              </TableCell>
              <TableCell align="center">
                <Box display="flex" gap={1} justifyContent="center">
                  <Tooltip title="فعال کردن کاربر">
                    <IconButton
                      size="small"
                      color="success"
                      onClick={() => {
                        handleDisableUser(user.id, false);
                      }}
                    >
                      <AccountCircle />
                    </IconButton>
                  </Tooltip>
                </Box>
              </TableCell>
            </TableRow>
          ))}
      </TableWrapper>
      <EditUserDialog
        userToChange={editDialogUser}
        onClose={() => setEditDialogUser(null)}
        onSave={handleEditUser}
      />

      <ChangePasswordDialog
        userId={passwordDialogUserId}
        onClose={() => setPasswordDialogUserId(null)}
        onSave={handleChangePassword}
      />

      <ConfirmDialog
        open={confirmDialog != null}
        title={
          confirmDialog?.action === "promote"
            ? "ثبت به عنوان ادمین"
            : "حذف از ادمین‌ها"
        }
        message={
          confirmDialog?.user
            ? `آیا مطمئن هستید که کاربر «${confirmDialog.user.fullName}» ${
                confirmDialog.action === "promote"
                  ? "به عنوان ادمین ثبت"
                  : "از ادمین‌ها حذف"
              } شود؟`
            : ""
        }
        onClose={() => setConfirmDialog(null)}
        onConfirm={handleToggleAdmin}
      />
    </Box>
  );
}
