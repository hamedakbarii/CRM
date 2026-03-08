import { z } from "zod";

const AddUserSchema = z.object({
  name: z.string("نام الزامیست").min(1, "نام الزامیست"),
  userName: z.string("نام کاربری الزامیست").min(1, "نام کاربری الزامیست"),
  email: z.email("توضیحات الزامیست"),
  password: z
    .string("رمز عبور الزامیست")
    .min(8, `حداکثر طول رمز عبور ${(8).toLocaleString("fa-IR")} کلمه است`)
    .max(20, `حداکثر طول رمز عبور ${(20).toLocaleString("fa-IR")} کلمه است`),
  phoneNumber: z.string().nullable(),
});

export { AddUserSchema };
