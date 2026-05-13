import { JWTPayload, SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { TOKEN_COOKIE_NAME } from "../constants";

const SECRET_KEY = new TextEncoder().encode(process.env.JWT_SECRET);

export interface TokenPayload extends JWTPayload {
  full_name: string;
  username: string;
  user_id: number;
  isAdmin: boolean;
  sub_id: null | number; // subscription id
}

// ---- JWT GENERATOR ----
export async function generateJWT(
  payload: TokenPayload,
  expiresIn: string
): Promise<string> {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(SECRET_KEY);
}

export async function verifyJWT(
  token: string | undefined
): Promise<TokenPayload | null> {
  if (token == undefined) {
    return null;
  }

  try {
    const { payload } = await jwtVerify<TokenPayload>(token, SECRET_KEY);
    return payload;
  } catch {
    return null;
  }
}

export async function getAuth(): Promise<TokenPayload> {
  const auth = (await cookies()).get(TOKEN_COOKIE_NAME);
  const res = await verifyJWT(auth?.value);

  return res!;
}
