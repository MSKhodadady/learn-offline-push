import { users } from "@/db/user";
import { Button } from "@mui/material";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BlurContainer } from "./BlurContainer";

export default async function Home() {
  const usersCount = users.data.length;

  if (usersCount == 0) {
    redirect("/create-user");
  }

  return (
    <BlurContainer className="p-7 space-y-8! flex flex-col items-center">
      <Link href="/dash" className="w-full">
        <Button variant="text" className="w-full!">
          رفتن به پنل کاربری
        </Button>
      </Link>
    </BlurContainer>
  );
}
