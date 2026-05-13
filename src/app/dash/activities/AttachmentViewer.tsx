"use client";

import { Button } from "@mui/material";
import Link from "next/link";

export function AttachmentViewer(P: { memType: string; link: string }) {
  return P.memType.startsWith("image/") ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={`picked file name`}
      src={P.link}
      className="w-full h-auto max-h-[30dvh] object-contain"
    />
  ) : P.memType.startsWith("audio/") ? (
    <audio src={P.link} controls className="w-full" />
  ) : P.memType.startsWith("video/") ? (
    <video src={P.link} controls className="w-full h-auto max-h-[30dvh]" />
  ) : (
    <Button
      className="w-full"
      href={P.link}
      target="_blank"
      LinkComponent={Link}
    >
      دانلود فایل
    </Button>
  );
}
