import crypto from "crypto";
import fs from "fs";
import { NextResponse } from "next/server";
import path from "path";

export async function GET(req: Request) {
  const secret = process.env.DOWNLOAD_SECRET!;
  const uploadDir = process.env.UPLOAD_DIR!;

  const url = new URL(req.url);
  const token = url.searchParams.get("token");

  if (!token) {
    return NextResponse.json({ error: "Missing token" }, { status: 400 });
  }

  try {
    //: validation
    const decoded = Buffer.from(token, "base64url").toString();
    const [filename, expiresAtStr, signature] = decoded.split(":");
    const expiresAt = Number(expiresAtStr);

    const validSig = crypto
      .createHmac("sha256", secret)
      .update(`${filename}:${expiresAt}`)
      .digest("hex");

    if (validSig !== signature) throw new Error("Invalid signature");
    if (Date.now() > expiresAt) throw new Error("Link expired");

    //: finding file
    const filePath = path.join(uploadDir, filename);
    if (!fs.existsSync(filePath)) throw new Error("File not found");

    const buffer = fs.readFileSync(filePath);

    //: send file
    const headers = new Headers();
    headers.set(
      "Content-Disposition",
      `attachment; filename="${filename.split("-").slice(1).join("-")}"`
    );
    headers.set("Content-Type", "application/octet-stream");

    return new Response(buffer, { headers });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
