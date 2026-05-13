"use client";

import { loginAction } from "@/lib/actions/loginAction";
import { LoginType, loginUserSchema } from "@/lib/zod/userSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, TextField, Typography } from "@mui/material";
import { redirect } from "next/navigation";

import { Loading } from "@/components/Loading";
import { generatePushSub } from "@/lib/client/getPushSub";
import { RES } from "@/lib/constants";
import { useIsReady } from "@/lib/hooks/useIsReady";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { BlurContainer } from "../BlurContainer";

export default function LoginPage() {
  const {
      register,
      handleSubmit,
      formState: { errors, isSubmitting },
    } = useForm({
      resolver: zodResolver(loginUserSchema),
    }),
    { isReady } = useIsReady();

  async function onSubmit(data: LoginType) {
    const NEXT_PUBLIC_VAPID_PUBLIC_KEY =
      process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

    //: create subscription
    const sub = await generatePushSub(NEXT_PUBLIC_VAPID_PUBLIC_KEY);

    if (sub == "not-granted") {
      return;
    }

    const res = await loginAction(data, sub == "not-supported" ? null : sub);

    if (res == RES.success) {
      toast.success("با موفقیت وارد شدید.");

      setTimeout(() => {
        if (
          "serviceWorker" in navigator &&
          navigator.serviceWorker.controller
        ) {
          console.info("sending precache signal.");
          navigator.serviceWorker.controller.postMessage({
            type: "REFRESH_AUTH_CACHE",
          });
        }
      }, 3000);

      redirect("/dash");
    } else if (res == "not-correct") {
      toast.error("نام کاربری یا رمز عبور اشتباه است.");
    } else {
      toast.warn("خطای برنامه");
    }
  }

  if (!isReady) {
    return <Loading />;
  }

  return (
    <BlurContainer>
      <Typography variant="h1" className="mb-8!">
        ورود کاربر
      </Typography>
      <form className="flex flex-col gap-8" onSubmit={handleSubmit(onSubmit)}>
        <TextField
          variant="outlined"
          label="نام کاربری"
          className="w-full"
          {...register("username")}
          error={!!errors.username}
          helperText={errors.username?.message}
        />
        <TextField
          variant="outlined"
          label="پسورد"
          type="password"
          className="w-full"
          {...register("password")}
          error={!!errors.password}
          helperText={errors.password?.message}
        />
        <Button
          variant="contained"
          type="submit"
          className="w-full"
          loading={isSubmitting}
        >
          ورود
        </Button>
      </form>
    </BlurContainer>
  );
}
