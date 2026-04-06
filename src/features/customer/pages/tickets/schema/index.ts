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
  files: z
    .array(
      z.object({
        base64: z.string(),
        path: z.string(),
        name: z.string(),
      })
    )
    .max(5, "حداکثر 5 فایل"),
});

const AnswerTicketSchema = z.object({
  content: z.string().min(1, "متن پاسخ الزامی است"),
});

export { AddTicketSchema, MAX_DESCRIPTION_LENGTH, AnswerTicketSchema };
