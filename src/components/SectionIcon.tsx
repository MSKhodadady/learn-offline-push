import { Button, ButtonProps } from "@mui/material";
import Link from "next/link";
import { ReactNode } from "react";
import { IconWrapper } from "./IconWrapper";

export function SectionIcon(P: {
  href?: string;
  children?: ReactNode;
  color?: ButtonProps["color"];
  onClick?: ButtonProps["onClick"];
  loading?: boolean;
  icon?: ReactNode;
}) {
  return (
    <Button
      color={P.color ?? "primary"}
      className="flex flex-col text-center"
      variant="outlined"
      onClick={P.onClick}
      loading={P.loading}
      href={P.href}
      LinkComponent={Link}
    >
      <IconWrapper>{P.icon}</IconWrapper>
      {P.children}
    </Button>
  );
}
