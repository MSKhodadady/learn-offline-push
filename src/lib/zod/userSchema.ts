import zod from "zod";
import { passwordValid, usernameValid } from "./common";

const loginSchemaObject = {
  username: usernameValid,
  password: passwordValid,
};

export const loginUserSchema = zod.object(loginSchemaObject);

export type LoginType = zod.infer<typeof loginUserSchema>;

export const createUserSchema = zod
  .object({
    ...loginSchemaObject,
    fullName: zod.string("خالی").nonempty("نام کامل را وارد کنید"),
    passwordRepeat: passwordValid,
  })
  .superRefine((data, ctx) => {
    if (data.password != data.passwordRepeat) {
      ctx.addIssue({
        code: "custom",
        message: "پسورد ها یکی نیستند.",
        input: data.passwordRepeat,
        continue: true,
        path: ["passwordRepeat"],
      });
    }
  });

export type CreateUserType = zod.infer<typeof createUserSchema>;

export const changeUserPassSchema = zod
  .object({
    password: passwordValid,
    passwordRepeat: passwordValid,
  })
  .superRefine((data, ctx) => {
    if (data.password != data.passwordRepeat) {
      ctx.addIssue({
        code: "custom",
        message: "پسورد ها یکی نیستند.",
        input: data.passwordRepeat,
        continue: true,
        path: ["passwordRepeat"],
      });
    }
  });

export const userUpdateSchema = zod.object({
  username: usernameValid,
  fullName: zod.string().nonempty("نام کامل را وارد کنید"),
});
