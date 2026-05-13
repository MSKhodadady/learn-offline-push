import { PageSearchParams } from "@/types";
import { formatDateToYYYYMMDD } from "../date";
import { dateRegex } from "../zod/common";

export function getGlobalDateParam(p: PageSearchParams) {
  const dateRaw = String(p.date);
  const date = dateRegex.test(dateRaw)
    ? dateRaw
    : formatDateToYYYYMMDD(new Date());

  return date;
}
