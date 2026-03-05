import { z } from "zod";

const MAX_TTITLE_LENGTH = 1_000;
const MAX_DESCRIPTION_LENGTH = 1_000;

const AddTicketSchema = z.object({
  title: z
    .string("عنوان را وارد کنید")
    .min(1, "عنوان را وارد کنید")
    .max(
      MAX_TTITLE_LENGTH,
      `حداکثر طول یادداشت ${MAX_TTITLE_LENGTH.toLocaleString("fa-IR")} کلمه است`
    ),
  description: z
    .string("یادداشت را وارد کنید")
    .min(1, "یادداشت را وارد کنید")
    .max(
      MAX_DESCRIPTION_LENGTH,
      `حداکثر طول یادداشت ${MAX_DESCRIPTION_LENGTH.toLocaleString(
        "fa-IR"
      )} کلمه است`
    ),
  contractSupport: z.object({
    label: z.string("قرارداد را انتخاب کنید").min(1, "قرارداد را انتخاب کنید"),
    value: z.number("قرارداد را انتخاب کنید").min(1, "قرارداد را انتخاب کنید"),
  }),
  file: z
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

export { AddTicketSchema, MAX_DESCRIPTION_LENGTH };
