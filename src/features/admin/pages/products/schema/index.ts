import { z } from "zod";

const MAX_CONTENT_LENGTH = 1_000;
const MAX_CODE_LENGTH = 100;

const AddProductSchema = z.object({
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
  code: z
    .string("کد الزامیست")
    .min(1, "کد الزامیست")
    .max(
      MAX_CODE_LENGTH,
      `حداکثر طول کد ${MAX_CODE_LENGTH.toLocaleString("fa-IR")} کلمه است`
    ),
  price: z.number("مبلغ را وارد کنید").min(1, "مبلغ را وارد کنید"),
});

export { AddProductSchema, MAX_CONTENT_LENGTH, MAX_CODE_LENGTH };
