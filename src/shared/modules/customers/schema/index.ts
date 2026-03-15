import { z } from "zod";

const SendSmsSchema = z.object({
  customers: z
    .array(
      z.object({
        label: z.string("مشتری را انتخاب کنید"),
        value: z.number("مشتری را انتخاب کنید"),
      })
    )
    .min(1, "مشتری الزامیست"),
  message: z.string("پیام الزامسیت").min(1, "پیام الزامسیت"),
});

export { SendSmsSchema };
