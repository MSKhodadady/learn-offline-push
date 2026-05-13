import z from "zod";
import { REQUESTS_TYPES } from "../constants";

//: REGEXES
export const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
export const usernameRegex = /^[a-zA-Z_][a-zA-Z0-9_]{5,16}$/;
export const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

//: VALIDATOR
export const usernameValid = z
  .string()
  .regex(usernameRegex, "نام کاربری معتبر نیست");

export const timeValid = z.coerce
  .date("زمان وارد شده نامعتبر است.")
  .refine(
    (i) => i.getHours() != 0 || i.getMinutes() != 0,
    "زمان وارد شده نامعتبر است."
  );

export const descriptionValid = z.string("خالی").min(5, "توضیحات کوتاه است.");

export const passwordValid = z
  .string("خالی")
  .min(8, "حداقل 8 حرف")
  .regex(passwordRegex, "پسورد معتبر نیست");

export const requestTypeValid = z.enum(
  REQUESTS_TYPES.map((i) => i.title),
  "یک مورد را انتخاب کنید."
);
