import { blue, blueGrey } from "@mui/material/colors";

export const TOKEN_COOKIE_NAME = "token";

export const REQUESTS_TYPES = [
  { title: "مرخصی", color: blue[200] },
  { title: "دیگر", color: blueGrey[200] },
] as const;

export const RES = {
  success: "success",
  badReq: "bad-req",
  noAuth: "no-auth",
  noAccess: "no-access",
  serverErr: "server-err",
  dbErr: "db-err",
} as const;
export type ResTypes = (typeof RES)[keyof typeof RES];
export type ErrTypes = Exclude<ResTypes, "success">;

export const ACTIVITY_UPLOAD_FORM_DATA_KEY = "FILES";
