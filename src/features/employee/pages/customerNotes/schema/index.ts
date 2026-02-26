import { z } from "zod";

const MAX_CONTENT_LENGTH = 2_000;

const AddCustomerNoteSchema = z.object({
  customer: z.object({
    label: z.string("مشتری را انتخاب کنید").min(1, "مشتری را انتخاب کنید"),
    value: z.number("مشتری را انتخاب کنید").min(1, "مشتری را انتخاب کنید"),
  }),
  content: z
    .string("یادداشت را وارد کنید")
    .min(1, "یادداشت را وارد کنید")
    .max(
      MAX_CONTENT_LENGTH,
      `حداکثر طول یادداشت ${MAX_CONTENT_LENGTH.toLocaleString(
        "fa-IR"
      )} کلمه است`
    ),
});

export { AddCustomerNoteSchema, MAX_CONTENT_LENGTH };
