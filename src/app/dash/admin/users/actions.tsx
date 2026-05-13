// actions/userActions.ts
"use server";

import { users } from "@/db/user";
import { hashPassword } from "@/lib/auth/passHash";
import { withAuthAdmin } from "@/lib/auth/withAuth";
import { RES } from "@/lib/constants";

export async function getUsersListAction() {
  return withAuthAdmin(async () => {
    return users.data.toSorted(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  });
}

export async function toggleUserAdminAction(userId: number, isAdmin: boolean) {
  return withAuthAdmin(async () => {
    users.update(userId, (d) => ({
      ...d,
      isAdmin,
    }));

    return RES.success;
  });
}

export async function updateUserInfoAction(
  userId: number,
  fullName: string,
  username: string
) {
  return withAuthAdmin(async () => {
    users.update(userId, (d) => ({
      ...d,
      fullName,
      username,
    }));

    return RES.success;
  });
}

export async function changeUserPasswordAction(
  userId: number,
  newPassword: string
) {
  return withAuthAdmin(async () => {
    const hashedPassword = await hashPassword(newPassword);

    users.update(userId, (d) => ({
      ...d,
      password: hashedPassword,
    }));

    return RES.success;
  });
}

export async function setUserIsDisabledAction(id: number, isDisabled: boolean) {
  return withAuthAdmin(async (p) => {
    users.update(id, (d) =>
      d.isAdmin
        ? d
        : {
            ...d,
            isDisabled,
          }
    );

    return RES.success;
  });
}
