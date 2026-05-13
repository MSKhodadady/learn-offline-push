"use server";

import { users } from "@/db/user";

export async function getUsersList() {
  return users.data;
}

export type UserListItem = Awaited<ReturnType<typeof getUsersList>>[number];
