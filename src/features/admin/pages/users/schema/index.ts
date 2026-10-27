import { z } from "zod";
import { User } from "@/shared/constants/enums/user";

const FileSchema = z.object({
  name: z.string(),
  type: z.string(),
  base64: z.string(),
  path: z.string(),
});

const AddUserSchema = z.object({
  name: z.string().min(1, "نام الزامیست"),
  userName: z.string().nullable().optional(),
  email: z.string().email("ایمیل نامعتبر است").nullable().optional(),
  password: z
    .string()
    .min(8, "حداقل طول رمز عبور ۸ کلمه است")
    .max(20, "حداکثر طول رمز عبور ۲۰ کلمه است"),
  phoneNumber: z.string().nullable().optional(),
  file: FileSchema.or(z.string()).or(z.array(FileSchema)).nullable().optional(),
  roles: z.array(z.nativeEnum(User)).nullable().optional(),
});

export { AddUserSchema, FileSchema };
