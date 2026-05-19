import { z } from "zod";

const SendSmsSchema = z.object({
  customers: z
    .array(
      z.object({
        label: z.string("مشتری را انتخاب کنید"),
        value: z.number("مشتری را انتخاب کنید"),
      }),
    )
    .optional(),
  message: z.string("پیام الزامسیت").min(1, "پیام الزامسیت"),
  sendAll: z.boolean().optional(),
  sendContact: z.boolean(),
});

export { SendSmsSchema };
