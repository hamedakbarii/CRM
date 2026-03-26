import { z } from "zod";
import { User } from "@/shared/constants/enums/user"; // ایمپورت Enum

const AddUserSchema = z.object({
  name: z.string("نام الزامیست").min(1, "نام الزامیست"),
  userName: z.string().nullable().optional(),
  email: z.email().nullable().optional(),
  password: z
    .string("رمز عبور الزامیست")
    .min(8, `حداکثر طول رمز عبور ${(8).toLocaleString("fa-IR")} کلمه است`)
    .max(20, `حداکثر طول رمز عبور ${(20).toLocaleString("fa-IR")} کلمه است`),
  phoneNumber: z.string().nullable().optional(),
  file: z
    .object({
      name: z.string(),
      type: z.string(),
      base64: z.string(),
      path: z.string(),
    })
    .or(z.string())
    .nullable(),
  // اصلاح شده: استفاده از nativeEnum که آرایه‌ای از مقادیر enum (اعداد) را می‌پذیرد
  roles: z.array(z.nativeEnum(User)).nullable().optional(),
});

export { AddUserSchema };