import { cookies } from "next/headers";
import z from "zod";
import { type ErrTypes, RES, TOKEN_COOKIE_NAME } from "../constants";
import { getDisabledUsers } from "../server/getDisabledUsers";
import { TokenPayload, verifyJWT } from "./jwt";

export async function withAuth<T>(
  fn: (payload: TokenPayload) => T,
  justAdmin = false
): Promise<ErrTypes | T> {
  const auth = (await cookies()).get(TOKEN_COOKIE_NAME);
  const payload = await verifyJWT(auth?.value);

  if (payload == null) return RES.noAuth;

  const duc = await getDisabledUsers();
  const isUserDisabled = duc.find((du) => du.id == payload.user_id);
  if (isUserDisabled != undefined) return RES.noAuth;

  if (justAdmin && !payload.isAdmin) return RES.noAccess;

  try {
    const res2 = await fn(payload);
    return res2;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return RES.badReq;
    }

    console.error(error);
    return RES.serverErr;
  }
}

export async function withAuthAdmin<T>(
  fn: (payload: TokenPayload) => T
): Promise<ErrTypes | T> {
  return withAuth(fn, true);
}

export async function withAuthApi(
  fn: (payload: TokenPayload) => Promise<Response>,
  justAdmin?: boolean
): Promise<Response> {
  const res = await withAuth(fn, justAdmin);

  if (res == RES.noAuth) return new Response(RES.noAuth, { status: 401 });
  if (res == RES.noAccess) return new Response(RES.noAccess, { status: 406 });
  if (res == RES.badReq) return badReqResponse();
  if (res == RES.dbErr) return new Response(RES.dbErr, { status: 409 });
  if (res == RES.serverErr) return new Response(RES.serverErr, { status: 500 });

  return res;
}

export const badReqResponse = () => new Response(RES.badReq, { status: 400 });
export const bodyResponse = <T>(body: T) =>
  new Response(JSON.stringify(body), { status: 200 });
