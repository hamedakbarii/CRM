import { z } from "zod";

import { AccountType } from "@/shared/constants/enums/accountType";

const AddCustomerSchema = z.object({
  name: z.string("نام الزامیست").min(1, "نام الزامیست"),
  accountType: z.enum(AccountType, "نوع حساب رو انتخاب کنید"),
  userName: z.string("نام کاربری الزامیست").min(1, "نام کاربری الزامیست"),
  picture: z
    .object({
      name: z.string(),
      type: z.string(),
      preview: z.string(),
      base64: z.string(),
      path: z.string(),
    })
    .nullable(),
});

const EditCustomerSchema = z.object({
  name: z.string("نام الزامیست").min(1, "نام الزامیست"),
  accountType: z.enum(AccountType),
  userName: z.string("نام کاربری الزامیست").min(1, "نام کاربری الزامیست"),
  picture: z
    .object({
      name: z.string(),
      type: z.string(),
      preview: z.string(),
      base64: z.string(),
      path: z.string(),
    })
    .or(z.string())
    .nullable(),
});

export { AddCustomerSchema, EditCustomerSchema };
