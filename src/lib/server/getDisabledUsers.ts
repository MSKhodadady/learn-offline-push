import { IdCreatedAt } from "@/db/manager";
import { User, users } from "@/db/user";

export async function getDisabledUsers(): Promise<IdCreatedAt<User>[]> {
  return users.data.filter((i) => i.isDisabled);
}
