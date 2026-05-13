import crypto from "crypto";
import fs from "fs/promises";
import path from "path";

export function generateFileName(fileName: string, username: string) {
  const filenameToUpload = `${Date.now()}__${username}__${fileName}`;
  return filenameToUpload;
}

export async function upload(file: File, filename: string) {
  const uploadDir = process.env.UPLOAD_DIR!;

  try {
    const s = await fs.stat(uploadDir);
    if (!s.isDirectory()) {
      throw new Error("upload dir is not a directory");
    }
  } catch (error) {
    await fs.mkdir(uploadDir, { recursive: true });
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const filePath = path.join(uploadDir, filename);

  await fs.writeFile(filePath, buffer);
}

export function getDownloadLink(filename: string) {
  const secret = process.env.DOWNLOAD_SECRET!;
  const _expiresIn = Number(process.env.DOWNLOAD__EXPIRE_MINUTES);
  const expiresInMinutes = isNaN(_expiresIn) ? 30 : _expiresIn;

  const expiresAt = Date.now() + expiresInMinutes * 60 * 1000;
  const payload = `${filename}:${expiresAt}`;
  const signature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  const token = Buffer.from(`${payload}:${signature}`).toString("base64url");

  const downloadUrl = `${
    process.env.WEBSITE_URL ?? ""
  }/api/download?token=${token}`;

  return downloadUrl;
}

export async function deleteFile(fileName: string) {
  const uploadDir = process.env.UPLOAD_DIR!;
  const filePath = path.join(uploadDir, fileName);
  await fs.rm(filePath);
}
export function getMaxFileSizeBytes() {
  return Number(process.env.UPLOAD__MAX_FILE_SIZE_KILOBYTES ?? 1024) * 1024;
}
