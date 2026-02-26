import { z } from "zod";

const MAX_CONTENT_LENGTH = 1_000;

const AddContractSchema = z.object({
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
});

export { AddContractSchema, MAX_CONTENT_LENGTH };
