import { verifyJWT } from "@/lib/auth/jwt";
import { TOKEN_COOKIE_NAME } from "@/lib/constants";
import { cookies } from "next/headers";
import { ReactNode } from "react";
import { ClientDashboardLayout } from "./ClientLayout";

export default async function DashboardLayout(P: { children?: ReactNode }) {
  const payload = await verifyJWT(
    (await cookies()).get(TOKEN_COOKIE_NAME)?.value
  );

  if (payload == null) return <></>;

  return (
    <ClientDashboardLayout isAdmin={payload.isAdmin}>
      {P.children}
    </ClientDashboardLayout>
  );
}
