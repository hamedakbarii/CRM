import { z } from "zod";

const AddCustomerContactSchema = z.object({
  fullName: z.string("نام الزامیست").min(1, "نام الزامیست"),
  phone: z
    .string("شماره تلفن الزامیست")
    .min(1, "شماره تلفن الزامیست")
    .max(11, `شماره تلفن حداکثر ${(11).toLocaleString("fa-IR")} رقمی است`),
  email: z
    .string()
    .email("فرمت ایمیل معتبر نیست")
    .or(z.literal(""))
    .nullable()
    .optional(),
  position: z
    .number({ error: "نقش را انتخاب کنید" })
    .nullable()
    .refine((v) => v !== null, "نقش را انتخاب کنید"),
  isPrimaryForSoftware: z.boolean(),
  sendMessage: z.boolean().optional(),
  personPrefix: z.number().optional(),
});

export { AddCustomerContactSchema };
