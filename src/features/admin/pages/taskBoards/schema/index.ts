import { z } from "zod";

const MAX_CONTENT_LENGTH = 2_000;

const AddTaskBoardSchema = z.object({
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

export { AddTaskBoardSchema, MAX_CONTENT_LENGTH };
