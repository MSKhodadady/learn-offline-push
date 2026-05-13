import { getUsersList } from "@/lib/actions/getUsers";
import { UserDataClientPage } from "./ClientPage";

export default async function AdminUserDataPage() {
  return <UserDataClientPage users={await getUsersList()} />;
}
