"use server";

import { users } from "@/db/user";
import { cookies } from "next/headers";
import { verifyJWT } from "../auth/jwt";
import { hashPassword } from "../auth/passHash";
import { RES, TOKEN_COOKIE_NAME } from "../constants";
import { createUserSchema } from "../zod/userSchema";

export async function createUserAction(P: {
  fullName: string;
  username: string;
  password: string;
}) {
  const uCount = users.data.length;

  if (uCount != 0) {
    const token = await verifyJWT(
      (await cookies()).get(TOKEN_COOKIE_NAME)?.value
    );

    if (token == null || !token.isAdmin) {
      return "no-auth";
    }
  }

  try {
    const validated = createUserSchema.parse(P);

    if (users.data.some((i) => i.username == P.username)) {
      return "dup-user";
    }
    const passHash = await hashPassword(validated.password);
    console.log(passHash);

    users.insert({
      fullName: validated.fullName,
      isAdmin: uCount == 0,
      password: passHash,
      username: validated.username,
      isDisabled: false,
    });

    return RES.success;
  } catch (error) {
    console.error(error);
    return "server-err";
  }
}
