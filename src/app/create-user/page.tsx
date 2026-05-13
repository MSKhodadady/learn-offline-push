"use client";

import { createUserAction } from "@/lib/actions/createUserAction";
import { RES } from "@/lib/constants";
import { createUserSchema, CreateUserType } from "@/lib/zod/userSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, TextField, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { BlurContainer } from "../BlurContainer";

export default function CreateUserPage() {
  const {
      register,
      handleSubmit,
      formState: { errors, isSubmitting },
    } = useForm({
      resolver: zodResolver(createUserSchema),
    }),
    router = useRouter();

  async function onSubmit(d: CreateUserType) {
    const res = await createUserAction(d);

    switch (res) {
      case "no-auth":
        router.push("/login");
        return;
      case "dup-user":
        toast.error("کاربر با نام کاربری تکراری");
        return;
      case RES.success:
        router.push("/login");
        return;
      case "server-err":
      default:
        toast.warn("خطای سرور");
    }
  }

  return (
    <BlurContainer>
      <Typography variant="h1" className="mb-8!">
        ساخت کاربر جدید
      </Typography>
      <form className="flex flex-col gap-8" onSubmit={handleSubmit(onSubmit)}>
        <TextField
          variant="outlined"
          label="نام کامل"
          className="w-full"
          {...register("fullName")}
          error={!!errors.fullName}
          helperText={errors.fullName?.message}
        />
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
        <TextField
          variant="outlined"
          label="پسورد"
          type="password"
          className="w-full"
          {...register("passwordRepeat")}
          error={!!errors.passwordRepeat}
          helperText={errors.passwordRepeat?.message}
        />
        <Button
          variant="contained"
          type="submit"
          className="w-full"
          loading={isSubmitting}
        >
          ساخت کاربر
        </Button>
      </form>
    </BlurContainer>
  );
}
