import { badReqResponse, bodyResponse, withAuthApi } from "@/lib/auth/withAuth";
import { selectUserActivities } from "@/lib/db/getFunctions";
import { dateRegex } from "@/lib/zod/common";

export async function GET(req: Request) {
  return withAuthApi(async (p) => {
    const date = new URL(req.url).searchParams.get("date");
    if (date == null || !dateRegex.test(date)) {
      return badReqResponse();
    }
    const res = await selectUserActivities(date, p.user_id);
    return bodyResponse(res);
  });
}
