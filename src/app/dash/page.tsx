import { verifyJWT } from "@/lib/auth/jwt";
import { TOKEN_COOKIE_NAME } from "@/lib/constants";
import { cookies } from "next/headers";
import { ClientDashPage } from "./ClientPage";

export default async function DashPage() {
  const payload = await verifyJWT(
    (await cookies()).get(TOKEN_COOKIE_NAME)?.value
  );

  if (payload == null) return <></>;

  return <ClientDashPage payload={payload} />;
}
