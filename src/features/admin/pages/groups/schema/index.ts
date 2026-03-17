import { z } from "zod";

const MAX_CONTENT_LENGTH = 1_000;

const AddGroupSchema = z.object({
  name: z.string("عنوان الزامیست").min(1, "عنوان الزامیست"),
  description: z
    .string("توضیحات الزامیست")
    .min(1, "توضیحات الزامیست")
    .max(
      MAX_CONTENT_LENGTH,
      `حداکثر طول یادداشت ${MAX_CONTENT_LENGTH.toLocaleString(
        "fa-IR"
      )} کلمه است`
    ),
  users: z
    .array(
      z.object({
        label: z.string("کاربر الزامیست"),
        value: z.number("کاربر الزامیست"),
      })
    )
    .optional(),
});

export { AddGroupSchema, MAX_CONTENT_LENGTH };
